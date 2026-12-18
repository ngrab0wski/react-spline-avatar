import { MathUtils, Vector2 } from "three"

export const personalities = {
  Calm: { pace: 0.8, energy: 0.8, curiosity: 0.75, damping: 34 },
  Playful: { pace: 1.15, energy: 1.2, curiosity: 1.4, damping: 29 },
  Energetic: { pace: 1.6, energy: 1.35, curiosity: 1, damping: 30 },
  Gentle: { pace: 0.65, energy: 0.65, curiosity: 1, damping: 38 },
  Focused: { pace: 1, energy: 0.45, curiosity: 0.4, damping: 32 },
  Mysterious: { pace: 0.55, energy: 1.1, curiosity: 0.6, damping: 37 },
  Glitchy: { pace: 1.2, energy: 1, curiosity: 0.8, damping: 29 },
}

export const expressions = {
  Idle: "Breathes and follows your pointer.",
  Curious: "Tilts and leans in for a closer look.",
  Happy: "Expands and twists from side to side.",
  Thinking: "Turns inward with counter-rotating layers.",
  Listening: "Opens up and draws particles inward.",
  Speaking: "Pulses in short phrases and sends particles out.",
  Sleeping: "Flattens and slows to a quiet breath.",
}

export type Behavior = {
  personality: keyof typeof personalities
  expression: keyof typeof expressions
  particles: boolean
  highlights: boolean
  bloom: boolean
}

export const defaultBehavior: Behavior = {
  personality: "Calm",
  expression: "Idle",
  particles: true,
  highlights: true,
  bloom: true,
}

export function createMotion() {
  const { pace, energy } = personalities[defaultBehavior.personality]
  const mix = Object.fromEntries(
    modes.map((mode) => [mode, Number(mode === defaultBehavior.expression)])
  ) as Record<Behavior["expression"], number>
  return {
    time: 0,
    angle: 0,
    spins: 0,
    recoilProgress: 1,
    turn: 0,
    pace,
    energy,
    look: new Vector2(),
    stretch: 0,
    speech: 0,
    jitter: 0,
    mix,
    layers: [{ angle: 0, speed: 0, scale: 1, growth: 0 }],
  }
}
export type Motion = ReturnType<typeof createMotion>
type Layer = Motion["layers"][number]
const modes = Object.keys(expressions) as Behavior["expression"][]
const { damp } = MathUtils
const tau = 2 * Math.PI

function follow(layer: Layer, lead: Layer, damping: number, dt: number) {
  layer.speed += (400 * (lead.angle - layer.angle) - damping * layer.speed) * dt
  layer.growth +=
    (400 * (lead.scale - layer.scale) - damping * layer.growth) * dt
  layer.angle += layer.speed * dt
  layer.scale += layer.growth * dt
}

export function advance(
  m: Motion,
  props: Pick<Behavior, "expression" | "personality"> & {
    paused: boolean
    reduced: boolean
    spins: number
    copies: number
  },
  pointer: Vector2,
  delta: number
) {
  const profile = personalities[props.personality]
  const dt = Math.min(delta, 0.05)
  const w = m.mix
  m.layers.length = props.copies + 1
  if (props.reduced) {
    // Set a complete pose in one frame, including when a spin is interrupted.
    for (const mode of modes) w[mode] = Number(mode === props.expression)
    m.look.set(0, 0)
    m.spins = props.spins
    m.angle = props.spins * tau
    m.recoilProgress = 1
    m.energy = profile.energy
    m.pace = profile.pace
    m.time = 0
    m.turn = 0.38 * w.Thinking
    m.stretch = 0.1 * w.Speaking - 0.42 * w.Sleeping
    const angle = m.turn + 0.32 * w.Curious - 0.2 * w.Happy - m.angle
    const scale =
      1 +
      0.1 * w.Happy -
      0.11 * w.Thinking +
      0.07 * w.Listening -
      0.12 * w.Sleeping
    for (let i = 0; i < m.layers.length; i++) {
      m.layers[i] = { angle, scale, speed: 0, growth: 0 }
    }
    return false
  }
  for (const mode of modes) {
    w[mode] = damp(w[mode], Number(mode === props.expression), 8, dt)
  }
  if (m.spins !== props.spins) {
    m.spins = props.spins
    m.recoilProgress = 0
  }
  m.recoilProgress = Math.min(1, m.recoilProgress + dt / 0.85)
  m.energy = damp(m.energy, profile.energy, 6, dt)
  m.pace = damp(m.pace, profile.pace, 6, dt)
  const awake = 1 - w.Sleeping
  const attention = props.paused
    ? 0
    : profile.curiosity * awake * (1 + w.Curious * 1.7)
  m.look.x = damp(m.look.x, pointer.x * attention, 6, dt)
  m.look.y = damp(m.look.y, pointer.y * attention, 6, dt)
  m.jitter = damp(m.jitter, Number(props.personality === "Glitchy"), 8, dt)
  const steps = Math.max(1, Math.ceil(dt * 120))
  const h = dt / steps
  for (let step = 0; step < steps; step++) {
    const elapsed = props.paused ? 0 : h * m.pace * (1 - 0.65 * w.Sleeping)
    m.time += elapsed
    m.turn = w.Thinking * Math.sin(m.time * 0.95) * 0.85
    m.angle = damp(m.angle, m.spins * tau, 4, h)
    const t = m.time
    const happy = w.Happy * m.energy
    const twist = Math.sin(t * 3.2)
    m.speech = w.Speaking * Math.sin(t * 11) * (0.6 + 0.4 * Math.sin(t * 3.2))
    const recoil =
      Math.sin(m.recoilProgress * tau * 1.5) * (1 - m.recoilProgress) ** 2
    m.stretch = -0.13 * recoil + 0.07 * m.speech - 0.42 * w.Sleeping
    const twitch = m.jitter * Math.sin(t * 38) ** 9 * 0.055
    const glance = Math.sin(t * 0.68) ** 15 * 0.08
    const breath = Math.sin(t * 1.45 + 0.22 * Math.sin(t * 0.8))
    const core = m.layers[0]
    core.angle =
      m.turn +
      happy * 0.32 * twist -
      m.angle -
      m.look.x * 0.12 +
      awake *
        (m.energy * (0.1 * Math.sin(t * 0.95) + glance) +
          twitch +
          w.Curious * (0.28 + 0.12 * Math.sin(t * 2)))
    core.scale =
      1 +
      m.energy * 0.035 * breath +
      happy * 0.12 * twist ** 2 +
      0.055 * m.speech -
      0.11 * w.Thinking +
      w.Listening * (0.055 + 0.03 * Math.sin(3 * t)) -
      0.12 * w.Sleeping
    for (let i = 1; i < m.layers.length; i++) {
      const lead = m.layers[i - 1]
      follow((m.layers[i] ??= { ...lead }), lead, profile.damping, h)
    }
  }

  // Paused scenes still need frames until deliberate actions and springs settle.
  return (
    !props.paused ||
    Math.abs(m.angle - props.spins * tau) > 0.0001 ||
    m.recoilProgress < 1 ||
    w[props.expression] < 0.9999 ||
    m.look.lengthSq() > 0.000001 ||
    Math.abs(m.energy - profile.energy) > 0.0001 ||
    Math.abs(m.jitter - Number(props.personality === "Glitchy")) > 0.0001 ||
    m.layers.some(
      (layer) => Math.abs(layer.speed) + Math.abs(layer.growth) > 0.0001
    )
  )
}
