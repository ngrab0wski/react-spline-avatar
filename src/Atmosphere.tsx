import { useMemo, useRef, useState } from "react"
import { useFrame } from "@react-three/fiber"
import { BufferGeometry, Color, Points, PointsMaterial } from "three"
import type { Motion } from "./motion"

const count = 64

export function Atmosphere({
  motion,
  color,
}: {
  motion: Motion
  color: string
}) {
  const dust = useRef<Points<BufferGeometry, PointsMaterial>>(null!)
  const positions = useMemo(() => new Float32Array(count * 3), [])
  const shades = useMemo(() => new Float32Array(count * 3), [])
  const [initialColor] = useState(color)
  const tint = useMemo(() => new Color(color), [color])
  useFrame(({ size }, dt) => {
    const { time, mix } = motion
    const radius = Math.min(size.width, size.height) * 0.48
    const points = dust.current
    points.material.color.lerp(tint, 1 - Math.exp(-14 * dt))
    points.material.opacity = 0.52 - mix.Sleeping * 0.4
    points.scale.setScalar(radius)
    const colors = points.geometry.attributes.color
    for (let i = 0; i < count; i++) {
      const phase = (i * 0.618 + time * (0.13 + (i % 5) * 0.02)) % 1
      const angle = i * 2.4 + time * (0.025 + (i % 4) * 0.012) + motion.turn
      const orbit = 0.38 + ((i * 0.371) % 1) * 0.95 + 0.06 * Math.sin(time + i)
      const r =
        orbit * (1 - mix.Listening - mix.Speaking) +
        mix.Listening * (1 - phase) +
        mix.Speaking * phase
      const light =
        (0.45 + 0.45 * Math.sin(i * 11 + time)) * Math.sin(phase * Math.PI)
      points.geometry.attributes.position.setXYZ(
        i,
        r * Math.cos(angle),
        r * Math.sin(angle),
        0
      )
      colors.setXYZ(i, light, light, light)
    }
    colors.needsUpdate = true
    points.geometry.attributes.position.needsUpdate = true
  })
  return (
    <points ref={dust} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[shades, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={initialColor}
        transparent
        vertexColors
        size={2.2}
        depthWrite={false}
      />
    </points>
  )
}
