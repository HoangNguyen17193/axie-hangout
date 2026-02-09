import Phaser from 'phaser';
import { ensureMixerInitialized } from '../axie/mixer-init';
import { GAME_WIDTH, GAME_HEIGHT } from '../config';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create() {
    const barW = 320;
    const barH = 30;
    const y = GAME_HEIGHT / 2;

    this.add.rectangle(GAME_WIDTH / 2, y, barW, barH, 0x222222);
    const bar = this.add
      .rectangle(GAME_WIDTH / 2 - barW / 2 + 2, y, 0, barH - 4, 0x6abf40)
      .setOrigin(0, 0.5);
    const text = this.add
      .text(GAME_WIDTH / 2, y - 40, 'Loading Axie Mixer Data...', {
        fontSize: '18px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    let progress = 0;
    const timer = this.time.addEvent({
      delay: 50,
      loop: true,
      callback: () => {
        progress = Math.min(progress + 0.02, 0.9);
        bar.width = (barW - 4) * progress;
      },
    });

    ensureMixerInitialized()
      .then(() => {
        timer.destroy();
        bar.width = barW - 4;
        text.setText('Ready!');
        this.time.delayedCall(300, () => {
          this.scene.start('HangoutScene');
        });
      })
      .catch((err) => {
        console.error('Failed to init mixer:', err);
        text.setText('Failed to load data :(');
        timer.destroy();
      });
  }
}
