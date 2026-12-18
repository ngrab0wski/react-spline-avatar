import {
  defaultBehavior,
  expressions,
  personalities,
  type Behavior,
} from "./motion"

export const defaultSettings = {
  edges: 3,
  rounding: 48,
  copies: 12,
  rotation: 9,
  distance: 14,
  color: "#00d5be",
}

export const ranges = {
  edges: [3, 10],
  rounding: [5, 100],
  copies: [0, 24],
  rotation: [0, 45],
  distance: [1, 32],
} as const

export type Settings = typeof defaultSettings
export type ResolvedProps = Settings &
  Behavior & {
    paused: boolean
    reduced: boolean
    spins: number
  }
export type AvatarProps = Partial<ResolvedProps>

export function resolveProps(
  props: AvatarProps,
  reduced: boolean
): ResolvedProps {
  function value(key: keyof typeof ranges) {
    const n = props[key]
    if (n === undefined || !Number.isFinite(n)) return defaultSettings[key]
    const [min, max] = ranges[key]
    return Math.max(min, Math.min(max, n))
  }
  return {
    edges: Math.round(value("edges")),
    rounding: value("rounding"),
    copies: Math.round(value("copies")),
    rotation: value("rotation"),
    distance: value("distance"),
    color: props.color ?? defaultSettings.color,
    personality:
      props.personality && Object.hasOwn(personalities, props.personality)
        ? props.personality
        : defaultBehavior.personality,
    expression:
      props.expression && Object.hasOwn(expressions, props.expression)
        ? props.expression
        : defaultBehavior.expression,
    particles: props.particles ?? defaultBehavior.particles,
    highlights: props.highlights ?? defaultBehavior.highlights,
    bloom: props.bloom ?? defaultBehavior.bloom,
    paused: props.paused ?? false,
    reduced,
    spins: Number.isSafeInteger(props.spins) ? props.spins! : 0,
  }
}
