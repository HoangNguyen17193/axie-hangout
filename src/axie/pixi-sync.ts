import { Application, Container } from 'pixi.js';
import Phaser from 'phaser';

export class PixiOverlay {
  app: Application;
  private container: Container;
  private phaserGame: Phaser.Game | null = null;

  constructor(parentElement: HTMLElement) {
    const w = window.innerWidth;
    const h = window.innerHeight;

    this.app = new Application({
      width: w,
      height: h,
      backgroundAlpha: 0,
      antialias: true,
    });

    const canvas = this.app.view as HTMLCanvasElement;
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.pointerEvents = 'none';
    canvas.id = 'pixi-overlay';
    parentElement.appendChild(canvas);

    this.container = new Container();
    this.app.stage.addChild(this.container);
  }

  getContainer(): Container {
    return this.container;
  }

  alignWithPhaser(phaserGame: Phaser.Game) {
    this.phaserGame = phaserGame;
    this.syncSize();
  }

  syncSize() {
    if (!this.phaserGame) return;
    const phaserCanvas = this.phaserGame.canvas;
    const w = phaserCanvas.width;
    const h = phaserCanvas.height;
    this.app.renderer.resize(w, h);

    const pixiCanvas = this.app.view as HTMLCanvasElement;
    pixiCanvas.style.width = phaserCanvas.style.width || w + 'px';
    pixiCanvas.style.height = phaserCanvas.style.height || h + 'px';
    pixiCanvas.style.left = phaserCanvas.style.marginLeft || phaserCanvas.offsetLeft + 'px';
    pixiCanvas.style.top = phaserCanvas.style.marginTop || phaserCanvas.offsetTop + 'px';
  }

  syncCamera(camera: Phaser.Cameras.Scene2D.Camera) {
    this.container.x = -camera.scrollX;
    this.container.y = -camera.scrollY;
  }

  destroy() {
    this.app.destroy(true);
  }
}
