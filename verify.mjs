import { chromium } from 'playwright';
import { spawn } from 'child_process';
import { existsSync, mkdirSync, renameSync, readdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROOF_DIR = path.join(__dirname, 'proof');

async function main() {
  if (!existsSync(PROOF_DIR)) mkdirSync(PROOF_DIR);

  const server = spawn('npx', ['vite', 'preview', '--port', '4173', '--host'], {
    cwd: __dirname,
    stdio: 'pipe',
  });

  await new Promise(r => setTimeout(r, 2500));

  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const errors = [];

  // === Title screenshot ===
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
  await page.goto('http://localhost:4173');
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(PROOF_DIR, 'title.png') });
  console.log('Title screenshot captured');

  // === Gameplay screenshot ===
  await page.keyboard.press('Enter');
  await page.waitForTimeout(600);
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(600);
  await page.keyboard.up('ArrowUp');
  await page.keyboard.press('Space');
  await page.waitForTimeout(100);
  await page.keyboard.press('Space');
  await page.waitForTimeout(100);
  await page.keyboard.press('Space');
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(PROOF_DIR, 'gameplay.png') });
  console.log('Gameplay screenshot captured');

  // === Gravity clip ===
  const ctx2 = await browser.newContext({
    recordVideo: { dir: PROOF_DIR, size: { width: 1280, height: 720 } },
  });
  const page2 = await ctx2.newPage();
  page2.on('pageerror', (e) => errors.push(e.message));
  await page2.goto('http://localhost:4173');
  await page2.waitForTimeout(500);
  await page2.keyboard.press('Enter');
  await page2.waitForTimeout(600);
  await page2.keyboard.press('Space');
  await page2.waitForTimeout(80);
  await page2.keyboard.press('Space');
  await page2.waitForTimeout(80);
  await page2.keyboard.press('Space');
  await page2.waitForTimeout(80);
  await page2.keyboard.press('Space');
  await page2.waitForTimeout(4000);
  await page2.close();
  await ctx2.close();

  const vids = readdirSync(PROOF_DIR).filter(f => f.endsWith('.webm'));
  if (vids.length > 0) {
    const src = path.join(PROOF_DIR, vids[vids.length - 1]);
    const dest = path.join(PROOF_DIR, 'gravity.webm');
    if (src !== dest) renameSync(src, dest);
    console.log('Gravity clip captured');
  }

  // === Game over screenshot ===
  // Force game over via debug API
  await page.evaluate(() => {
    const g = window.__gameInstance;
    if (g) {
      g.lives = 0;
      g.ship.alive = false;
      g.state = 'gameover';
      g.gameOverMenuIndex = 0;
    }
  });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(PROOF_DIR, 'game-over.png') });
  console.log('Game over screenshot captured');

  console.log('Console errors:', errors.length ? errors : 'none');
  await browser.close();
  server.kill();
  process.exit(errors.length > 0 ? 1 : 0);
}

main().catch(e => { console.error(e); process.exit(1); });
