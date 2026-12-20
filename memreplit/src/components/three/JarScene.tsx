/**
 * Procedural 3D still life: Dadi's ceramic jaadi with a cloth-tied lid, a steel katori of
 * chilli powder, two dried red chillies and a scatter of mustard seeds.
 * No model files and no network: geometry is lathed/instanced, lighting uses Lightformers.
 * Codex review: one lazy canvas, DPR ≤ 1.5, contact shadow, gentle 5° pointer tilt, no spin.
 */
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, Float, Lightformer } from '@react-three/drei'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

export interface JarSceneProps {
  accent: string
  accent2: string
  glow: string
  dark: boolean
  animate: boolean
}

/* ───────── geometry helpers ───────── */

function smoothProfile(pts: [number, number][], segments = 96) {
  const curve = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y)))
  return curve.getPoints(segments)
}

const JAR_PROFILE: [number, number][] = [
  [0.0, 0.0],
  [0.62, 0.0],
  [0.74, 0.04],
  [0.9, 0.26],
  [1.02, 0.66],
  [1.05, 1.0],
  [0.98, 1.32],
  [0.8, 1.58],
  [0.55, 1.72],
  [0.5, 1.8],
  [0.55, 1.86],
  [0.56, 1.93],
  [0.49, 1.95],
]

function radiusAt(points: THREE.Vector2[], y: number) {
  let best = points[0]
  for (const p of points) if (Math.abs(p.y - y) < Math.abs(best.y - y)) best = p
  return best.x
}

function useJarGeometry() {
  return useMemo(() => {
    const points = smoothProfile(JAR_PROFILE)
    const geo = new THREE.LatheGeometry(points, 96)
    // Vertex colours: unglazed terracotta foot, cream glaze above, a soft drip line between.
    const pos = geo.attributes.position
    const colors = new Float32Array(pos.count * 3)
    const terracotta = new THREE.Color('#9c5a3a')
    const glaze = new THREE.Color('#f1e4cd')
    const glazeWarm = new THREE.Color('#e7cfa8')
    const brownGlaze = new THREE.Color('#5b3220')
    const c = new THREE.Color()
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      const z = pos.getZ(i)
      const angle = Math.atan2(z, x)
      // Uneven glaze edge, like a hand-dipped jar.
      const edge = 0.3 + Math.sin(angle * 5) * 0.025 + Math.sin(angle * 13 + 1.3) * 0.012
      const t = THREE.MathUtils.smoothstep(y, edge - 0.03, edge + 0.03)
      c.copy(terracotta).lerp(glaze, t)
      c.lerp(glazeWarm, THREE.MathUtils.smoothstep(y, 0.8, 1.15) * 0.5 * t)
      // Two-tone jaadi: dark brown glaze poured over the shoulder, with an uneven drip line.
      const drip = 1.4 + Math.sin(angle * 6 + 0.4) * 0.018 + Math.max(0, Math.sin(angle * 2.7)) * 0.035
      c.lerp(brownGlaze, THREE.MathUtils.smoothstep(y, drip - 0.03, drip + 0.04))
      colors.set([c.r, c.g, c.b], i * 3)
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    geo.computeVertexNormals()
    return { geo, points }
  }, [])
}

function useClothGeometry() {
  return useMemo(() => {
    // Draped cap: a flattened hemisphere with sinusoidal folds hanging over the rim.
    const geo = new THREE.SphereGeometry(0.66, 72, 24, 0, Math.PI * 2, 0, Math.PI * 0.62)
    const pos = geo.attributes.position
    const v = new THREE.Vector3()
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i)
      const angle = Math.atan2(v.z, v.x)
      const drop = Math.max(0, 0.3 - v.y) // 0 at the top, larger towards the hem
      const fold = Math.sin(angle * 9) * 0.035 * (drop * 3) + Math.sin(angle * 23) * 0.008 * (drop * 3)
      const r = Math.hypot(v.x, v.z)
      const scale = r > 0 ? (r + fold) / r : 1
      pos.setXYZ(i, v.x * scale, v.y * 0.3 - drop * 0.3, v.z * scale)
    }
    geo.computeVertexNormals()
    return geo
  }, [])
}

function useBowlGeometry() {
  return useMemo(() => {
    const outer = smoothProfile(
      [
        [0.0, 0.0],
        [0.22, 0.0],
        [0.3, 0.03],
        [0.42, 0.14],
        [0.48, 0.27],
        [0.5, 0.3],
        [0.47, 0.3],
        [0.44, 0.24],
        [0.36, 0.1],
        [0.0, 0.07],
      ],
      64,
    )
    return new THREE.LatheGeometry(outer, 72)
  }, [])
}

function useChilliGeometry() {
  return useMemo(() => {
    const profile = smoothProfile(
      [
        [0.0, 0.0],
        [0.035, 0.04],
        [0.06, 0.2],
        [0.068, 0.45],
        [0.062, 0.7],
        [0.05, 0.82],
        [0.0, 0.86],
      ],
      40,
    )
    const geo = new THREE.LatheGeometry(profile, 24)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i)
      // Parabolic bend plus a few wrinkles: dried chillies are never straight.
      pos.setX(i, pos.getX(i) + 0.55 * (y - 0.43) ** 2 + Math.sin(y * 40) * 0.004)
      pos.setZ(i, pos.getZ(i) * (0.85 + Math.sin(y * 31) * 0.05))
    }
    geo.computeVertexNormals()
    return geo
  }, [])
}

/* ───────── pieces ───────── */

/** Madder-dyed cotton: the same red cloth on every palette, like the real jar. */
const CLOTH_RED = '#9e2b1d'

function Jar({ accent }: { accent: string }) {
  const { geo, points } = useJarGeometry()
  const cloth = useClothGeometry()
  const bandA = radiusAt(points, 0.62)
  return (
    <group>
      <mesh geometry={geo}>
        <meshPhysicalMaterial vertexColors roughness={0.38} clearcoat={0.55} clearcoatRoughness={0.25} side={THREE.DoubleSide} />
      </mesh>
      {/* Painted bands */}
      <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[bandA + 0.004, 0.012, 10, 120]} />
        <meshStandardMaterial color="#5a2e1d" roughness={0.5} />
      </mesh>

      {/* Cloth cover and cotton rope */}
      <mesh geometry={cloth} position={[0, 1.93, 0]}>
        <meshPhysicalMaterial color={CLOTH_RED} roughness={0.95} sheen={0.6} sheenColor={accent} sheenRoughness={0.8} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 1.79, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.535, 0.026, 12, 96]} />
        <meshStandardMaterial color="#f3e7cf" roughness={0.95} />
      </mesh>
      {/* Rope knot ends */}
      <mesh position={[0.5, 1.7, 0.22]} rotation={[0.3, 0, -0.6]}>
        <capsuleGeometry args={[0.022, 0.18, 4, 8]} />
        <meshStandardMaterial color="#f3e7cf" roughness={0.95} />
      </mesh>
      <mesh position={[0.56, 1.68, 0.12]} rotation={[0.1, 0, -0.95]}>
        <capsuleGeometry args={[0.022, 0.16, 4, 8]} />
        <meshStandardMaterial color="#f3e7cf" roughness={0.95} />
      </mesh>
    </group>
  )
}

function Katori() {
  const bowl = useBowlGeometry()
  return (
    <group position={[1.35, 0, 0.55]} rotation={[0, 0.4, 0]}>
      <mesh geometry={bowl}>
        <meshStandardMaterial color="#d9dde2" metalness={1} roughness={0.22} side={THREE.DoubleSide} />
      </mesh>
      {/* Chilli powder mound */}
      <mesh position={[0, 0.2, 0]} scale={[1, 0.32, 1]}>
        <sphereGeometry args={[0.43, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#b3261a" roughness={1} />
      </mesh>
    </group>
  )
}

function Chillies() {
  const geo = useChilliGeometry()
  const items = [
    { p: [0.95, 0.06, 1.45], r: [Math.PI / 2, 0, 0.7] },
    { p: [1.7, 0.06, 1.3], r: [Math.PI / 2, 0, 2.2] },
  ] as const
  return (
    <group>
      {items.map((it, i) => (
        <group key={i} position={it.p as unknown as [number, number, number]} rotation={it.r as unknown as [number, number, number]}>
          <mesh geometry={geo}>
            <meshPhysicalMaterial color="#9e1b12" roughness={0.38} clearcoat={0.6} clearcoatRoughness={0.3} />
          </mesh>
          <mesh position={[0.1, 0.9, 0]}>
            <cylinderGeometry args={[0.012, 0.03, 0.12, 8]} />
            <meshStandardMaterial color="#5b6b2e" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function MustardSeeds({ count = 140 }: { count?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const { matrices, colors } = useMemo(() => {
    const m: THREE.Matrix4[] = []
    const cs: THREE.Color[] = []
    const o = new THREE.Object3D()
    // Seeded pseudo-random so the pile is identical on every render.
    let s = 7
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
    for (let i = 0; i < count; i++) {
      const a = rnd() * Math.PI * 2
      const r = Math.sqrt(rnd()) * 0.42
      const h = Math.max(0, 0.12 * (1 - r / 0.42)) * rnd()
      o.position.set(-0.55 + Math.cos(a) * r * 1.2, 0.022 + h, 1.3 + Math.sin(a) * r * 0.8)
      o.scale.setScalar(0.8 + rnd() * 0.5)
      o.updateMatrix()
      m.push(o.matrix.clone())
      cs.push(new THREE.Color().setHSL(0.07 + rnd() * 0.03, 0.55, 0.12 + rnd() * 0.12))
    }
    return { matrices: m, colors: cs }
  }, [count])

  return (
    <instancedMesh
      ref={(mesh) => {
        ref.current = mesh
        if (!mesh) return
        matrices.forEach((mat, i) => {
          mesh.setMatrixAt(i, mat)
          mesh.setColorAt(i, colors[i])
        })
        mesh.instanceMatrix.needsUpdate = true
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      }}
      args={[undefined, undefined, count]}
    >
      <sphereGeometry args={[0.024, 8, 6]} />
      <meshStandardMaterial roughness={0.55} />
    </instancedMesh>
  )
}

function Rig({ children, animate }: { children: React.ReactNode; animate: boolean }) {
  const group = useRef<THREE.Group>(null)
  useFrame((state, dt) => {
    const g = group.current
    if (!g) return
    const max = THREE.MathUtils.degToRad(5)
    const tx = animate ? state.pointer.y * -max * 0.6 : 0
    const ty = animate ? state.pointer.x * max + -0.35 : -0.35
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, tx, 4, dt)
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, ty, 4, dt)
  })
  return <group ref={group}>{children}</group>
}

export default function JarScene({ accent, glow, dark, animate }: JarSceneProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0.4, 2.1, 7.2], fov: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      frameloop={animate ? 'always' : 'demand'}
      onCreated={({ camera }) => camera.lookAt(0.45, 0.72, 0)}
      aria-hidden
    >
      <ambientLight intensity={dark ? 0.35 : 0.55} />
      <directionalLight position={[-3, 5, 4]} intensity={dark ? 1.6 : 2.1} color="#fff1dc" />
      <pointLight position={[2.5, 1.5, 2.5]} intensity={dark ? 7 : 4} color={glow} distance={9} />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} color="#fff4e0" position={[-3, 3, 3]} scale={[4, 2, 1]} />
        <Lightformer form="rect" intensity={1.5} color={glow} position={[3, 1, 2]} scale={[2, 3, 1]} />
        <Lightformer form="ring" intensity={1.2} color="#ffffff" position={[0, 4, -3]} scale={2} />
        <Lightformer form="rect" intensity={0.6} color="#9fb6ff" position={[0, -1, -4]} scale={[8, 2, 1]} />
      </Environment>
      <Rig animate={animate}>
        <group position={[-0.2, 0, 0]}>
        <Float enabled={animate} speed={1.1} rotationIntensity={0.08} floatIntensity={0.25} floatingRange={[0, 0.06]}>
          <group scale={[0.96, 1.1, 0.96]}>
            <Jar accent={accent} />
          </group>
        </Float>
        <Katori />
        <Chillies />
        <MustardSeeds />
        </group>
      </Rig>
      <ContactShadows position={[0, -0.001, 0]} opacity={dark ? 0.7 : 0.45} scale={7} blur={2.6} far={2.5} resolution={512} color={dark ? '#000000' : '#3b2116'} />
    </Canvas>
  )
}
