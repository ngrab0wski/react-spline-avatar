import { useRef, useState, type RefObject } from "react"
import { useFrame } from "@react-three/fiber"
import type { Color } from "three"

// Keep the initial prop stable so React doesn't overwrite an in-progress blend.
export function useColorTransition(
  object: RefObject<{ material: { color: Color } }>,
  shade: Color
) {
  const [initial] = useState(shade)
  const target = useRef(shade)
  const remaining = useRef(0)
  useFrame(({ invalidate }, delta) => {
    if (!target.current.equals(shade)) {
      target.current = shade
      remaining.current = 0.25
      // The first demand frame includes the time the canvas was asleep.
      delta = 0
    }
    if (remaining.current <= 0) return
    const color = object.current.material.color
    if (delta >= remaining.current) {
      color.copy(shade)
      remaining.current = 0
      return
    }
    color.lerp(shade, 1 - (1 - delta / remaining.current) ** 2)
    remaining.current -= delta
    invalidate()
  })
  return initial
}
