import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
} from "react"
import { Line } from "@react-three/drei"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Bloom, EffectComposer } from "@react-three/postprocessing"
import { Color, Group, MathUtils, Path, Vector2, SRGBColorSpace } from "three"
import { advance, createMotion, type Behavior, type Motion } from "./motion"
import { Atmosphere } from "./Atmosphere"

const turn = Math.PI * 2
const segments = 192
const white = Array.from({ length: segments + 1 }, () => new Color())

export type Settings = {
  edges: number
  rounding: number
  copies: number
  rotation: number
  distance: number
  color: string
}

type Props = Settings &
  Behavior & { paused: boolean; reduced: boolean; spins: number }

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
  return path
    .getSpacedPoints(segments)
    .map((point) => point.divideScalar(radius))
}

function useSplineMotion(props: Props, pointer: Vector2) {
  const group = useRef<Group>(null!)
  const [motion] = useState(createMotion)
  const invalidate = useThree((state) => state.invalidate)
  // Changes to motion props alone don't update a Three.js object until the next frame.
  useLayoutEffect(() => {
    invalidate()
  }, [invalidate, props])
  useFrame(({ size }, delta) => {
    advance(motion, props, pointer, delta)
    if (
      props.paused &&
      !props.reduced &&
      (Math.abs(motion.angle - props.spins * turn) > 0.0001 ||
        motion.recoilProgress < 1 ||
        motion.mix[props.expression] < 0.9999 ||
        motion.look.lengthSq() > 0.000001 ||
        motion.layers.some(
          (layer) => Math.abs(layer.speed) + Math.abs(layer.growth) > 0.0001
        ))
    )
      invalidate()
    const { look, stretch, mix } = motion
    const radius = Math.min(size.width, size.height)
    const fit =
      (radius * 0.39) / Math.max(100 + props.copies * props.distance, 185)
    group.current.position.set(
      radius * 0.011 * look.x,
      radius * (0.011 * look.y - 0.05 * mix.Sleeping),
      0
    )
    group.current.scale.set(fit * (1 - stretch * 0.28), fit * (1 + stretch), 1)
  }, -1)
  return { group, motion }
}

type LineProps = {
  points: Vector2[]
  shade: Color
  index: number
  fade: number
  motion: Motion
  settings: Props
}

function SplineLine({
  points,
  shade,
  index,
  fade,
  motion,
  settings,
}: LineProps) {
  const line = useRef<ComponentRef<typeof Line>>(null!)
  const [initialColor] = useState(shade)
  const target = useRef(shade)
  const remaining = useRef(0)
  const offset = MathUtils.degToRad(index * settings.rotation)
  useFrame(({ invalidate }, delta) => {
    const stroke = line.current
    const layer = motion.layers[index]
    const { mix, time, look } = motion
    stroke.rotation.z = layer.angle - offset - (index % 2) * 2 * motion.turn
    stroke.scale.setScalar(layer.scale * (100 + index * settings.distance))
    stroke.material.opacity = Math.exp(-2 * fade) * (1 - 0.42 * mix.Sleeping)
    // WebGL strokes don't inherit the CSS --ink transition.
    if (!target.current.equals(shade)) {
      target.current = shade
      remaining.current = 0.25
      // Demand rendering may have been asleep for longer than the transition.
      delta = 0
    }
    if (remaining.current > 0) {
      const step = Math.min(1, delta / remaining.current)
      stroke.material.color.lerp(shade, 1 - (1 - step) ** 2)
      remaining.current -= delta
      if (remaining.current > 0) invalidate()
    }

    // Reuse Drei's segment buffers so adjacent endpoints stay joined without rebuilding the path.
    const { instanceStart, instanceEnd, instanceColorStart, instanceColorEnd } =
      stroke.geometry.attributes
    const t = time - index * 0.075
    const amplitude =
      motion.energy * (0.022 + 0.024 * mix.Speaking) * (1 - mix.Sleeping)
    const cos = Math.cos(stroke.rotation.z),
      sin = Math.sin(stroke.rotation.z)
    const x = (look.x * cos + look.y * sin) * 0.016
    const y = (look.y * cos - look.x * sin) * 0.016
    const highlight = (time * 0.14 + index * 0.119) % 1
    for (let i = 0; i < segments; i++) {
      const p = points[i]
      const u = i / segments
      const wave =
        Math.sin(turn * 2 * u + t * 1.3) +
        0.55 * Math.cos(turn * 3 * u - t * 1.7)
      const r = 1 + amplitude * wave + (p.x * x + p.y * y) * (1 - fade)
      const prev = (i + segments - 1) % segments
      instanceStart.setXYZ(i, p.x * r, p.y * r, 0)
      instanceEnd.setXYZ(prev, p.x * r, p.y * r, 0)
      const gap = Math.abs(u - highlight)
      const d = Math.min(gap, 1 - gap)
      const light = settings.highlights
        ? (1 - mix.Sleeping) *
          (0.75 * Math.exp(-d * d * 280) + 2.5 * Math.exp(-d * d * 24000))
        : 0
      instanceColorStart.setXYZ(i, 1 + light, 1 + light, 1 + light)
      instanceColorEnd.setXYZ(prev, 1 + light, 1 + light, 1 + light)
    }
    // Start and end share an interleaved buffer for each attribute.
    instanceStart.needsUpdate = true
    instanceColorStart.needsUpdate = true
  })
  return (
    <Line
      ref={line}
      points={points}
      vertexColors={white}
      renderOrder={settings.copies - index}
      frustumCulled={false}
      transparent
      depthWrite={false}
      color={initialColor}
      lineWidth={index === 0 ? 4 : 3.2 - fade * 2.5}
    />
  )
}

function SplineLayers(props: Props & { pointer: Vector2 }) {
  const { edges, rounding, copies, distance, color, pointer } = props
  const points = useMemo(
    () => createRoundedPolygon(edges, rounding),
    [edges, rounding]
  )
  const { group, motion } = useSplineMotion(props, pointer)
  const hsl = new Color(color).getHSL({ h: 0, s: 0, l: 0 }, SRGBColorSpace)
  return (
    <>
      <group ref={group}>
        {Array.from({ length: copies + 1 }, (_, i) => {
          const fade = (i * distance) / (90 + copies * distance)
          const shade = new Color().setHSL(
            hsl.h,
            hsl.s * (1 - fade * 0.85),
            hsl.l,
            SRGBColorSpace
          )
          return (
            <SplineLine
              key={i}
              points={points}
              index={i}
              fade={fade}
              shade={shade}
              motion={motion}
              settings={props}
            />
          )
        })}
      </group>
      {props.particles && <Atmosphere motion={motion} color={color} />}
      {props.bloom && (
        <EffectComposer multisampling={2}>
          <Bloom
            mipmapBlur
            intensity={0.65}
            luminanceThreshold={0.42}
            radius={0.48}
          />
        </EffectComposer>
      )}
    </>
  )
}

export function Avatar(props: Props) {
  const [pointer] = useState(() => new Vector2())
  return (
    <Canvas
      frameloop={props.reduced || props.paused ? "demand" : "always"}
      onPointerMove={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect()
        pointer.set(
          ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
          1 - ((event.clientY - bounds.top) / bounds.height) * 2
        )
      }}
      onPointerLeave={() => pointer.set(0, 0)}
      orthographic
      camera={{ position: [0, 0, 500], far: 1000 }}
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true }}
    >
      <SplineLayers {...props} pointer={pointer} />
    </Canvas>
  )
}
