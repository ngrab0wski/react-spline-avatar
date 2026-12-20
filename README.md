# React Spline Avatar

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/avatar.png">
    <img src="docs/avatar.gif" width="476" height="306" alt="Rounded spline outlines shift from teal through blue, violet, pink and amber as the avatar twists, spins, draws in particles and returns to a gentle idle motion.">
  </picture>
</p>

Run `pnpm install` and `pnpm dev` with Node.js 22.12+ and a WebGL 2 browser. Use `pnpm lint` and `pnpm build` for linting and production builds.

Use **Design** to edit the outlines. In **Motion**, pick an expression and personality, then move the pointer over the preview. Listening and Speaking simulate conversation without recording audio. You can turn particles, traveling highlights, and bloom on or off independently.

The preview fits the outlines to the available space. Distance adds a percentage of the inner radius per copy; rotation adds degrees per copy. Pause stops the idle motion, not deliberate spins. With reduced motion enabled, expressions use still poses and clicking gives a soft glow instead of a spin. Choose **Enable motion** to opt in to animation. Pause restores reduced motion. Changes to the system preference apply immediately.

## Usage

Choose **Copy prompt** in the studio and paste it into your coding agent. The prompt includes the current design, personality, expression and effects. The agent sets these as defaults in `spline-avatar/config.ts`. Pause, spins and motion preferences stay local to the preview.

For a React 19 TypeScript project with shadcn configured, you can also install the source directly:

```sh
pnpm dlx shadcn@latest add https://ngrab0wski.github.io/react-spline-avatar/r/avatar.json
```

The command alone installs the original defaults. Edit `config.ts` to change them. Import `Avatar` from your components directory, for example `@/components/spline-avatar`.

Without shadcn, copy `src/avatar/` and `LICENSE` into a React 19 TypeScript project. The renderer does not require the studio CSS, Tailwind or shadcn/ui. Install the rendering dependencies:

```sh
pnpm add three @react-three/fiber @react-three/drei @react-three/postprocessing postprocessing
pnpm add -D @types/three
```

```tsx
import { Avatar } from './avatar'

export function Companion() {
  return (
    <div style={{ width: 320, height: 320 }}>
      <Avatar color="#51a2ff" expression="Happy" personality="Playful" />
    </div>
  )
}
```

`<Avatar />` fills its parent. All `AvatarProps` are optional. The module exports `defaultSettings`, `defaultBehavior`, `ranges`, `expressions` and `personalities` for building your own controls. Numeric shape settings stay within the exported ranges. Edges and copies round to whole numbers.

The component follows the system motion preference unless you pass `reduced` explicitly. Set `paused` to stop idle animation and increment `spins` by one for each deliberate turn. The host owns the buttons, click handling and optional glow feedback.

## Agent skills (optional)

To install the skills pinned in `skills-lock.json`, run `pnpm dlx skills install --frozen-lockfile` from the project root. You don’t need these skills to run the app.
