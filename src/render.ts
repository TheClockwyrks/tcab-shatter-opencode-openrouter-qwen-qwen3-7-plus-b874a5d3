import {
  W, H, STAR_X, STAR_Y, STAR_CORE_R, STAR_HALO_R,
  SHIP_R, SHIP_LEN, SHIP_WID,
  BULLET_R, SAUCER_R,
  COLORS,
} from './constants';
import type { Ship, Bullet, Rock, Saucer, Star } from './entities';

export function drawStar(ctx: CanvasRenderingContext2D, _star: Star) {
  const halo = ctx.createRadialGradient(STAR_X, STAR_Y, STAR_CORE_R, STAR_X, STAR_Y, STAR_HALO_R);
  halo.addColorStop(0, COLORS.starHalo + 'cc');
  halo.addColorStop(0.4, COLORS.starHalo + '44');
  halo.addColorStop(1, COLORS.starHalo + '00');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(STAR_X, STAR_Y, STAR_HALO_R, 0, Math.PI * 2);
  ctx.fill();

  const core = ctx.createRadialGradient(STAR_X, STAR_Y, 0, STAR_X, STAR_Y, STAR_CORE_R);
  core.addColorStop(0, '#fff8e0');
  core.addColorStop(0.5, COLORS.starCore);
  core.addColorStop(1, COLORS.starCore + 'aa');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(STAR_X, STAR_Y, STAR_CORE_R, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowColor = COLORS.starHalo;
  ctx.shadowBlur = 30;
  ctx.fillStyle = COLORS.starCore;
  ctx.beginPath();
  ctx.arc(STAR_X, STAR_Y, STAR_CORE_R * 0.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}

export function drawShip(ctx: CanvasRenderingContext2D, ship: Ship) {
  if (!ship.alive) return;
  if (ship.invuln > 0 && Math.floor(ship.invuln * 10) % 2 === 0) return;

  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.facing);

  ctx.shadowColor = COLORS.ship;
  ctx.shadowBlur = 12;
  ctx.strokeStyle = COLORS.ship;
  ctx.lineWidth = 2;
  ctx.fillStyle = COLORS.bg;

  ctx.beginPath();
  ctx.moveTo(SHIP_LEN / 2, 0);
  ctx.lineTo(-SHIP_LEN / 2, -SHIP_WID / 2);
  ctx.lineTo(-SHIP_LEN / 2 + 6, 0);
  ctx.lineTo(-SHIP_LEN / 2, SHIP_WID / 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (ship.thrusting) {
    const flicker = 0.6 + Math.random() * 0.4;
    ctx.shadowColor = COLORS.thrust;
    ctx.shadowBlur = 15;
    ctx.fillStyle = COLORS.thrust;
    ctx.globalAlpha = flicker;
    ctx.beginPath();
    ctx.moveTo(-SHIP_LEN / 2 + 2, -SHIP_WID / 4);
    ctx.lineTo(-SHIP_LEN / 2 - 8 - Math.random() * 10, 0);
    ctx.lineTo(-SHIP_LEN / 2 + 2, SHIP_WID / 4);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  ctx.shadowBlur = 0;
  ctx.restore();
}

export function drawBullet(ctx: CanvasRenderingContext2D, b: Bullet) {
  ctx.shadowColor = COLORS.bullet;
  ctx.shadowBlur = 8;
  ctx.fillStyle = COLORS.bullet;
  ctx.beginPath();
  ctx.arc(b.x, b.y, BULLET_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}

export function drawRock(ctx: CanvasRenderingContext2D, r: Rock) {
  ctx.save();
  ctx.translate(r.x, r.y);
  ctx.rotate(r.angle);

  ctx.shadowColor = COLORS.rock;
  ctx.shadowBlur = 8;
  ctx.strokeStyle = COLORS.rock;
  ctx.lineWidth = 1.5;
  ctx.fillStyle = COLORS.bg;

  ctx.beginPath();
  ctx.moveTo(r.vertices[0][0], r.vertices[0][1]);
  for (let i = 1; i < r.vertices.length; i++) {
    ctx.lineTo(r.vertices[i][0], r.vertices[i][1]);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.restore();
}

export function drawSaucer(ctx: CanvasRenderingContext2D, s: Saucer) {
  ctx.save();
  ctx.translate(s.x, s.y);

  ctx.shadowColor = COLORS.saucer;
  ctx.shadowBlur = 12;
  ctx.strokeStyle = COLORS.saucer;
  ctx.lineWidth = 2;
  ctx.fillStyle = COLORS.bg;

  ctx.beginPath();
  ctx.ellipse(0, 0, SAUCER_R, SAUCER_R * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(0, -SAUCER_R * 0.2, SAUCER_R * 0.5, SAUCER_R * 0.25, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.restore();
}

export function drawHUD(ctx: CanvasRenderingContext2D, score: number, lives: number) {
  ctx.font = 'bold 44px "Courier New", Courier, monospace';
  ctx.fillStyle = COLORS.textPrimary;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(String(score), 40, 28);

  for (let i = 0; i < lives; i++) {
    const lx = 44 + i * 28;
    const ly = 92;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.strokeStyle = COLORS.ship;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(-6, -7);
    ctx.lineTo(-3, 0);
    ctx.lineTo(-6, 7);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }
}

export function drawWaveBanner(ctx: CanvasRenderingContext2D, wave: number, alpha: number) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = 'bold 64px "Courier New", Courier, monospace';
  ctx.fillStyle = COLORS.textPrimary;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = COLORS.ship;
  ctx.shadowBlur = 20;
  ctx.fillText(`WAVE ${wave}`, W / 2, H / 2);
  ctx.shadowBlur = 0;
  ctx.restore();
}

export function drawTitleScreen(ctx: CanvasRenderingContext2D, menuIndex: number, time: number) {
  drawStar(ctx, { x: STAR_X, y: STAR_Y });

  ctx.font = 'bold 120px "Courier New", Courier, monospace';
  ctx.fillStyle = COLORS.ship;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = COLORS.ship;
  ctx.shadowBlur = 30;
  ctx.fillText('SHATTER', W / 2, 200);
  ctx.shadowBlur = 0;

  ctx.font = '24px "Courier New", Courier, monospace';
  ctx.fillStyle = COLORS.textSecondary;
  ctx.letterSpacing = '8px';
  ctx.fillText('G R A V I T Y   W E L L   S H O O T E R', W / 2, 290);
  ctx.letterSpacing = '0px';

  const items = ['PLAY', 'HOW TO PLAY'];
  const itemY = 420;
  ctx.font = '36px "Courier New", Courier, monospace';

  for (let i = 0; i < items.length; i++) {
    const y = itemY + i * 60;
    if (i === menuIndex) {
      ctx.fillStyle = COLORS.textPrimary;
      ctx.shadowColor = COLORS.ship;
      ctx.shadowBlur = 10;
      const text = `  ${items[i]}  `;
      ctx.fillText(text, W / 2, y);
      ctx.shadowBlur = 0;

      ctx.fillStyle = COLORS.ship;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 160, y);
      ctx.lineTo(W / 2 - 140, y - 8);
      ctx.lineTo(W / 2 - 140, y + 8);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(W / 2 + 160, y);
      ctx.lineTo(W / 2 + 140, y - 8);
      ctx.lineTo(W / 2 + 140, y + 8);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = COLORS.textSecondary;
      ctx.fillText(items[i], W / 2, y);
    }
  }

  ctx.font = '18px "Courier New", Courier, monospace';
  ctx.fillStyle = COLORS.textFaint;
  ctx.fillText('▲  ▼  MOVE        ENTER  SELECT', W / 2, 640);
}

export function drawHowToPlay(ctx: CanvasRenderingContext2D) {
  ctx.font = 'bold 48px "Courier New", Courier, monospace';
  ctx.fillStyle = COLORS.textPrimary;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HOW TO PLAY', W / 2, 80);

  const lines = [
    'LEFT / RIGHT  or  A / D  —  Rotate ship',
    'UP  or  W  —  Thrust',
    'SPACE  —  Fire',
    'ESC  or  P  —  Pause',
    '',
    'The star at the center pulls bullets and rocks.',
    'Your ship and the saucer are NOT pulled.',
    'Bend your shots around the star to hit rocks!',
    '',
    'Large rocks split into 2 Medium.',
    'Medium rocks split into 2 Small.',
    'Small rocks are destroyed.',
    '',
    'Clear all rocks to advance to the next wave.',
    'The saucer appears periodically — destroy it for 200 pts.',
    '',
    'ESC  —  Back to menu',
  ];

  ctx.font = '20px "Courier New", Courier, monospace';
  ctx.fillStyle = COLORS.textSecondary;
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], W / 2, 150 + i * 32);
  }
}

export function drawPauseScreen(ctx: CanvasRenderingContext2D, menuIndex: number) {
  ctx.fillStyle = 'rgba(6, 9, 16, 0.7)';
  ctx.fillRect(0, 0, W, H);

  const items = ['RESUME', 'RESTART', 'QUIT TO MENU'];
  const itemY = 280;
  ctx.font = 'bold 48px "Courier New", Courier, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < items.length; i++) {
    const y = itemY + i * 70;
    if (i === menuIndex) {
      ctx.fillStyle = COLORS.textPrimary;
      ctx.shadowColor = COLORS.ship;
      ctx.shadowBlur = 10;
      ctx.fillText(`  ${items[i]}  `, W / 2, y);
      ctx.shadowBlur = 0;

      ctx.fillStyle = COLORS.ship;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 200, y);
      ctx.lineTo(W / 2 - 175, y - 10);
      ctx.lineTo(W / 2 - 175, y + 10);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(W / 2 + 200, y);
      ctx.lineTo(W / 2 + 175, y - 10);
      ctx.lineTo(W / 2 + 175, y + 10);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = COLORS.textSecondary;
      ctx.fillText(items[i], W / 2, y);
    }
  }
}

export function drawGameOver(ctx: CanvasRenderingContext2D, score: number, wave: number, menuIndex: number) {
  const pw = 600, ph = 400;
  const px = (W - pw) / 2, py = (H - ph) / 2;

  ctx.fillStyle = 'rgba(10, 16, 30, 0.92)';
  ctx.strokeStyle = '#1a2a40';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 12);
  ctx.fill();
  ctx.stroke();

  ctx.font = '20px "Courier New", Courier, monospace';
  ctx.fillStyle = COLORS.textSecondary;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('S H A T T E R', W / 2, py + 60);

  ctx.font = 'bold 64px "Courier New", Courier, monospace';
  ctx.fillStyle = COLORS.ship;
  ctx.shadowColor = COLORS.ship;
  ctx.shadowBlur = 20;
  ctx.fillText('GAME OVER', W / 2, py + 130);
  ctx.shadowBlur = 0;

  ctx.font = '36px "Courier New", Courier, monospace';
  ctx.fillStyle = COLORS.textPrimary;
  ctx.fillText(`SCORE ${score}`, W / 2, py + 200);

  ctx.font = '24px "Courier New", Courier, monospace';
  ctx.fillStyle = COLORS.textSecondary;
  ctx.fillText(`WAVE ${wave}`, W / 2, py + 245);

  const items = ['PLAY AGAIN', 'MENU'];
  const itemY = py + 310;
  ctx.font = '32px "Courier New", Courier, monospace';

  for (let i = 0; i < items.length; i++) {
    const y = itemY + i * 50;
    if (i === menuIndex) {
      ctx.fillStyle = COLORS.textPrimary;
      ctx.shadowColor = COLORS.ship;
      ctx.shadowBlur = 8;
      ctx.fillText(`  ${items[i]}  `, W / 2, y);
      ctx.shadowBlur = 0;

      ctx.fillStyle = COLORS.ship;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 180, y);
      ctx.lineTo(W / 2 - 155, y - 9);
      ctx.lineTo(W / 2 - 155, y + 9);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(W / 2 + 180, y);
      ctx.lineTo(W / 2 + 155, y - 9);
      ctx.lineTo(W / 2 + 155, y + 9);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = COLORS.textSecondary;
      ctx.fillText(items[i], W / 2, y);
    }
  }
}
