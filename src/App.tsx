import { useState, type CSSProperties } from "react"
import {
  ArrowsInSimpleIcon,
  ArrowsOutSimpleIcon,
  ArrowCounterClockwiseIcon,
  CursorClickIcon,
  GithubLogoIcon,
  PauseIcon,
  PlayIcon,
  PolygonIcon,
  ShuffleIcon,
  StackIcon,
  SwatchesIcon,
  SlidersHorizontalIcon,
  WaveformIcon,
  SparkleIcon,
  SmileyIcon,
  FingerprintIcon,
} from "@phosphor-icons/react"
import { CopyPrompt } from "./CopyPrompt"
import { Button, buttonVariants } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Separator } from "@/components/ui/separator"
import {
  Avatar,
  defaultSettings as defaults,
  ranges,
  useReducedMotion,
  defaultBehavior,
  expressions,
  personalities,
} from "./avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Switch } from "@/components/ui/switch"

const effects = {
  particles: "Particles",
  highlights: "Traveling highlights",
  bloom: "Bloom",
}

// Tailwind 400 swatches, in sRGB for Three.js.
const colors = {
  Red: "#ff6467",
  Orange: "#ff8904",
  Amber: "#ffb900",
  Yellow: "#ffdf20",
  Lime: defaults.color,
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
const controls = {
  edges: ["Edges", ""],
  rounding: ["Rounding", "%"],
  copies: ["Copies", ""],
  rotation: ["Rotation", "°"],
  distance: ["Distance", "%"],
} as const

type Key = keyof typeof controls
function random(min: number, max: number) {
  return min + Math.floor(Math.random() * (max - min + 1))
}

export default function App() {
  const [behavior, setBehavior] = useState(defaultBehavior)
  const [settings, setSettings] = useState(defaults)
  const prefersReduced = useReducedMotion()
  const [optedIn, setOptedIn] = useState(false)
  const [paused, setPaused] = useState(false)
  const [pulse, setPulse] = useState(0)
  const reduced = prefersReduced && !optedIn
  const [spins, setSpins] = useState(0)
  const [expanded, setExpanded] = useState(false)
  // An opt-in applies only while the current reduced-motion preference lasts.
  if (!prefersReduced && (optedIn || pulse > 0)) {
    setOptedIn(false)
    setPulse(0)
  }
  function interact() {
    if (reduced) setPulse((n) => n + 1)
    else setSpins((s) => s + 1)
  }
  function togglePlayback() {
    setPulse(0)
    if (prefersReduced) {
      setOptedIn(!optedIn)
      setPaused(false)
    } else setPaused(!paused)
  }
  const playbackLabel = reduced
    ? "Enable motion"
    : optedIn
      ? "Restore reduced motion"
      : paused
        ? "Play animation"
        : "Pause animation"
  function randomize() {
    const palette = Object.values(colors)
    const next = { ...defaults, color: palette[random(0, palette.length - 1)] }
    for (const key of Object.keys(controls) as Key[]) {
      const [min, max] = ranges[key]
      next[key] = random(min, max)
    }
    setSettings(next)
  }
  function choice(key: "expression" | "personality", label: string) {
    const options = key === "expression" ? expressions : personalities
    return (
      <ToggleGroup
        aria-label={label}
        variant="outline"
        value={[behavior[key]]}
        onValueChange={([value]) => {
          if (value) setBehavior({ ...behavior, [key]: value })
        }}
      >
        {Object.keys(options).map((name) => (
          <ToggleGroupItem key={name} value={name}>
            {name}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    )
  }
  function control(key: Key) {
    const [label, unit] = controls[key]
    const [min, max] = ranges[key]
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
            <use
              href={`${import.meta.env.BASE_URL}favicon.svg#logo`}
              stroke="var(--ink)"
            />
          </svg>
          <h1>Spline</h1>
          <span className="subtitle">Avatar Studio</span>
          <CopyPrompt settings={settings} behavior={behavior} />
          <a
            className={buttonVariants({
              variant: "ghost",
              size: "icon-lg",
            })}
            href="https://github.com/ngrab0wski/react-spline-avatar"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View project on GitHub (opens in a new tab)"
            title="View project on GitHub"
          >
            <GithubLogoIcon aria-hidden="true" />
          </a>
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label={expandLabel}
            title={expandLabel}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? <ArrowsInSimpleIcon /> : <ArrowsOutSimpleIcon />}
          </Button>
        </header>
        <button
          className="art"
          aria-label={reduced ? "Glow avatar" : "Spin avatar"}
          onClick={interact}
        >
          <Avatar
            {...settings}
            {...behavior}
            paused={paused}
            reduced={reduced}
            spins={spins}
          />
          {reduced && pulse > 0 && (
            <span key={pulse} className="glow-pulse" aria-hidden="true" />
          )}
        </button>
        <div className="transport">
          <Button
            variant="ghost"
            size={reduced ? "default" : "icon"}
            aria-label={playbackLabel}
            title={playbackLabel}
            onClick={togglePlayback}
          >
            {paused || reduced ? (
              <PlayIcon weight="fill" />
            ) : (
              <PauseIcon weight="fill" />
            )}
            {reduced && playbackLabel}
          </Button>
          <Separator orientation="vertical" />
          <Button variant="ghost" onClick={interact}>
            <CursorClickIcon data-icon="inline-start" />
            {reduced ? "Click to glow" : "Click to spin"}
          </Button>
        </div>
      </section>
      <aside hidden={expanded}>
        <div className="panel-title">
          <SlidersHorizontalIcon />
          <h2>Avatar settings</h2>
          <Button
            className="ml-auto"
            variant="ghost"
            size="sm"
            onClick={() => {
              setSettings(defaults)
              setBehavior(defaultBehavior)
            }}
          >
            <ArrowCounterClockwiseIcon data-icon="inline-start" />
            Reset
          </Button>
        </div>
        <Tabs defaultValue="design" className="flex-1 gap-0">
          <TabsList className="w-full" aria-label="Avatar settings">
            <TabsTrigger value="design">
              <PolygonIcon />
              Design
            </TabsTrigger>
            <TabsTrigger value="motion">
              <WaveformIcon />
              Motion
            </TabsTrigger>
          </TabsList>
          <TabsContent value="design">
            <section>
              <h3>
                <PolygonIcon />
                Shape
              </h3>
              {control("edges")}
              {control("rounding")}
            </section>
            <Separator />
            <section>
              <h3>
                <StackIcon />
                Layers
              </h3>
              {control("copies")}
              {control("rotation")}
              {control("distance")}
            </section>
            <Separator />
            <section>
              <h3>
                <SwatchesIcon />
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
                <ShuffleIcon data-icon="inline-start" />
                Randomize
              </Button>
            </footer>
          </TabsContent>
          <TabsContent value="motion">
            <section>
              <h3>
                <SmileyIcon />
                Expression
              </h3>
              {choice("expression", "Expression")}
              <p className="text-muted-foreground" aria-live="polite">
                {reduced
                  ? "Reduced motion is on. Expressions use still poses."
                  : paused
                    ? "Press play to preview motion."
                    : expressions[behavior.expression]}
              </p>
            </section>
            <Separator />
            <section>
              <h3>
                <FingerprintIcon />
                Personality
              </h3>
              {choice("personality", "Personality")}
            </section>
            <Separator />
            <section>
              <h3>
                <SparkleIcon />
                Atmosphere
              </h3>
              {(Object.keys(effects) as (keyof typeof effects)[]).map((key) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center justify-between"
                >
                  {effects[key]}
                  <Switch
                    checked={behavior[key]}
                    onCheckedChange={(checked) =>
                      setBehavior({ ...behavior, [key]: checked })
                    }
                  />
                </label>
              ))}
            </section>
          </TabsContent>
        </Tabs>
      </aside>
    </main>
  )
}
