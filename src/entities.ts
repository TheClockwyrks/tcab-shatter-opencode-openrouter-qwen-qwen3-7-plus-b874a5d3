import {
  W, H, STAR_X, STAR_Y, STAR_CORE_R,
  SHIP_R, SHIP_LEN, SHIP_WID, SAFE_X, SAFE_Y,
  BULLET_R, BULLET_MUZZLE, BULLET_LIFETIME, BULLET_MAX, FIRE_RATE,
  SAUCER_R, SAUCER_SPEED, SAUCER_BULLET_SPEED, SAUCER_BULLET_LIFETIME, SAUCER_FIRE_INTERVAL,
  ROCK_RADII, ROCK_SPEEDS,
  RockSize,
} from './constants';

export interface Ship {
  x: number; y: number;
  vx: number; vy: number;
  facing: number;
  alive: boolean;
  invuln: number;
  thrusting: boolean;
}

export interface Bullet {
  x: number; y: number;
  vx: number; vy: number;
  life: number;
  fromSaucer: boolean;
}

export interface Rock {
  x: number; y: number;
  vx: number; vy: number;
  size: RockSize;
  radius: number;
  angle: number;
  spin: number;
  vertices: [number, number][];
  health: number;
}

export interface Saucer {
  x: number; y: number;
  vx: number; vy: number;
  dir: number;
  fireTimer: number;
  lifeTimer: number;
  distTraveled: number;
  weaveTimer: number;
  weaveDir: number;
}

export interface Star {
  x: number; y: number;
}

export function createShip(): Ship {
  return { x: SAFE_X, y: SAFE_Y, vx: 0, vy: 0, facing: -Math.PI / 2, alive: true, invuln: 2.5, thrusting: false };
}

export function createBullet(x: number, y: number, vx: number, vy: number, fromSaucer = false): Bullet {
  return { x, y, vx, vy, life: fromSaucer ? SAUCER_BULLET_LIFETIME : BULLET_LIFETIME, fromSaucer };
}

function generateRockVertices(radius: number): [number, number][] {
  const n = 8 + Math.floor(Math.random() * 5);
  const verts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = radius * (0.75 + Math.random() * 0.35);
    verts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return verts;
}

export function createRock(x: number, y: number, vx: number, vy: number, size: RockSize): Rock {
  const radius = ROCK_RADII[size];
  return {
    x, y, vx, vy, size, radius,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 2,
    vertices: generateRockVertices(radius),
    health: 1,
  };
}

export function spawnRockAtEdge(size: RockSize, speedMult = 1): Rock {
  const edge = Math.floor(Math.random() * 4);
  let x: number, y: number, vx: number, vy: number;
  const [lo, hi] = ROCK_SPEEDS[size];
  const speed = (lo + Math.random() * (hi - lo)) * speedMult;
  const angle = Math.random() * Math.PI * 2;

  switch (edge) {
    case 0: x = -20; y = Math.random() * H; vx = Math.cos(angle) * speed; vy = Math.sin(angle) * speed; if (vx < 0) vx = -vx; break;
    case 1: x = W + 20; y = Math.random() * H; vx = Math.cos(angle) * speed; vy = Math.sin(angle) * speed; if (vx > 0) vx = -vx; break;
    case 2: x = Math.random() * W; y = -20; vx = Math.cos(angle) * speed; vy = Math.sin(angle) * speed; if (vy < 0) vy = -vy; break;
    default: x = Math.random() * W; y = H + 20; vx = Math.cos(angle) * speed; vy = Math.sin(angle) * speed; if (vy > 0) vy = -vy; break;
  }
  return createRock(x, y, vx, vy, size);
}

export function createSaucer(): Saucer {
  const fromLeft = Math.random() < 0.5;
  const y = 60 + Math.random() * (H - 120);
  const dir = fromLeft ? 1 : -1;
  return {
    x: fromLeft ? -SAUCER_R : W + SAUCER_R,
    y,
    vx: dir * SAUCER_SPEED,
    vy: 0,
    dir,
    fireTimer: SAUCER_FIRE_INTERVAL * 0.5,
    lifeTimer: 12,
    distTraveled: 0,
    weaveTimer: 1,
    weaveDir: Math.random() < 0.5 ? 1 : -1,
  };
}

export function createStar(): Star {
  return { x: STAR_X, y: STAR_Y };
}

export function fireShipBullet(ship: Ship, bullets: Bullet[]): Bullet | null {
  if (bullets.filter(b => !b.fromSaucer).length >= BULLET_MAX) return null;
  const fx = ship.x + Math.cos(ship.facing) * (SHIP_LEN / 2);
  const fy = ship.y + Math.sin(ship.facing) * (SHIP_LEN / 2);
  const vx = ship.vx + Math.cos(ship.facing) * BULLET_MUZZLE;
  const vy = ship.vy + Math.sin(ship.facing) * BULLET_MUZZLE;
  return createBullet(fx, fy, vx, vy, false);
}

export function fireSaucerBullet(saucer: Saucer, ship: Ship): Bullet {
  const dx = ship.x - saucer.x;
  const dy = ship.y - saucer.y;
  const dist = Math.sqrt(dx * dx + dy * dy) || 1;
  const aimAngle = Math.atan2(dy, dx) + (Math.random() - 0.5) * (20 * Math.PI / 180);
  const vx = Math.cos(aimAngle) * SAUCER_BULLET_SPEED + saucer.vx;
  const vy = Math.sin(aimAngle) * SAUCER_BULLET_SPEED + saucer.vy;
  return createBullet(saucer.x, saucer.y, vx, vy, true);
}
