import {
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ComponentRef,
} from "react"
import { Line } from "@react-three/drei"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Color, Group, MathUtils, Path, Vector2, SRGBColorSpace } from "three"

const turn = Math.PI * 2

export type Settings = {
  edges: number
  rounding: number
  copies: number
  rotation: number
  distance: number
  color: string
}

type Props = Settings & { paused: boolean; spins: number }

function createRoundedPolygon(edges: number, rounding: number) {
  const vertices = Array.from({ length: edges }, (_, i) => {
    const angle = (turn * i) / edges
    return new Vector2(Math.sin(angle), Math.cos(angle))
  })
  const path = new Path()
  const cut = rounding / 200
  vertices.forEach((v, i) => {
    const a = v.clone().lerp(vertices[(i + edges - 1) % edges], cut)
    const b = v.clone().lerp(vertices[(i + 1) % edges], cut)
    if (i === 0) path.moveTo(a.x, a.y)
    else path.lineTo(a.x, a.y)
    path.quadraticCurveTo(v.x, v.y, b.x, b.y)
  })
  path.closePath()
  const radius = 1 - (cut * (1 - Math.cos(turn / edges))) / 2
  return path.getPoints(32).map((point) => point.divideScalar(radius))
}

type Layer = { angle: number; speed: number; scale: number; growth: number }

function follow(layer: Layer, lead: Layer, dt: number) {
  const stiffness = 400
  const damping = 32
  layer.speed +=
    (stiffness * (lead.angle - layer.angle) - damping * layer.speed) * dt
  layer.growth +=
    (stiffness * (lead.scale - layer.scale) - damping * layer.growth) * dt
  layer.angle += layer.speed * dt
  layer.scale += layer.growth * dt
}

function useSplineMotion({ rotation, distance, paused, spins }: Props) {
  const group = useRef<Group>(null!)
  const motion = useRef({
    time: 0,
    angle: 0,
    layers: [{ angle: 0, speed: 0, scale: 1, growth: 0 }],
  })
  const offset = MathUtils.degToRad(rotation)

  useFrame((_, delta) => {
    const m = motion.current
    const dt = Math.min(delta, 0.05)
    const { layers } = m
    layers.length = group.current.children.length
    const steps = Math.max(1, Math.ceil(dt * 120))
    const h = dt / steps
    for (let step = 0; step < steps; step++) {
      if (!paused) m.time += h
      m.angle = MathUtils.damp(m.angle, spins * turn, 4, h)
      layers[0].angle = Math.sin(m.time * 0.95) * 0.1 - m.angle
      layers[0].scale = 1 + Math.sin(m.time * 1.45) * 0.035

      // Follow the adjacent spline's motion, not its static rotation or radius.
      for (let i = 1; i < layers.length; i++) {
        const lead = layers[i - 1]
        const layer = (layers[i] ??= { ...lead })
        follow(layer, lead, h)
      }
    }
    group.current.children.forEach((line, i) => {
      const state = layers[i]
      line.rotation.z = state.angle - i * offset
      line.scale.setScalar(state.scale * (100 + i * distance))
    })
  })

  return group
}

function SplineLine({
  shade,
  ...props
}: ComponentProps<typeof Line> & { shade: Color }) {
  const line = useRef<ComponentRef<typeof Line>>(null!)
  const [initialColor] = useState(shade)
  const target = useRef(shade)
  const remaining = useRef(0)

  // WebGL strokes don't inherit the CSS --ink transition.
  useFrame((_, delta) => {
    if (!target.current.equals(shade)) {
      target.current = shade
      remaining.current = 0.25
    }
    if (remaining.current <= 0) return
    const step = Math.min(1, delta / remaining.current)
    line.current.material.color.lerp(shade, 1 - (1 - step) ** 2)
    remaining.current -= delta
  })

  return <Line {...props} ref={line} color={initialColor} />
}

function SplineLayers(props: Props) {
  const { edges, rounding, copies, distance, color } = props
  const group = useSplineMotion(props)
  const points = useMemo(
    () => createRoundedPolygon(edges, rounding),
    [edges, rounding]
  )
  const { width, height } = useThree((state) => state.size)
  const outer = 100 + copies * distance
  const fit = (Math.min(width, height) / 600) * (245 / Math.max(outer, 185))
  const hsl = new Color(color).getHSL({ h: 0, s: 0, l: 0 }, SRGBColorSpace)

  return (
    <group ref={group} scale={fit}>
      {Array.from({ length: copies + 1 }, (_, i) => {
        const t = (i * distance) / (90 + copies * distance)
        const shade = new Color().setHSL(
          hsl.h,
          hsl.s * (1 - t * 0.85),
          hsl.l,
          SRGBColorSpace
        )
        return (
          <SplineLine
            key={i}
            points={points}
            renderOrder={copies - i}
            frustumCulled={false}
            transparent
            depthWrite={false}
            shade={shade}
            opacity={Math.exp(-2 * t)}
            lineWidth={i === 0 ? 4 : 3.2 - t * 2.5}
          />
        )
      })}
    </group>
  )
}

export function Avatar(props: Props) {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 500], far: 1000 }}
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true }}
    >
      <SplineLayers {...props} />
    </Canvas>
  )
}
