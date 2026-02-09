export const GAME_WIDTH = 800;
export const GAME_HEIGHT = 600;
export const WORLD_WIDTH = 2400;
export const WORLD_HEIGHT = 1800;
export const PLAYER_SPEED = 200;
export const AXIE_SCALE = 0.18;

export const AXIE_CDN_BASE = 'https://axiecdn.axieinfinity.com/mixer-stuffs/v6/';

export const SAMPLE_GENES =
  '0x1814020e10410000000020600100080080002060810004002000300003001400a000100000800400a000100000840400c0001001418a0c00c';

export const ANIMATIONS = {
  IDLE: 'action/idle/normal',
  RUN: 'draft/run-origin',
  ATTACK_RANGED: 'attack/ranged/cast-fly',
  ATTACK_MELEE: 'attack/melee/tail-smash',
  HIT: 'defense/hit-by-normal',
  VICTORY: 'activity/victory-pose-back-flip',
} as const;


