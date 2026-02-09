0) Big picture architecture

Runtime flow

Game boots → load base game assets + init Axie Mixer data

Player selects/receives an Axie (genes + optional accessories meta)

Call getAxieSpineFromGenes() → get a skeletonDataAsset (plus combo, variant)

Convert that output into something the Spine Phaser runtime can consume

Spawn a Spine object in a Phaser Scene and play animations

Key dependencies

Phaser 3 (your game framework)

Official Spine runtime for Phaser: @esotericsoftware/spine-phaser-v3 or -v4 (you pick based on Spine export version)

Axie 2D generator toolkit (the JS one is @axieinfinity/mixer)

1) Decide Spine runtime version (super important)

Spine runtimes must match the major.minor of the Spine Editor version used to export the skeletons. The Spine Phaser docs call this out explicitly.

Do this early:

After you build one Axie with the mixer, inspect the generated skeleton JSON (usually it contains something like skeleton.spine: "x.y.z").

Choose runtime:

If it says 4.2.* → use @esotericsoftware/spine-phaser-v4@~4.2.0

If it says 4.1.* → use spine-phaser-v3 equivalent (per Spine docs’ mapping)

If it says 3.8.* → you may need an older runtime path; don’t guess—verify by checking the version field first.

2) Project setup (recommended stack)

Repo

pnpm or npm

Vite (fast dev server)

TypeScript (nice types when dealing with mixer outputs)

Install

phaser

@axieinfinity/mixer

@esotericsoftware/spine-phaser-v4 or -v3 (after you confirm the Spine version)

3) Initialize Axie Mixer data once (boot scene)

@axieinfinity/mixer requires importing data JSONs and calling initAxieMixer(...) before using the utility functions.

BootScene responsibilities

Load any game assets (UI, bg, etc.)

Import (or lazy-load) mixer data:

axie-2d-v3-stuff-genes.json

axie-2d-v3-stuff-samples.json

axie-2d-v3-stuff-variant.json

axie-2d-v3-stuff-animations.json

Call initAxieMixer(GenesData, SamplesData, VariantsData, AnimationsData)

Tip: Those JSONs are not tiny—keep them out of your initial bundle if you care about first paint. Consider dynamic import in BootScene.

4) Build Axie from genes (and accessories)

Use:

getAxieSpineFromGenes(axieGenes512, meta, skipAnimation)
where meta supports keys like accessory-id, accessory-air, accessory-cheek, etc.

AxieFactory module

Input: { genesHex, axieId?, accessories?, skipAnimation? }

Output: { skeletonDataAsset, combo, variant }

Caching strategy

Cache key = hash(genesHex + sorted(meta) + skipAnimation)

Store built result in memory (and optionally localStorage/IndexedDB if you want persistence)

5) Convert mixer output → spine-phaser assets

This is the “glue” layer you’ll implement.

What spine-phaser expects

Spine Phaser runtime works with:

skeleton data (.json or .skel)

atlas (.atlas)

atlas pages (.png)

What the mixer gives you

The mixer returns skeletonDataAsset inside AxieBuilderResult.
(Exact structure isn’t fully documented publicly, so treat it as “contains skeleton + atlas + texture references” and inspect it in code once.)

Glue approach (recommended)

Create an adapter that:

Extracts:

skeletonJson (object/string)

atlasText

textureUrls (or resolves them using Axie CDN base URL mentioned in the mixer README)

Preloads textures via Phaser Loader (this.load.image(...))

Builds a Spine TextureAtlas and SkeletonData using spine-phaser runtime APIs

Stores SkeletonData in a cache map so multiple Axies can reuse it

Milestone: render one Axie idle animation on screen.

6) Phaser scene integration

Follow Spine Phaser runtime setup:

Add Spine plugin into Phaser game config (scene plugin mapping).

GameplayScene responsibilities

Get player’s Axie genes (from your backend or a mock JSON list)

Call AxieFactory.build(...)

Ensure textures are loaded

Spawn spine object at (x,y)

Set skin / animations:

idle loop

attack once

hit once

run loop
(Exact animation names depend on the skeleton; you’ll inspect available animation list after you load skeleton data.)

7) Mini-game plan (example: “Axie Dodge & Bonk”)

Keep it small and shippable:

Core loop

Player controls Axie left/right

Obstacles fall

Collect stars for score

On hit: play “hit” animation + brief invincibility

On win condition: play “victory” animation + share result screenshot

Systems

Input: keyboard + touch

Physics: Arcade Physics is enough

Spawning: timed events

State machine: IDLE → PLAYING → HIT → GAMEOVER

UI: score, hp hearts, pause

Deliverables by week (fast path)

Day 1–2: Phaser scaffold + Spine plugin wired

Day 3–4: Mixer init + render 1 Axie from sample genes

Day 5–6: Implement 1 game loop + 2 animations

Day 7: polish, mobile controls, basic performance pass

8) Performance + stability checklist

WebGL mode: Spine features are best supported in Phaser WebGL renderer; Canvas has limitations (meshes/blend/tint black).

Asset dedupe: reuse loaded textures across Axies when possible

Pool Spine objects if you spawn/despawn frequently

Lazy build: don’t generate all Axies upfront—build on demand

9) Deployment & content safety

Host on Vercel/Netlify (static build)

Add simple CDN caching headers for images (Axie CDN assets)

If you plan to use real NFT Axies: keep wallet/network integrations separate from the Phaser game loop (clean boundary).
