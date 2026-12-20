import { useCallback, useEffect, useRef, useState } from 'react'

export type RecorderStatus = 'idle' | 'requesting' | 'ready' | 'recording' | 'stopped' | 'denied' | 'unavailable' | 'unsupported' | 'error'

export interface Marker {
  kind: 'step' | 'wait' | 'now'
  /** Seconds since recording started (same clock as the uploaded video). */
  atSec: number
}

export interface Take {
  blob: Blob
  url: string
  mimeType: string
  durationSec: number
  markers: Marker[]
  filename: string
}

export const RECORDER_COPY: Record<'denied' | 'unavailable' | 'unsupported' | 'error', string> = {
  denied: 'Camera or microphone access is off. Allow both in the browser’s site settings, or upload a video instead.',
  unavailable: 'No camera or microphone found on this device. Upload a video instead.',
  unsupported: 'This browser can’t record video. Use Chrome, Edge or Safari, or upload a video instead.',
  error: 'Recording stopped unexpectedly. Try again.',
}

/** Best container the browser can record. MP4 first (Safari), then WebM; the server converts with ffmpeg. */
export function pickMimeType(video: boolean): string | undefined {
  if (typeof MediaRecorder === 'undefined') return undefined
  const options = video
    ? ['video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
    : ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg']
  return options.find((t) => MediaRecorder.isTypeSupported?.(t))
}

export function extFor(mime: string) {
  if (mime.includes('mp4')) return mime.startsWith('audio') ? 'm4a' : 'mp4'
  if (mime.includes('ogg')) return 'ogg'
  return 'webm'
}

interface Options {
  video: boolean
  audio?: boolean
  facing?: 'environment' | 'user'
  /** Auto-stop after this many seconds. */
  maxSec?: number
  /** Auto-stop before the recording grows past this many bytes. */
  maxBytes?: number
  filenameBase?: string
  /** Revoke the take's object URL on unmount (off when a parent keeps using the take). */
  revokeOnUnmount?: boolean
}

/**
 * Real capture only: getUserMedia → live preview → MediaRecorder. The level meter is computed
 * from the same microphone stream, the clock from real elapsed time, and markers are stamped on
 * that clock so they line up with the uploaded file.
 */
export function useRecorder({ video, audio = true, facing = 'environment', maxSec = 30 * 60, maxBytes = 480 * 1024 ** 2, filenameBase = 'recording', revokeOnUnmount = true }: Options) {
  const previewRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const recRef = useRef<MediaRecorder | null>(null)
  const chunks = useRef<Blob[]>([])
  const startedAt = useRef(0)
  const markersRef = useRef<Marker[]>([])
  const bytesRef = useRef(0)
  /** Bumped on unmount/release: a permission that arrives late is thrown away. */
  const openGen = useRef(0)
  const opening = useRef(false)
  const alive = useRef(true)
  const [status, setStatus] = useState<RecorderStatus>('idle')
  const [bytes, setBytes] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [level, setLevel] = useState(0)
  const [markers, setMarkers] = useState<Marker[]>([])
  const [take, setTake] = useState<Take | null>(null)

  const release = useCallback(() => {
    openGen.current++
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    if (previewRef.current) previewRef.current.srcObject = null
  }, [])

  /** Ask for camera/mic and show the live preview. One request at a time. */
  const open = useCallback(async () => {
    if (typeof MediaRecorder === 'undefined') return setStatus('unsupported')
    if (!navigator.mediaDevices?.getUserMedia) return setStatus('unavailable')
    if (opening.current || streamRef.current) return
    opening.current = true
    const gen = ++openGen.current
    setStatus('requesting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: video ? { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 } } : false,
        audio: audio ? { echoCancellation: true, noiseSuppression: true } : false,
      })
      if (gen !== openGen.current || !alive.current) {
        // Permission arrived after we left: release the camera and mic at once.
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      streamRef.current = stream
      if (previewRef.current && video) {
        previewRef.current.srcObject = stream
        previewRef.current.muted = true
        void previewRef.current.play().catch(() => undefined)
      }
      setStatus('ready')
    } catch (e) {
      if (gen !== openGen.current || !alive.current) return
      const name = (e as DOMException).name
      setStatus(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : name === 'NotFoundError' ? 'unavailable' : 'error')
    } finally {
      opening.current = false
    }
  }, [video, audio, facing])

  // Mic level from the recording stream itself (no second microphone open).
  useEffect(() => {
    const stream = streamRef.current
    if (!audio || !stream || (status !== 'ready' && status !== 'recording')) return
    let raf = 0
    const ctx = new AudioContext()
    const src = ctx.createMediaStreamSource(stream)
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 512
    src.connect(analyser)
    const buf = new Uint8Array(analyser.fftSize)
    const tick = () => {
      analyser.getByteTimeDomainData(buf)
      let sum = 0
      for (let i = 0; i < buf.length; i++) {
        const v = (buf[i] - 128) / 128
        sum += v * v
      }
      setLevel((p) => p * 0.6 + Math.min(1, Math.sqrt(sum / buf.length) * 4) * 0.4)
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => {
      cancelAnimationFrame(raf)
      void ctx.close()
      setLevel(0)
    }
  }, [audio, status])

  const stop = useCallback(() => {
    if (recRef.current && recRef.current.state !== 'inactive') recRef.current.stop()
  }, [])

  const start = useCallback(() => {
    const stream = streamRef.current
    if (!stream) return
    const mimeType = pickMimeType(video)
    let rec: MediaRecorder
    try {
      rec = new MediaRecorder(stream, mimeType ? { mimeType, videoBitsPerSecond: 2_500_000 } : undefined)
    } catch {
      release()
      return setStatus('unsupported')
    }
    chunks.current = []
    markersRef.current = []
    bytesRef.current = 0
    setBytes(0)
    setMarkers([])
    setTake((t) => {
      if (t) URL.revokeObjectURL(t.url)
      return null
    })
    rec.ondataavailable = (e) => {
      if (!e.data.size) return
      chunks.current.push(e.data)
      bytesRef.current += e.data.size
      setBytes(bytesRef.current)
      // Stop with a margin, before the take is too big to upload.
      if (bytesRef.current >= maxBytes * 0.97 && rec.state === 'recording') rec.stop()
    }
    rec.onerror = () => alive.current && setStatus('error')
    rec.onstop = () => {
      if (!alive.current) return
      const type = rec.mimeType || mimeType || (video ? 'video/webm' : 'audio/webm')
      const blob = new Blob(chunks.current, { type })
      const durationSec = (performance.now() - startedAt.current) / 1000
      const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')
      setTake({ blob, url: URL.createObjectURL(blob), mimeType: type, durationSec, markers: markersRef.current, filename: `${filenameBase}-${stamp}.${extFor(type)}` })
      setStatus('stopped')
      // The take is safe in memory: turn the camera and microphone off.
      release()
    }
    try {
      rec.start(1000)
    } catch {
      release()
      return setStatus('error')
    }
    recRef.current = rec
    startedAt.current = performance.now()
    setElapsed(0)
    setStatus('recording')
  }, [video, filenameBase, maxBytes, release])

  // Real elapsed clock while recording; auto-stop at the limit.
  useEffect(() => {
    if (status !== 'recording') return
    const t = setInterval(() => {
      const s = (performance.now() - startedAt.current) / 1000
      setElapsed(s)
      if (s >= maxSec) stop()
    }, 250)
    return () => clearInterval(t)
  }, [status, maxSec, stop])

  const mark = useCallback((kind: Marker['kind']) => {
    if (recRef.current?.state !== 'recording') return
    const m = { kind, atSec: Math.round(((performance.now() - startedAt.current) / 1000) * 10) / 10 }
    markersRef.current = [...markersRef.current, m]
    setMarkers(markersRef.current)
  }, [])

  const removeMarker = useCallback((index: number) => {
    markersRef.current = markersRef.current.filter((_, i) => i !== index)
    setMarkers(markersRef.current)
    setTake((t) => (t ? { ...t, markers: markersRef.current } : t))
  }, [])

  const discard = useCallback(() => {
    setTake((t) => {
      if (t) URL.revokeObjectURL(t.url)
      return null
    })
    setMarkers([])
    setStatus(streamRef.current ? 'ready' : 'idle')
  }, [])

  // Release the take's object URL when the recorder goes away.
  const takeRef = useRef<Take | null>(null)
  takeRef.current = take

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      if (recRef.current && recRef.current.state !== 'inactive') recRef.current.stop()
      release()
      if (revokeOnUnmount && takeRef.current) URL.revokeObjectURL(takeRef.current.url)
    }
  }, [release, revokeOnUnmount])

  return { previewRef, status, elapsed, level, markers, take, bytes, open, start, stop, mark, removeMarker, discard, release }
}
