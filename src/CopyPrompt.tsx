import { useEffect, useRef, useState } from "react"
import { CheckIcon, CopyIcon } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import type { Behavior, Settings } from "./avatar"
import { avatarPrompt } from "./avatarPrompt"

export function CopyPrompt({
  settings,
  behavior,
}: {
  settings: Settings
  behavior: Behavior
}) {
  const [copied, setCopied] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    const base = new URL(import.meta.env.BASE_URL, location.href)
    const prompt = avatarPrompt(settings, behavior, base.href)
    window.clearTimeout(timer.current)
    try {
      await navigator.clipboard.writeText(prompt)
      setCopied(true)
      timer.current = window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
      const fallback = dialog.current
      const field = fallback?.querySelector("textarea")
      if (!fallback || !field) return
      field.value = prompt
      fallback.showModal()
      field.select()
    }
  }

  return (
    <>
      <Button variant="outline" className="copy-prompt ml-auto" onClick={copy}>
        {copied ? <CheckIcon /> : <CopyIcon />}
        <span aria-live="polite">{copied ? "Copied!" : "Copy prompt"}</span>
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby="copy-title"
        className="m-auto w-md rounded-xl border bg-background p-5 text-foreground backdrop:bg-black/60"
      >
        <h2 id="copy-title">
          Clipboard unavailable. Copy the prompt manually.
        </h2>
        <textarea
          readOnly
          aria-label="Avatar installation prompt"
          className="my-4 h-56 w-full rounded-md border p-2 text-sm"
        />
        <form method="dialog">
          <Button type="submit" variant="outline">
            Close
          </Button>
        </form>
      </dialog>
    </>
  )
}
