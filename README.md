# React Spline Avatar

Run `pnpm install` and `pnpm dev` with Node.js 22.12+ and a WebGL 2 browser. Use `pnpm test`, `pnpm lint`, and `pnpm build` to check the app.

Use **Design** to edit the outlines. In **Motion**, pick an expression and personality, then move the pointer over the preview. Listening and Speaking simulate conversation without recording audio. You can turn particles, traveling highlights, and bloom on or off independently.

The preview fits the outlines to the available space. Distance adds a percentage of the inner radius per copy; rotation adds degrees per copy. Pause stops the idle motion, not deliberate spins. With reduced motion enabled, expressions use still poses and clicking gives a soft glow instead of a spin. Choose **Enable motion** to opt in to animation. Pause restores reduced motion. Changes to the system preference apply immediately.

## Preview check

1. Set Edges to 10 and Copies to 0. Check for one rounded decagon.
2. Set Copies and Distance to their maximums. All 25 outlines should fit inside the preview.
3. Click the avatar. The inner outline should complete one turn and the outer ones should follow and settle.
4. Select Pink, then Reset. Check for 12 teal copies around the default triangle.
