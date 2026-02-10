# Axie Hangout

A top-down mini-game where you control a Spine-animated Axie on a procedurally generated map. Built with Phaser 3 and PixiJS.

## Features

- **Live Axie rendering** from 512-bit gene hex strings using `@axieinfinity/mixer`
- **Spine animations** with smooth blend transitions (idle, run, melee attack, ranged attack)
- **Procedural world** with grass tiles, winding paths, trees, rocks, flowers, and a water pond
- **Arcade physics** with collision detection against obstacles
- **Synthesized sound effects** via Web Audio API (8 shout variants)
- **Camera follow** with lerp smoothing and world bounds

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Game framework | Phaser 3.85+ |
| Spine rendering | PixiJS 7 + pixi-spine (runtime-3.8) |
| Axie generation | @axieinfinity/mixer 1.4.8 |
| Language | TypeScript 5.9+ (strict) |
| Build tool | Vite 6 |

## Getting Started

### Prerequisites

- Node.js 18+

### Install & Run

```bash
npm install
npm run dev
```

Opens at [http://localhost:3000](http://localhost:3000).

### Build

```bash
npm run build
```

Produces a static site in `dist/`.

## Controls

| Key | Action |
|-----|--------|
| Arrow keys | Move |
| Space | Melee attack |
| E | Ranged attack |
| Enter | Random shout sound |

## Architecture

The game uses a dual-renderer approach:

- **Phaser** handles game logic, physics, input, camera, and the procedural tile world.
- **PixiJS** renders Spine-animated Axies as a transparent overlay canvas synced to Phaser's camera each frame.

```
BootScene (init mixer data)
    └─> HangoutScene
          ├─ Phaser: world generation, physics, input, camera
          ├─ PixiJS overlay: Spine Axie rendering
          ├─ PlayerController: input -> physics body -> Spine position sync
          └─ AnimationStateMachine: IDLE <-> RUN <-> ATTACK
```

## Project Structure

```
src/
  main.ts                  # Phaser.Game bootstrap
  config.ts                # Game constants and animation names
  types.d.ts               # Ambient types for @axieinfinity/mixer
  scenes/
    BootScene.ts            # Mixer data loading with progress bar
    HangoutScene.ts         # Main gameplay scene
  axie/
    mixer-init.ts           # One-time mixer initialization
    axie-builder.ts         # Genes -> Spine object pipeline
    pixi-sync.ts            # PixiJS overlay synced to Phaser canvas
  player/
    player-controller.ts    # Input, physics body, direction flipping
    animation-state.ts      # Animation state machine with mix transitions
  world/
    map-generator.ts        # Procedural map generation
  audio/
    shout-sounds.ts         # Web Audio synthesized sound effects
```

## Deployment

The build output is a static site. Deploy `dist/` to any static hosting provider (Vercel, Netlify, GitHub Pages, etc.).

## License

Private
