import type { Behavior, Settings } from "./avatar"

export function avatarPrompt(
  settings: Settings,
  behavior: Behavior,
  base: string
) {
  const registry = new URL("r/avatar.json", base)
  return `Add Spline Avatar as editable local source in this React project. Check React 19 and TypeScript compatibility first. Do not overwrite existing customizations.

If shadcn is configured, run the equivalent of this command with the project's package manager:
npx shadcn@latest add ${registry}

Otherwise, or if the registry is unreachable, copy src/avatar/ and the MIT license from https://github.com/ngrab0wski/react-spline-avatar into the project's components/spline-avatar directory. Install three, @react-three/fiber, @react-three/drei, @react-three/postprocessing and postprocessing, plus @types/three as a dev dependency. Do not install the studio or initialize shadcn.

In either case, replace the two default objects in spline-avatar/config.ts with the values below, preserving types, prop overrides and system reduced-motion support. Show how to render <Avatar /> in a sized container and verify the build.

${JSON.stringify({ defaultSettings: settings, defaultBehavior: behavior }, null, 2)}`
}
