import { useRef, type RefObject } from "react"
import { useFrame } from "@react-three/fiber"
import type { Color } from "three"

// Owns the material color so React re-renders can't overwrite it.
export function useColorTransition(
  object: RefObject<{ material: { color: Color } }>,
  shade: Color
) {
  const displayed = useRef<Color>(null)
  const target = useRef(shade)
  const remaining = useRef(0)
  useFrame(({ invalidate }, delta) => {
    displayed.current ??= shade.clone()
    const color = displayed.current
    if (!target.current.equals(shade)) {
      target.current = shade
      remaining.current = 0.25
      // The first demand frame includes the time the canvas was asleep.
      delta = 0
    }
    if (remaining.current > 0) {
      if (delta >= remaining.current) {
        color.copy(shade)
        remaining.current = 0
      } else {
        color.lerp(shade, 1 - (1 - delta / remaining.current) ** 2)
        remaining.current -= delta
        invalidate()
      }
    }
    // Drei's Line resets its material to white whenever it rebuilds geometry.
    object.current.material.color.copy(color)
  })
}
