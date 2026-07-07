# Shatter

**Shatter** is a neon top-down space-rock shooter with a central gravity well that runs entirely in the browser.

Pilot a small ship adrift in deep space, turning and thrusting under pure momentum while jagged rocks drift and tumble around you. Firing splits large rocks into smaller ones, and the smaller ones into smaller ones still, until the last fragments wink out. Clear the field and a new, denser wave arrives; an enemy saucer wanders in to hunt you.

Shatter's defining feature is the **gravity well**: a star fixed at the center of the field pulls on everything that flies ballistically — every bullet and every rock. Your ship and the enemy saucer are powered craft that fly free of the pull, so the star never wrests the ship out of your hands; instead it **shapes the board**. Shots bend as they cross the center, so you can curve a bullet around the star to strike a rock on its far side, and rocks travel on curved, wrapping paths that keep the whole field churning.

## Features

- **Gravity Well Mechanic**: The central star pulls bullets and rocks, creating curved trajectories and orbital paths
- **Inertial Flight**: Ship moves under momentum with gentle drag — turn and thrust to navigate
- **Rock Splitting**: Large rocks split into 2 medium, medium into 2 small, small are destroyed
- **Escalating Waves**: Each wave spawns more rocks that drift faster
- **Enemy Saucer**: Periodically appears, weaves across the field, and fires aimed shots
- **Neon Visuals**: Bright vector outlines and glows over near-black deep space
- **Synthesized Audio**: Web Audio API sounds for firing, explosions, thrust, and more

## Installation

```bash
npm ci
```

This installs all dependencies including Vite for building and Playwright for testing.

## Development

Start the development server with hot reload:

```bash
npm run dev
```

Open your browser to the URL shown in the terminal (typically `http://localhost:5173`).

## Production Build

Build the static site:

```bash
npm run build
```

This produces the complete static site in `dist/` with an `index.html` at the root. Serve this directory with any static file server to play the game.

Preview the production build locally:

```bash
npm run preview
```

## Controls

### Menus
- **Up/Down** or **W/S** — Move selection
- **Enter** or **Space** — Confirm
- **Esc** — Go back

### Flying
- **Left/Right** or **A/D** — Rotate ship
- **Up** or **W** — Thrust
- **Space** — Fire
- **Esc** or **P** — Pause

## Gameplay

- **Objective**: Survive as long as possible while destroying rocks and earning points
- **Scoring**: Large rocks = 20 pts, Medium = 50 pts, Small = 100 pts, Saucer = 200 pts
- **Lives**: Start with 3 ships. Earn an extra life every 10,000 points
- **Waves**: Clear all rocks to advance. Each wave spawns more rocks that drift faster
- **Gravity**: Bullets and rocks are pulled toward the central star. Use this to curve shots around obstacles
- **Invulnerability**: After respawning, you have 2.5 seconds of invulnerability (shown by blinking)

## Technology

- **TypeScript** — Type-safe game logic
- **Vite** — Fast build tool and dev server
- **Canvas 2D** — Real-time vector graphics rendering
- **Web Audio API** — Synthesized sound effects
- **Playwright** — Automated testing and screenshot capture

## Project Structure

```
shatter/
├── src/
│   ├── main.ts          — Entry point and canvas setup
│   ├── game.ts          — Game loop, state machine, update logic
│   ├── entities.ts      — Ship, bullets, rocks, saucer creation
│   ├── physics.ts       — Gravity, collisions, movement
│   ├── render.ts        — Canvas 2D drawing functions
│   ├── input.ts         — Keyboard input handling
│   ├── audio.ts         — Web Audio API sound synthesis
│   └── constants.ts     — Game constants and palette
├── specs/               — Game specification documents
├── reference/           — Reference screenshots
├── proof/               — Proof of implementation artifacts
── index.html           — HTML entry point
── package.json         — Dependencies and scripts
── tsconfig.json        — TypeScript configuration
└── vite.config.ts       — Vite build configuration
```

## License

This is a demonstration project built from specification.
