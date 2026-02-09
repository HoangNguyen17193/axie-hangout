# Technical Plan: Axie Hangout Mini-Game

## Stack

- **Phaser 3** (3.85+) + **TypeScript** -- single canvas, single renderer
- **Vite** for dev server + production build (deploy as static web mini-game)
- **@axieinfinity/mixer** (1.4.8) for generating Axie Spine data from genes
- **@esotericsoftware/spine-phaser** for Spine rendering inside Phaser (version TBD after inspecting mixer Spine version)

---

## Architecture: Single Canvas with Custom Mixer-to-SpinePhaser Adapter

The mixer outputs a `MixedSkeletonData` (a raw Spine JSON skeleton object) + a `variant` string. Its `skins[0].attachments` reference individual sprite images on the Axie CDN (`https://axiecdn.axieinfinity.com/mixer-stuffs/v6/`). There is **no `.atlas` file** -- each attachment is a separate image.

The adapter ("glue layer") will:

1. Call `getAxieSpineFromGenes()` to get skeleton JSON + variant
2. Extract all image paths from `skins[0].attachments` using `getVariantAttachmentPath()`
3. Preload each image via Phaser's loader (`this.load.image()`)
4. Construct a synthetic `TextureAtlas` in memory using spine-core's `TextureAtlas` + `addTextureHash()` with Phaser textures wrapped as Spine textures
5. Parse skeleton with `SkeletonJson.readSkeletonData()`
6. Register the resulting `SkeletonData` with spine-phaser so `this.add.spine()` can use it
7. Cache results keyed by genes hash

---

## Directory Structure

```
src/
  main.ts                     # Vite entry, Phaser.Game bootstrap
  config.ts                   # Game constants (screen size, physics, etc.)
  scenes/
    BootScene.ts              # Init mixer data, preload tilemap + Axie assets
    HangoutScene.ts           # Main gameplay scene
    UIScene.ts                # HUD overlay (parallel scene)
  axie/
    mixer-init.ts             # Lazy-load mixer JSONs + initAxieMixer()
    axie-builder.ts           # genes -> SkeletonData (the adapter/glue layer)
    spine-texture-bridge.ts   # Wraps Phaser textures as spine-core Textures
  player/
    player-controller.ts      # Input -> velocity + animation state
    animation-state.ts        # FSM: IDLE / RUN / ATTACK
  world/
    map-generator.ts          # Top-down tilemap (Tiled JSON or procedural)
  assets/
    tiles/                    # Tileset images + Tiled map JSON
    ui/                       # HUD sprites
index.html
vite.config.ts
tsconfig.json
package.json
```

---

## Implementation Phases

### Phase 1 -- Scaffold (Day 1)

- `npm create vite` with TypeScript template
- Install: phaser, @axieinfinity/mixer, @esotericsoftware/spine-phaser-v3 (or v4)
- Basic Phaser config with WebGL, SpinePlugin registered
- BootScene with loading bar, transition to empty HangoutScene
- Determine correct spine-phaser version by inspecting `skeleton.spine` field from mixer output

### Phase 2 -- Axie Rendering (Day 2-3)

- `mixer-init.ts`: dynamic import of 4 mixer JSON data files, call `initAxieMixer()`
- `spine-texture-bridge.ts`: adapter that wraps Phaser WebGL textures as spine-core `Texture` objects
- `axie-builder.ts`: full pipeline (genes -> load images -> TextureAtlas -> SkeletonData)
- Render one Axie with idle animation via `this.add.spine()`
- **Milestone: single Axie visible and animating in Phaser scene**

### Phase 3 -- Movement & Input (Day 3-4)

- Arrow key input handling (up/down/left/right for top-down movement)
- Invisible Arcade Physics body at Axie position
- `animation-state.ts` FSM: IDLE <-> RUN with mix transitions
- Flip sprite direction based on left/right movement
- Space/E for attack animation (play once, return to idle)
- **Milestone: Axie moves with arrows, animations transition smoothly**

### Phase 4 -- World Map (Day 4-5)

- Create top-down tilemap (grass, paths, water, trees) using Tiled or procedural generation
- Camera follows player (`camera.startFollow()`)
- World bounds + collision layer (water, rocks)
- Static decoration objects
- **Milestone: Axie walks around a Pokemon-style map**

### Phase 5 -- Polish & Deploy (Day 6-7)

- Mobile virtual joystick (touch controls)
- Basic HUD: Axie info display
- Audio: background music + footstep SFX
- `vite build` produces static dist/ folder
- Deploy to Vercel/Netlify as static site
- Performance pass: texture caching, lazy loading, responsive canvas

---

## Key Technical Details

### Mixer Initialization

```ts
const [Genes, Samples, Variants, Animations] = await Promise.all([
  import('@axieinfinity/mixer/dist/data/axie-2d-v3-stuff-genes.json'),
  import('@axieinfinity/mixer/dist/data/axie-2d-v3-stuff-samples.json'),
  import('@axieinfinity/mixer/dist/data/axie-2d-v3-stuff-variant.json'),
  import('@axieinfinity/mixer/dist/data/axie-2d-v3-stuff-animations.json'),
]);
initAxieMixer(Genes.default, Samples.default, Variants.default, Animations.default);
```

### Adapter Glue (core challenge)

```ts
// 1. Get mixer output
const { skeletonDataAsset, variant } = getAxieSpineFromGenes(genes, meta, false);

// 2. Extract image paths from skeleton skins
const images = extractImagePaths(skeletonDataAsset, variant);
// Each image: { key: "body/body-00", url: "https://axiecdn.../v6/body/body-00.png" }

// 3. Preload via Phaser loader
images.forEach(img => this.load.image(img.key, img.url));
await loaderComplete;

// 4. Build TextureAtlas from Phaser textures
const atlas = new spine.TextureAtlas();
const textureHash = {};
images.forEach(img => {
  textureHash[img.key] = wrapPhaserTextureAsSpine(this.textures.get(img.key));
});
atlas.addTextureHash(textureHash, false);

// 5. Parse skeleton
const loader = new spine.AtlasAttachmentLoader(atlas);
const jsonParser = new spine.SkeletonJson(loader);
const skeletonData = jsonParser.readSkeletonData(skeletonDataAsset);

// 6. Create SpineGameObject
const axie = this.add.spine(x, y, skeletonData, atlasKey);
axie.animationState.setAnimation(0, 'action/idle/normal', true);
```

### Animation Names (from mixer-playground)

- `action/idle/normal` -- idle loop
- `draft/run-origin` -- running loop
- `attack/ranged/cast-fly` -- ranged attack
- `attack/melee/tail-smash` -- melee attack

### Mix Transitions

```ts
stateData.setMix('draft/run-origin', 'action/idle/normal', 0.1);
stateData.setMix('action/idle/normal', 'draft/run-origin', 0.2);
```

### Hardcoded Sample Genes (MVP)

```ts
const SAMPLE_GENES =
  '0x20000000000003000181a09082040000000100040800800400000090086044020001000010008002000100100840450200010004186044020001001008808404';
```

---

## Risks & Mitigations

| Risk                                                         | Mitigation                                                                                                     |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| spine-phaser version mismatch                                | Inspect `skeleton.spine` field in mixer output first; match runtime version                                    |
| spine-phaser's `TextureAtlas` may not support `addTextureHash()` | spine-phaser uses spine-core which has this; if not, build atlas manually with page-per-texture approach        |
| Mixer data JSONs are ~5MB total                              | Lazy dynamic import + loading progress bar                                                                     |
| CDN image loading latency                                    | Preload all during BootScene with progress indicator                                                           |
| `this.add.spine()` may not accept raw SkeletonData           | May need to register data into spine-phaser's cache via `scene.spine` plugin methods                           |

---

## Deployment

- `vite build` -> `dist/` static folder
- Deploy to Vercel or Netlify (zero config for static sites)
- CDN caching headers for Axie image assets
- All game logic runs client-side, no backend needed
