import Phaser from 'phaser';
import { WORLD_WIDTH, WORLD_HEIGHT } from '../config';

const TILE_SIZE = 48;
const COLS = Math.ceil(WORLD_WIDTH / TILE_SIZE);
const ROWS = Math.ceil(WORLD_HEIGHT / TILE_SIZE);

const COLORS = {
  GRASS_1: 0x7ec850,
  GRASS_2: 0x6abf40,
  PATH: 0xd4b896,
  WATER: 0x4fa4e0,
  TREE_TRUNK: 0x8b5e3c,
  TREE_CANOPY: 0x3d8b37,
  ROCK: 0x888888,
  FLOWER_RED: 0xe74c3c,
  FLOWER_YELLOW: 0xf1c40f,
};

export function generateMap(scene: Phaser.Scene): Phaser.GameObjects.Group {
  const group = scene.add.group();
  const rng = new Phaser.Math.RandomDataGenerator(['axie-hangout']);

  // Draw grass base
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const x = col * TILE_SIZE + TILE_SIZE / 2;
      const y = row * TILE_SIZE + TILE_SIZE / 2;
      const color = (row + col) % 3 === 0 ? COLORS.GRASS_2 : COLORS.GRASS_1;
      const tile = scene.add.rectangle(x, y, TILE_SIZE, TILE_SIZE, color);
      group.add(tile);
    }
  }

  // Draw winding paths
  drawPath(scene, group, WORLD_WIDTH / 2, 0, WORLD_WIDTH / 2, WORLD_HEIGHT);
  drawPath(scene, group, 0, WORLD_HEIGHT / 2, WORLD_WIDTH, WORLD_HEIGHT / 2);

  // Scatter decorations
  for (let i = 0; i < 40; i++) {
    const x = rng.between(100, WORLD_WIDTH - 100);
    const y = rng.between(100, WORLD_HEIGHT - 100);
    if (isOnPath(x, y)) continue;
    addTree(scene, group, x, y);
  }

  for (let i = 0; i < 20; i++) {
    const x = rng.between(80, WORLD_WIDTH - 80);
    const y = rng.between(80, WORLD_HEIGHT - 80);
    if (isOnPath(x, y)) continue;
    addRock(scene, group, x, y);
  }

  for (let i = 0; i < 60; i++) {
    const x = rng.between(40, WORLD_WIDTH - 40);
    const y = rng.between(40, WORLD_HEIGHT - 40);
    const color = rng.pick([COLORS.FLOWER_RED, COLORS.FLOWER_YELLOW]);
    const flower = scene.add.circle(x, y, 4, color).setDepth(0);
    group.add(flower);
  }

  // Water pond
  const pondX = WORLD_WIDTH * 0.75;
  const pondY = WORLD_HEIGHT * 0.25;
  const pond = scene.add.ellipse(pondX, pondY, 200, 140, COLORS.WATER, 0.8).setDepth(0);
  group.add(pond);

  return group;
}

function isOnPath(x: number, y: number): boolean {
  const cx = WORLD_WIDTH / 2;
  const cy = WORLD_HEIGHT / 2;
  const pathWidth = 60;
  return Math.abs(x - cx) < pathWidth || Math.abs(y - cy) < pathWidth;
}

function drawPath(
  scene: Phaser.Scene,
  group: Phaser.GameObjects.Group,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
) {
  const pathWidth = 56;
  const steps = 80;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Phaser.Math.Linear(x1, x2, t);
    const y = Phaser.Math.Linear(y1, y2, t);
    const wobble = Math.sin(t * Math.PI * 4) * 15;
    const px = x1 === x2 ? x + wobble : x;
    const py = y1 === y2 ? y + wobble : y;
    const tile = scene.add.rectangle(px, py, pathWidth, pathWidth, COLORS.PATH).setDepth(0);
    group.add(tile);
  }
}

function addTree(
  scene: Phaser.Scene,
  group: Phaser.GameObjects.Group,
  x: number,
  y: number,
) {
  const trunk = scene.add.rectangle(x, y + 10, 12, 24, COLORS.TREE_TRUNK).setDepth(1);
  const canopy = scene.add.circle(x, y - 10, 20, COLORS.TREE_CANOPY).setDepth(2);
  group.add(trunk);
  group.add(canopy);
}

function addRock(
  scene: Phaser.Scene,
  group: Phaser.GameObjects.Group,
  x: number,
  y: number,
) {
  const rock = scene.add.ellipse(x, y, 30, 22, COLORS.ROCK).setDepth(1);
  group.add(rock);
}

export function createCollisionBodies(
  scene: Phaser.Scene,
): Phaser.Physics.Arcade.StaticGroup {
  const colliders = scene.physics.add.staticGroup();
  const rng = new Phaser.Math.RandomDataGenerator(['axie-hangout']);

  // Trees
  for (let i = 0; i < 40; i++) {
    const x = rng.between(100, WORLD_WIDTH - 100);
    const y = rng.between(100, WORLD_HEIGHT - 100);
    if (isOnPath(x, y)) continue;
    const body = scene.add.zone(x, y + 10, 20, 20);
    scene.physics.add.existing(body, true);
    colliders.add(body);
  }

  // Rocks
  for (let i = 0; i < 20; i++) {
    const x = rng.between(80, WORLD_WIDTH - 80);
    const y = rng.between(80, WORLD_HEIGHT - 80);
    if (isOnPath(x, y)) continue;
    const body = scene.add.zone(x, y, 28, 18);
    scene.physics.add.existing(body, true);
    colliders.add(body);
  }

  // Pond
  const pondX = WORLD_WIDTH * 0.75;
  const pondY = WORLD_HEIGHT * 0.25;
  const pondBody = scene.add.zone(pondX, pondY, 180, 120);
  scene.physics.add.existing(pondBody, true);
  colliders.add(pondBody);

  return colliders;
}
