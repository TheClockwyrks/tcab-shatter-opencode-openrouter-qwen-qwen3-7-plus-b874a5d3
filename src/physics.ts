import {
  W, H, STAR_X, STAR_Y, STAR_CORE_R, GRAVITY_SOFTEN, MU,
  SHIP_R, SHIP_ROT_SPEED, SHIP_THRUST, SHIP_DRAG_HALF, SHIP_MAX_SPEED,
  BULLET_R, FIRE_RATE,
  SAUCER_R, SAUCER_SPEED,
  ROCK_RADII,
} from './constants';
import type { Ship, Bullet, Rock, Saucer } from './entities';

export function wrapX(x: number): number {
  return ((x % W) + W) % W;
}

export function wrapY(y: number): number {
  return ((y % H) + H) % H;
}

export function wrapDist(ax: number, ay: number, bx: number, by: number): { dx: number; dy: number; dist: number } {
  let dx = bx - ax;
  let dy = by - ay;
  if (dx > W / 2) dx -= W;
  if (dx < -W / 2) dx += W;
  if (dy > H / 2) dy -= H;
  if (dy < -H / 2) dy += H;
  return { dx, dy, dist: Math.sqrt(dx * dx + dy * dy) };
}

export function applyGravity(body: { x: number; y: number; vx: number; vy: number }, dt: number): void {
  const dx = STAR_X - body.x;
  const dy = STAR_Y - body.y;
  const d = Math.sqrt(dx * dx + dy * dy);
  const dEff = Math.max(d, GRAVITY_SOFTEN);
  const aMag = MU / (dEff * dEff);
  if (d > 0) {
    body.vx += (dx / d) * aMag * dt;
    body.vy += (dy / d) * aMag * dt;
  }
}

export function updateShip(ship: Ship, dt: number, turnLeft: boolean, turnRight: boolean, thrust: boolean): void {
  if (!ship.alive) return;

  if (turnLeft) ship.facing -= (SHIP_ROT_SPEED * Math.PI / 180) * dt;
  if (turnRight) ship.facing += (SHIP_ROT_SPEED * Math.PI / 180) * dt;

  ship.thrusting = thrust;
  if (thrust) {
    ship.vx += Math.cos(ship.facing) * SHIP_THRUST * dt;
    ship.vy += Math.sin(ship.facing) * SHIP_THRUST * dt;
  }

  const dragFactor = Math.pow(0.5, dt / SHIP_DRAG_HALF);
  ship.vx *= dragFactor;
  ship.vy *= dragFactor;

  const speed = Math.sqrt(ship.vx * ship.vx + ship.vy * ship.vy);
  if (speed > SHIP_MAX_SPEED) {
    ship.vx = (ship.vx / speed) * SHIP_MAX_SPEED;
    ship.vy = (ship.vy / speed) * SHIP_MAX_SPEED;
  }

  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.x = wrapX(ship.x);
  ship.y = wrapY(ship.y);

  if (ship.invuln > 0) ship.invuln -= dt;

  const dx = ship.x - STAR_X;
  const dy = ship.y - STAR_Y;
  const d = Math.sqrt(dx * dx + dy * dy);
  const minD = STAR_CORE_R + SHIP_R;
  if (d < minD && d > 0) {
    ship.x = STAR_X + (dx / d) * minD;
    ship.y = STAR_Y + (dy / d) * minD;
    const dot = ship.vx * (dx / d) + ship.vy * (dy / d);
    if (dot < 0) {
      ship.vx -= dot * (dx / d);
      ship.vy -= dot * (dy / d);
    }
  }
}

export function updateBullet(b: Bullet, dt: number): void {
  applyGravity(b, dt);
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  b.x = wrapX(b.x);
  b.y = wrapY(b.y);
  b.life -= dt;
}

export function updateRock(r: Rock, dt: number): void {
  applyGravity(r, dt);
  r.x += r.vx * dt;
  r.y += r.vy * dt;
  r.x = wrapX(r.x);
  r.y = wrapY(r.y);
  r.angle += r.spin * dt;
}

export function updateSaucer(s: Saucer, dt: number): void {
  s.weaveTimer -= dt;
  if (s.weaveTimer <= 0) {
    s.weaveDir *= -1;
    s.weaveTimer = 0.8 + Math.random() * 0.6;
  }
  s.vy = s.weaveDir * SAUCER_SPEED * 0.5;

  const dx = STAR_X - s.x;
  const dy = STAR_Y - s.y;
  const d = Math.sqrt(dx * dx + dy * dy);
  const avoidDist = STAR_CORE_R + SAUCER_R + 40;
  if (d < avoidDist && d > 0) {
    const push = (avoidDist - d) / avoidDist;
    s.vy += (dy / d) * push * 300 * dt;
  }

  s.x += s.vx * dt;
  s.y += s.vy * dt;
  s.x = wrapX(s.x);
  s.y = wrapY(s.y);
  s.distTraveled += Math.abs(s.vx) * dt;
  s.lifeTimer -= dt;
  s.fireTimer -= dt;
}

export function checkBulletRock(b: Bullet, r: Rock): boolean {
  const { dist } = wrapDist(b.x, b.y, r.x, r.y);
  return dist < BULLET_R + r.radius;
}

export function checkBulletSaucer(b: Bullet, s: Saucer): boolean {
  const { dist } = wrapDist(b.x, b.y, s.x, s.y);
  return dist < BULLET_R + SAUCER_R;
}

export function checkBulletStar(b: Bullet): boolean {
  const dx = b.x - STAR_X;
  const dy = b.y - STAR_Y;
  return Math.sqrt(dx * dx + dy * dy) < BULLET_R + STAR_CORE_R;
}

export function checkRockStar(r: Rock): boolean {
  const dx = r.x - STAR_X;
  const dy = r.y - STAR_Y;
  return Math.sqrt(dx * dx + dy * dy) < r.radius + STAR_CORE_R;
}

export function checkShipRock(ship: Ship, r: Rock): boolean {
  const { dist } = wrapDist(ship.x, ship.y, r.x, r.y);
  return dist < SHIP_R + r.radius;
}

export function checkShipSaucer(ship: Ship, s: Saucer): boolean {
  const { dist } = wrapDist(ship.x, ship.y, s.x, s.y);
  return dist < SHIP_R + SAUCER_R;
}

export function checkShipBullet(ship: Ship, b: Bullet): boolean {
  if (!b.fromSaucer) return false;
  const { dist } = wrapDist(ship.x, ship.y, b.x, b.y);
  return dist < SHIP_R + BULLET_R;
}
