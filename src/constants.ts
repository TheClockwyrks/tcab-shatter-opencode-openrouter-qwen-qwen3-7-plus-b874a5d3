export const W = 1280;
export const H = 720;
export const STAR_X = 640;
export const STAR_Y = 360;
export const STAR_CORE_R = 30;
export const STAR_HALO_R = 120;
export const MU = 4_500_000;
export const GRAVITY_SOFTEN = 90;

export const SHIP_R = 14;
export const SHIP_LEN = 34;
export const SHIP_WID = 26;
export const SHIP_ROT_SPEED = 300;
export const SHIP_THRUST = 480;
export const SHIP_DRAG_HALF = 3.0;
export const SHIP_MAX_SPEED = 680;
export const SAFE_X = 640;
export const SAFE_Y = 560;

export const BULLET_R = 3;
export const BULLET_MUZZLE = 520;
export const BULLET_LIFETIME = 1.5;
export const BULLET_MAX = 4;
export const FIRE_RATE = 0.18;

export const SAUCER_R = 18;
export const SAUCER_SPEED = 140;
export const SAUCER_BULLET_SPEED = 300;
export const SAUCER_BULLET_LIFETIME = 1.4;
export const SAUCER_FIRE_INTERVAL = 1.6;
export const SAUCER_SCORE = 200;

export const ROCK_SCORES = { large: 20, medium: 50, small: 100 } as const;
export const ROCK_RADII = { large: 46, medium: 26, small: 14 } as const;
export const ROCK_SPEEDS: Record<string, [number, number]> = {
  large: [60, 110],
  medium: [90, 150],
  small: [130, 210],
};

export const COLORS = {
  bg: '#060910',
  ship: '#6cf0ff',
  thrust: '#ffd166',
  bullet: '#f2f5f7',
  rock: '#9aa7bd',
  starCore: '#ffd27a',
  starHalo: '#ff7b3d',
  saucer: '#ff5c8a',
  textPrimary: '#e6edf3',
  textSecondary: '#8a94a6',
  textFaint: '#4a5567',
};

export type RockSize = 'large' | 'medium' | 'small';

export const FIXED_DT = 1 / 120;
