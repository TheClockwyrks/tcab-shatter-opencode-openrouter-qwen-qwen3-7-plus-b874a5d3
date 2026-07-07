import { W, H } from './constants';
import { run, getGame } from './game';

const canvas = document.getElementById('game') as HTMLCanvasElement;

function resize(): void {
  const aspect = W / H;
  let cw = window.innerWidth;
  let ch = window.innerHeight;
  let sw: number, sh: number;

  if (cw / ch > aspect) {
    sh = ch;
    sw = sh * aspect;
  } else {
    sw = cw;
    sh = sw / aspect;
  }

  canvas.style.width = sw + 'px';
  canvas.style.height = sh + 'px';
  canvas.style.position = 'absolute';
  canvas.style.left = ((cw - sw) / 2) + 'px';
  canvas.style.top = ((ch - sh) / 2) + 'px';
}

window.addEventListener('resize', resize);
resize();
run(canvas);

(window as any).__getGame = getGame;
