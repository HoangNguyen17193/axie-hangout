import Phaser from 'phaser';
import type { Spine } from 'pixi-spine';
import { PLAYER_SPEED, AXIE_SCALE } from '../config';
import { AnimationStateMachine, PlayerState } from './animation-state';
import { playRandomShout } from '../audio/shout-sounds';

export class PlayerController {
  private scene: Phaser.Scene;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private attackKey!: Phaser.Input.Keyboard.Key;
  private rangedKey!: Phaser.Input.Keyboard.Key;
  private shoutKey!: Phaser.Input.Keyboard.Key;
  private body: Phaser.Physics.Arcade.Sprite;
  private axieSpine: Spine;
  private animFSM: AnimationStateMachine;
  private facingRight = false;

  worldX = 0;
  worldY = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    axieSpine: Spine,
  ) {
    this.scene = scene;
    this.axieSpine = axieSpine;
    this.animFSM = new AnimationStateMachine(axieSpine);

    // Invisible physics body
    this.body = scene.physics.add.sprite(x, y, '__DEFAULT').setVisible(false);
    this.body.setCollideWorldBounds(true);
    this.body.setSize(40, 40);
    this.body.setOffset(-20, -20);

    this.worldX = x;
    this.worldY = y;

    if (scene.input.keyboard) {
      this.cursors = scene.input.keyboard.createCursorKeys();
      this.attackKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.rangedKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
      this.shoutKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    }
  }

  getBody(): Phaser.Physics.Arcade.Sprite {
    return this.body;
  }

  update() {
    const speed = PLAYER_SPEED;
    let vx = 0;
    let vy = 0;

    if (this.cursors.left.isDown) vx -= speed;
    if (this.cursors.right.isDown) vx += speed;
    if (this.cursors.up.isDown) vy -= speed;
    if (this.cursors.down.isDown) vy += speed;

    // Normalize diagonal movement
    if (vx !== 0 && vy !== 0) {
      const factor = Math.SQRT1_2;
      vx *= factor;
      vy *= factor;
    }

    this.body.setVelocity(vx, vy);
    this.worldX = this.body.x;
    this.worldY = this.body.y;

    // Shout a funny sound
    if (Phaser.Input.Keyboard.JustDown(this.shoutKey)) {
      playRandomShout();
    }

    // Handle attacks
    if (Phaser.Input.Keyboard.JustDown(this.attackKey)) {
      this.animFSM.playAttack('melee');
      return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.rangedKey)) {
      this.animFSM.playAttack('ranged');
      return;
    }

    // Handle movement animations
    if (this.animFSM.state === PlayerState.ATTACK) return;

    const isMoving = vx !== 0 || vy !== 0;
    if (isMoving) {
      this.animFSM.playRun();
      // Flip direction
      if (vx > 0 && !this.facingRight) {
        this.facingRight = true;
        this.axieSpine.scale.x = -AXIE_SCALE;
      } else if (vx < 0 && this.facingRight) {
        this.facingRight = false;
        this.axieSpine.scale.x = AXIE_SCALE;
      }
    } else {
      this.animFSM.playIdle();
    }
  }
}
