import Phaser from 'phaser';
import type { Spine } from 'pixi-spine';
import { PixiOverlay } from '../axie/pixi-sync';
import { buildAxieSpine } from '../axie/axie-builder';
import { PlayerController } from '../player/player-controller';
import { generateMap, createCollisionBodies } from '../world/map-generator';
import {
  WORLD_WIDTH,
  WORLD_HEIGHT,
  SAMPLE_GENES,
} from '../config';

export class HangoutScene extends Phaser.Scene {
  private pixiOverlay!: PixiOverlay;
  private playerController!: PlayerController;
  private axieSpine!: Spine;
  private loadingText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'HangoutScene' });
  }

  create() {
    // Set world bounds
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Generate the map
    generateMap(this);
    const colliders = createCollisionBodies(this);

    // Loading indicator while Axie builds
    const { width: sw, height: sh } = this.scale;
    this.loadingText = this.add
      .text(sw / 2, sh / 2, 'Building Axie...', {
        fontSize: '20px',
        color: '#ffffff',
        backgroundColor: '#333333',
        padding: { x: 16, y: 8 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(100);

    // Setup PixiJS overlay
    const gameContainer = document.getElementById('game-container')!;
    this.pixiOverlay = new PixiOverlay(gameContainer);
    this.pixiOverlay.alignWithPhaser(this.game);

    // Keep PixiJS overlay in sync on resize
    this.scale.on('resize', () => {
      this.pixiOverlay.syncSize();
    });

    // Build Axie and start gameplay
    this.buildAndSpawnAxie(colliders);
  }

  private async buildAndSpawnAxie(
    colliders: Phaser.Physics.Arcade.StaticGroup,
  ) {
    try {
      const result = await buildAxieSpine(SAMPLE_GENES);
      this.axieSpine = result.spine;

      // Add spine to PixiJS overlay
      const container = this.pixiOverlay.getContainer();
      this.axieSpine.x = WORLD_WIDTH / 2;
      this.axieSpine.y = WORLD_HEIGHT / 2;
      container.addChild(this.axieSpine as any);

      // Create player controller
      this.playerController = new PlayerController(
        this,
        WORLD_WIDTH / 2,
        WORLD_HEIGHT / 2,
        this.axieSpine,
      );

      // Add collision between player and obstacles
      this.physics.add.collider(this.playerController.getBody(), colliders);

      // Camera follow
      this.cameras.main.startFollow(this.playerController.getBody(), true, 0.1, 0.1);
      this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

      // Remove loading text
      this.loadingText.destroy();

      // Add controls hint
      this.add
        .text(10, this.scale.height - 80, 'Arrow keys: Move\nSpace: Melee  |  E: Ranged\nEnter: Shout!', {
          fontSize: '14px',
          color: '#ffffff',
          backgroundColor: '#00000088',
          padding: { x: 8, y: 6 },
        })
        .setScrollFactor(0)
        .setDepth(100);
    } catch (err) {
      console.error('Failed to build Axie:', err);
      this.loadingText.setText('Failed to load Axie :(');
    }
  }

  update() {
    if (!this.playerController) return;

    this.playerController.update();

    // Sync Axie spine position with Phaser physics body
    this.axieSpine.x = this.playerController.worldX;
    this.axieSpine.y = this.playerController.worldY;

    // Sync PixiJS camera with Phaser camera
    this.pixiOverlay.syncCamera(this.cameras.main);
  }

  shutdown() {
    this.pixiOverlay?.destroy();
  }
}
