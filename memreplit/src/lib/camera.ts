import { useCallback, useEffect, useRef, useState } from 'react'

export type CameraStatus = 'idle' | 'requesting' | 'live' | 'denied' | 'unavailable' | 'error'

export const CAMERA_COPY: Record<Exclude<CameraStatus, 'live'>, string> = {
  idle: 'Mount your phone above the pan. A frame is only sent when you say “check”.',
  requesting: 'Asking for the camera…',
  denied: 'Camera access is off. Continue with voice-guided steps.',
  unavailable: 'No camera found on this device. Continue with voice-guided steps.',
  error: 'The camera stopped unexpectedly. Try again.',
}

/**
 * Real camera only: getUserMedia into a <video>. Measures brightness from actual
 * pixels (downscaled) to warn about low light. Frames leave the device only via captureFrame().
 */
export function useCamera(active: boolean, facing: 'environment' | 'user' = 'environment') {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [status, setStatus] = useState<CameraStatus>('idle')
  const [brightness, setBrightness] = useState<number | null>(null)

  useEffect(() => {
    if (!active) return
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('unavailable')
      return
    }
    let cancelled = false
    const videoEl = videoRef.current
    setStatus('requesting')
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        streamRef.current = stream
        stream.getVideoTracks()[0]?.addEventListener('ended', () => setStatus('error'))
        const v = videoRef.current
        if (v) {
          v.srcObject = stream
          void v.play().catch(() => undefined)
        }
        setStatus('live')
      })
      .catch((err: DOMException) => {
        if (cancelled) return
        if (err.name === 'NotAllowedError' || err.name === 'SecurityError') setStatus('denied')
        else if (err.name === 'NotFoundError' || err.name === 'OverconstrainedError') setStatus('unavailable')
        else setStatus('error')
      })
    return () => {
      cancelled = true
      streamRef.current?.getTracks().forEach((t) => t.stop())
      streamRef.current = null
      const v = videoEl
      if (v) v.srcObject = null
      setStatus('idle')
      setBrightness(null)
    }
  }, [active, facing])

  // Sample brightness once a second from real pixels.
  useEffect(() => {
    if (status !== 'live') return
    const canvas = document.createElement('canvas')
    canvas.width = 32
    canvas.height = 18
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    const t = setInterval(() => {
      const v = videoRef.current
      if (!ctx || !v || v.readyState < 2) return
      ctx.drawImage(v, 0, 0, canvas.width, canvas.height)
      const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
      let sum = 0
      for (let i = 0; i < data.length; i += 4) sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]
      setBrightness(sum / (data.length / 4) / 255)
    }, 1000)
    return () => clearInterval(t)
  }, [status])

  const captureFrame = useCallback(async (maxWidth = 960, quality = 0.82): Promise<Blob | null> => {
    const v = videoRef.current
    if (!v || v.readyState < 2 || !v.videoWidth) return null
    const scale = Math.min(1, maxWidth / v.videoWidth)
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(v.videoWidth * scale)
    canvas.height = Math.round(v.videoHeight * scale)
    canvas.getContext('2d')?.drawImage(v, 0, 0, canvas.width, canvas.height)
    return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/jpeg', quality))
  }, [])

  return { videoRef, status, brightness, lowLight: brightness != null && brightness < 0.18, captureFrame }
}
