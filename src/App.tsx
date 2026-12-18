import { useState, type CSSProperties } from "react"
import {
  ArrowsInSimple,
  ArrowsOutSimple,
  ArrowCounterClockwise,
  CursorClick,
  Pause,
  Play,
  Polygon,
  Shuffle,
  Stack,
  Swatches,
  SlidersHorizontal,
} from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Separator } from "@/components/ui/separator"
import { Avatar, type Settings } from "./Avatar"

// Tailwind 400 swatches, in sRGB for Three.js.
const colors = {
  Red: "#ff6467",
  Orange: "#ff8904",
  Amber: "#ffb900",
  Yellow: "#ffdf20",
  Lime: "#9ae600",
  Green: "#05df72",
  Emerald: "#00d492",
  Teal: "#00d5be",
  Cyan: "#00d3f2",
  Sky: "#00bcff",
  Blue: "#51a2ff",
  Indigo: "#7c86ff",
  Violet: "#a684ff",
  Purple: "#c27aff",
  Pink: "#fb64b6",
  Rose: "#ff637e",
}
const defaults = {
  edges: 3,
  rounding: 48,
  copies: 12,
  rotation: 9,
  distance: 14,
  color: colors.Teal,
}
const controls = {
  edges: ["Edges", 3, 10, ""],
  rounding: ["Rounding", 5, 100, "%"],
  copies: ["Copies", 0, 24, ""],
  rotation: ["Rotation", 0, 45, "°"],
  distance: ["Distance", 1, 32, "%"],
} as const

type Key = keyof typeof controls
function random(min: number, max: number) {
  return min + Math.floor(Math.random() * (max - min + 1))
}

export default function App() {
  const [settings, setSettings] = useState<Settings>(defaults)
  const [paused, setPaused] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches
  )
  const [spins, setSpins] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const spin = () => setSpins((s) => s + 1)
  function randomize() {
    const palette = Object.values(colors)
    const next = { ...defaults, color: palette[random(0, palette.length - 1)] }
    for (const key of Object.keys(controls) as Key[]) {
      const [, min, max] = controls[key]
      next[key] = random(min, max)
    }
    setSettings(next)
  }
  function control(key: Key) {
    const [label, min, max, unit] = controls[key]
    return (
      <div className="control">
        <div className="flex items-center justify-between">
          <span id={key}>{label}</span>
          <output>
            {settings[key]}
            {unit}
          </output>
        </div>
        <Slider
          aria-labelledby={key}
          min={min}
          max={max}
          value={[settings[key]]}
          onValueChange={(value) =>
            setSettings({
              ...settings,
              [key]: Array.isArray(value) ? value[0] : value,
            })
          }
        />
      </div>
    )
  }
  const expandLabel = expanded ? "Exit full preview" : "Expand preview"
  return (
    <main
      className={expanded ? "expanded" : ""}
      style={{ "--ink": settings.color } as CSSProperties}
      onKeyDown={(e) => {
        if (e.key === "Escape") setExpanded(false)
      }}
    >
      <section className="preview" aria-label="Avatar preview">
        <header>
          <svg width="35" height="35" viewBox="0 0 40 40" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <path
                key={i}
                transform={`rotate(${i * 19} 20 20) translate(20 20) scale(${1 - i * 0.23}) translate(-20 -20)`}
                d="M15 6 Q20 -1 25 6 L37 27 Q40 34 31 34 H9 Q0 34 3 27 Z"
                stroke="var(--ink)"
                strokeWidth="2.3"
                fill="none"
              />
            ))}
          </svg>
          <h1>Spline</h1>
          <span className="subtitle">Avatar Studio</span>
          <Button
            className="ml-auto"
            variant="ghost"
            size="icon-lg"
            aria-label={expandLabel}
            title={expandLabel}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? <ArrowsInSimple /> : <ArrowsOutSimple />}
          </Button>
        </header>
        <button className="art" aria-label="Spin avatar" onClick={spin}>
          <Avatar {...settings} paused={paused} spins={spins} />
        </button>
        <div className="transport">
          <Button
            variant="ghost"
            size="icon"
            aria-label={paused ? "Play animation" : "Pause animation"}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play weight="fill" /> : <Pause weight="fill" />}
          </Button>
          <Separator orientation="vertical" />
          <Button variant="ghost" onClick={spin}>
            <CursorClick data-icon="inline-start" />
            Click to spin
          </Button>
        </div>
      </section>
      <aside hidden={expanded}>
        <div className="panel-title">
          <SlidersHorizontal />
          <h2>Avatar settings</h2>
          <Button
            className="ml-auto"
            variant="ghost"
            size="sm"
            onClick={() => setSettings(defaults)}
          >
            <ArrowCounterClockwise data-icon="inline-start" />
            Reset
          </Button>
        </div>
        <Separator />
        <section>
          <h3>
            <Polygon />
            Shape
          </h3>
          {control("edges")}
          {control("rounding")}
        </section>
        <Separator />
        <section>
          <h3>
            <Stack />
            Layers
          </h3>
          {control("copies")}
          {control("rotation")}
          {control("distance")}
        </section>
        <Separator />
        <section>
          <h3>
            <Swatches />
            Color
            <span className="ml-auto text-sm font-normal text-muted-foreground">
              {
                Object.entries(colors).find(
                  ([, hex]) => hex === settings.color
                )?.[0]
              }
            </span>
          </h3>
          <div className="palette">
            {Object.entries(colors).map(([name, hex]) => (
              <button
                key={name}
                title={name}
                aria-label={name}
                aria-pressed={settings.color === hex}
                style={{ backgroundColor: hex }}
                onClick={() => setSettings({ ...settings, color: hex })}
              />
            ))}
          </div>
        </section>
        <footer>
          <Button
            variant="outline"
            size="lg"
            className="w-full"
            onClick={randomize}
          >
            <Shuffle data-icon="inline-start" />
            Randomize
          </Button>
        </footer>
      </aside>
    </main>
  )
}
