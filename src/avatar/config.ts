import type { Behavior } from "./motion"

export const defaultSettings = {
  edges: 3,
  rounding: 48,
  copies: 12,
  rotation: 9,
  distance: 14,
  color: "#9ae600",
}

export const defaultBehavior: Behavior = {
  personality: "Calm",
  expression: "Idle",
  particles: true,
  highlights: true,
  bloom: true,
}
