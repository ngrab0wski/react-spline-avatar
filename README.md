# React Spline Avatar

Run `pnpm install` and `pnpm dev` with Node.js 22.12+ and a WebGL 2 browser. Use `pnpm lint` and `pnpm build` to check the app.

The preview fits the outlines to the available space. Distance adds a percentage of the inner radius per copy; rotation adds degrees per copy. Pause stops the idle motion, not deliberate spins. Reduced-motion users start paused.

## Preview check

1. Set Edges to 10 and Copies to 0. Check for one rounded decagon.
2. Set Copies and Distance to their maximums. All 25 outlines should fit inside the preview.
3. Click the avatar. The inner outline should complete one turn and the outer ones should follow and settle.
4. Select Pink, then Reset. Check for 12 teal copies around the default triangle.
