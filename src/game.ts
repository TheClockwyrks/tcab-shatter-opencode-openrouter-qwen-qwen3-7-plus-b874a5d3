import {
  W, H, STAR_X, STAR_Y, FIXED_DT,
  FIRE_RATE, ROCK_SCORES, ROCK_RADII, SAUCER_SCORE, SAUCER_FIRE_INTERVAL,
  RockSize,
} from './constants';
import type { Ship, Bullet, Rock, Saucer, Star } from './entities';
import {
  createShip, createBullet, createRock, spawnRockAtEdge, createSaucer, createStar,
  fireShipBullet, fireSaucerBullet,
} from './entities';
import {
  wrapX, wrapY, wrapDist,
  updateShip, updateBullet, updateRock, updateSaucer,
  checkBulletRock, checkBulletSaucer, checkBulletStar, checkRockStar,
  checkShipRock, checkShipSaucer, checkShipBullet,
} from './physics';
import {
  drawStar, drawShip, drawBullet, drawRock, drawSaucer, drawHUD,
  drawWaveBanner, drawTitleScreen, drawHowToPlay, drawPauseScreen, drawGameOver,
} from './render';
import { isDown, wasPressed, clearPressed } from './input';
import {
  sfxFire, sfxRockBreak, sfxThrust, sfxSaucer, sfxDeath,
  sfxSaucerShoot, sfxExtraLife, sfxWave, initAudio,
} from './audio';

type GameState = 'title' | 'howto' | 'playing' | 'paused' | 'gameover';

interface Game {
  state: GameState;
  ship: Ship;
  bullets: Bullet[];
  rocks: Rock[];
  saucer: Saucer | null;
  star: Star;
  score: number;
  lives: number;
  wave: number;
  waveTimer: number;
  waveBannerTimer: number;
  waveBannerWave: number;
  saucerTimer: number;
  lastFireTime: number;
  extraLifeThreshold: number;
  titleMenuIndex: number;
  pauseMenuIndex: number;
  gameOverMenuIndex: number;
  titleRocks: Rock[];
  time: number;
  lastThrustSfx: number;
}

function createGame(): Game {
  const titleRocks: Rock[] = [];
  for (let i = 0; i < 6; i++) {
    const r = spawnRockAtEdge('large', 0.5);
    r.x = Math.random() * W;
    r.y = Math.random() * H;
    titleRocks.push(r);
  }

  return {
    state: 'title',
    ship: createShip(),
    bullets: [],
    rocks: [],
    saucer: null,
    star: createStar(),
    score: 0,
    lives: 3,
    wave: 0,
    waveTimer: 0,
    waveBannerTimer: 0,
    waveBannerWave: 0,
    saucerTimer: 18,
    lastFireTime: -1,
    extraLifeThreshold: 10000,
    titleMenuIndex: 0,
    pauseMenuIndex: 0,
    gameOverMenuIndex: 0,
    titleRocks,
    time: 0,
    lastThrustSfx: 0,
  };
}

function spawnWave(g: Game): void {
  g.wave++;
  const count = 3 + g.wave;
  const speedMult = Math.min(1 + (g.wave - 1) * 0.04, 1.4);

  for (let i = 0; i < count; i++) {
    let x: number, y: number;
    let attempts = 0;
    do {
      x = Math.random() * W;
      y = Math.random() * H;
      attempts++;
    } while (attempts < 50 && (
      wrapDist(x, y, g.ship.x, g.ship.y).dist < 300 ||
      Math.sqrt((x - STAR_X) ** 2 + (y - STAR_Y) ** 2) < 200
    ));

    const [lo, hi] = [60, 110];
    const speed = (lo + Math.random() * (hi - lo)) * speedMult;
    const angle = Math.random() * Math.PI * 2;
    const rock = createRock(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, 'large');
    g.rocks.push(rock);
  }

  g.waveBannerWave = g.wave;
  g.waveBannerTimer = 1.5;
  sfxWave();
}

function splitRock(g: Game, rock: Rock, bulletVx: number, bulletVy: number): void {
  const score = ROCK_SCORES[rock.size as keyof typeof ROCK_SCORES];
  g.score += score;

  if (g.score >= g.extraLifeThreshold) {
    g.lives++;
    g.extraLifeThreshold += 10000;
    sfxExtraLife();
  }

  let newSize: RockSize | null = null;
  if (rock.size === 'large') newSize = 'medium';
  else if (rock.size === 'medium') newSize = 'small';

  if (newSize) {
    const bSpeed = Math.sqrt(bulletVx * bulletVx + bulletVy * bulletVy) || 1;
    const perpX = -bulletVy / bSpeed;
    const perpY = bulletVx / bSpeed;
    const kick = 90;

    for (let side = -1; side <= 1; side += 2) {
      const nr = createRock(rock.x, rock.y,
        rock.vx + perpX * kick * side,
        rock.vy + perpY * kick * side,
        newSize);
      g.rocks.push(nr);
    }
  }

  sfxRockBreak();
}

function destroyShip(g: Game): void {
  if (g.ship.invuln > 0) return;
  g.ship.alive = false;
  g.lives--;
  sfxDeath();

  if (g.lives <= 0) {
    g.state = 'gameover';
    g.gameOverMenuIndex = 0;
  } else {
    setTimeout(() => {
      if (g.state === 'playing') {
        g.ship = createShip();
      }
    }, 1000);
  }
}

function update(g: Game, dt: number): void {
  g.time += dt;

  if (g.state === 'title') {
    for (const r of g.titleRocks) {
      updateRock(r, dt);
    }
    if (wasPressed('up') || wasPressed('down') || wasPressed('w') || wasPressed('s')) {
      g.titleMenuIndex = g.titleMenuIndex === 0 ? 1 : 0;
    }
    if (wasPressed('enter') || wasPressed('space')) {
      initAudio();
      if (g.titleMenuIndex === 0) {
        g.state = 'playing';
        g.ship = createShip();
        g.bullets = [];
        g.rocks = [];
        g.saucer = null;
        g.score = 0;
        g.lives = 3;
        g.wave = 0;
        g.saucerTimer = 18;
        g.extraLifeThreshold = 10000;
        spawnWave(g);
      } else {
        g.state = 'howto';
      }
    }
    return;
  }

  if (g.state === 'howto') {
    if (wasPressed('escape') || wasPressed('enter') || wasPressed('space')) {
      g.state = 'title';
    }
    return;
  }

  if (g.state === 'paused') {
    if (wasPressed('up') || wasPressed('down') || wasPressed('w') || wasPressed('s')) {
      g.pauseMenuIndex = (g.pauseMenuIndex + (wasPressed('down') || wasPressed('s') ? 1 : 2)) % 3;
    }
    if (wasPressed('enter') || wasPressed('space')) {
      if (g.pauseMenuIndex === 0) {
        g.state = 'playing';
      } else if (g.pauseMenuIndex === 1) {
        const ng = createGame();
        ng.state = 'playing';
        ng.ship = createShip();
        ng.score = 0;
        ng.lives = 3;
        ng.wave = 0;
        ng.saucerTimer = 18;
        ng.extraLifeThreshold = 10000;
        Object.assign(g, ng);
        spawnWave(g);
      } else {
        const ng = createGame();
        Object.assign(g, ng);
      }
    }
    if (wasPressed('escape')) {
      g.state = 'playing';
    }
    return;
  }

  if (g.state === 'gameover') {
    if (wasPressed('up') || wasPressed('down') || wasPressed('w') || wasPressed('s')) {
      g.gameOverMenuIndex = g.gameOverMenuIndex === 0 ? 1 : 0;
    }
    if (wasPressed('enter') || wasPressed('space')) {
      if (g.gameOverMenuIndex === 0) {
        g.ship = createShip();
        g.bullets = [];
        g.rocks = [];
        g.saucer = null;
        g.score = 0;
        g.lives = 3;
        g.wave = 0;
        g.saucerTimer = 18;
        g.extraLifeThreshold = 10000;
        g.state = 'playing';
        spawnWave(g);
      } else {
        const ng = createGame();
        Object.assign(g, ng);
      }
    }
    if (wasPressed('escape')) {
      const ng = createGame();
      Object.assign(g, ng);
    }
    return;
  }

  // Playing state
  if (wasPressed('escape') || wasPressed('p')) {
    g.state = 'paused';
    g.pauseMenuIndex = 0;
    return;
  }

  if (g.waveBannerTimer > 0) {
    g.waveBannerTimer -= dt;
  }

  if (!g.ship.alive) {
    if (g.lives > 0 && g.ship.invuln <= -0.5) {
      g.ship = createShip();
    }
  }

  if (g.ship.alive) {
    const turnLeft = isDown('left') || isDown('a');
    const turnRight = isDown('right') || isDown('d');
    const thrust = isDown('up') || isDown('w');
    updateShip(g.ship, dt, turnLeft, turnRight, thrust);

    if (thrust && g.time - g.lastThrustSfx > 0.15) {
      sfxThrust();
      g.lastThrustSfx = g.time;
    }

    if ((wasPressed('space')) && g.time - g.lastFireTime >= FIRE_RATE) {
      const b = fireShipBullet(g.ship, g.bullets);
      if (b) {
        g.bullets.push(b);
        g.lastFireTime = g.time;
        sfxFire();
      }
    }
  }

  for (let i = g.bullets.length - 1; i >= 0; i--) {
    updateBullet(g.bullets[i], dt);
    if (g.bullets[i].life <= 0) {
      g.bullets.splice(i, 1);
    }
  }

  for (const r of g.rocks) {
    updateRock(r, dt);
  }

  if (g.saucer) {
    updateSaucer(g.saucer, dt);
    if (g.saucer.lifeTimer <= 0 || g.saucer.distTraveled > W * 1.5) {
      g.saucer = null;
    } else if (g.saucer.fireTimer <= 0 && g.ship.alive) {
      g.bullets.push(fireSaucerBullet(g.saucer, g.ship));
      g.saucer.fireTimer = SAUCER_FIRE_INTERVAL;
      sfxSaucerShoot();
    }
  }

  if (!g.saucer && g.ship.alive) {
    g.saucerTimer -= dt;
    if (g.saucerTimer <= 0) {
      g.saucer = createSaucer();
      g.saucerTimer = 25 + Math.random() * 10;
      sfxSaucer();
    }
  }

  // Collisions: bullets vs rocks
  for (let bi = g.bullets.length - 1; bi >= 0; bi--) {
    const b = g.bullets[bi];
    if (!b) continue;

    if (b.fromSaucer) {
      if (g.ship.alive && checkShipBullet(g.ship, b)) {
        destroyShip(g);
        g.bullets.splice(bi, 1);
        continue;
      }
      if (checkBulletStar(b)) {
        g.bullets.splice(bi, 1);
        continue;
      }
      continue;
    }

    let hit = false;
    for (let ri = g.rocks.length - 1; ri >= 0; ri--) {
      const r = g.rocks[ri];
      if (checkBulletRock(b, r)) {
        splitRock(g, r, b.vx, b.vy);
        g.rocks.splice(ri, 1);
        hit = true;
        break;
      }
    }
    if (hit) { g.bullets.splice(bi, 1); continue; }

    if (g.saucer && checkBulletSaucer(b, g.saucer)) {
      g.score += SAUCER_SCORE;
      if (g.score >= g.extraLifeThreshold) {
        g.lives++;
        g.extraLifeThreshold += 10000;
        sfxExtraLife();
      }
      g.saucer = null;
      g.bullets.splice(bi, 1);
      sfxRockBreak();
      continue;
    }

    if (checkBulletStar(b)) {
      g.bullets.splice(bi, 1);
      continue;
    }
  }

  // Rocks vs star
  for (let ri = g.rocks.length - 1; ri >= 0; ri--) {
    const r = g.rocks[ri];
    if (checkRockStar(r)) {
      const speedMult = Math.min(1 + (g.wave - 1) * 0.04, 1.4);
      const recycled = spawnRockAtEdge(r.size, speedMult);
      g.rocks[ri] = recycled;
    }
  }

  // Ship collisions
  if (g.ship.alive && g.ship.invuln <= 0) {
    for (const r of g.rocks) {
      if (checkShipRock(g.ship, r)) { destroyShip(g); break; }
    }
    if (g.ship.alive && g.saucer && checkShipSaucer(g.ship, g.saucer)) {
      destroyShip(g);
    }
  }

  // Wave clear
  if (g.rocks.length === 0 && g.waveBannerTimer <= 0) {
    spawnWave(g);
  }
}

function render(ctx: CanvasRenderingContext2D, g: Game): void {
  ctx.fillStyle = '#060910';
  ctx.fillRect(0, 0, W, H);

  if (g.state === 'title') {
    for (const r of g.titleRocks) {
      ctx.save();
      ctx.globalAlpha = 0.3;
      drawRock(ctx, r);
      ctx.restore();
    }
    drawTitleScreen(ctx, g.titleMenuIndex, g.time);
    return;
  }

  if (g.state === 'howto') {
    drawHowToPlay(ctx);
    return;
  }

  drawStar(ctx, g.star);
  for (const r of g.rocks) drawRock(ctx, r);
  for (const b of g.bullets) drawBullet(ctx, b);
  if (g.saucer) drawSaucer(ctx, g.saucer);
  if (g.ship.alive || g.lives > 0) drawShip(ctx, g.ship);
  drawHUD(ctx, g.score, g.lives);

  if (g.waveBannerTimer > 0) {
    const alpha = g.waveBannerTimer > 1.0 ? (1.5 - g.waveBannerTimer) * 2 :
                  g.waveBannerTimer < 0.5 ? g.waveBannerTimer * 2 : 1;
    drawWaveBanner(ctx, g.waveBannerWave, alpha);
  }

  if (g.state === 'paused') {
    drawPauseScreen(ctx, g.pauseMenuIndex);
  }

  if (g.state === 'gameover') {
    drawGameOver(ctx, g.score, g.wave, g.gameOverMenuIndex);
  }
}

export function run(canvas: HTMLCanvasElement): void {
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const g = createGame();
  (window as any).__gameInstance = g;

  let lastTime = 0;
  let accumulator = 0;

  function loop(timestamp: number): void {
    const frameTime = Math.min((timestamp - lastTime) / 1000, 0.1);
    lastTime = timestamp;
    accumulator += frameTime;

    while (accumulator >= FIXED_DT) {
      update(g, FIXED_DT);
      accumulator -= FIXED_DT;
    }

    render(ctx, g);
    clearPressed();
    requestAnimationFrame(loop);
  }

  requestAnimationFrame((t) => { lastTime = t; loop(t); });
}

export function getGame(): Game | null {
  // This will be set by run()
  return (window as any).__gameInstance || null;
}
