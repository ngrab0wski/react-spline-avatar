"use client"

import { useSyncExternalStore } from "react"

const preference =
  typeof matchMedia === "function"
    ? matchMedia("(prefers-reduced-motion: reduce)")
    : null

function subscribe(notify: () => void) {
  preference?.addEventListener("change", notify)
  return () => preference?.removeEventListener("change", notify)
}

const noSubscription = () => () => {}

export function useReducedMotion(override?: boolean) {
  return useSyncExternalStore(
    override === undefined ? subscribe : noSubscription,
    () => override ?? preference?.matches ?? false,
    () => override ?? true
  )
}
