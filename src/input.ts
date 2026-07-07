const keys = new Set<string>();
const justPressed = new Set<string>();

function mapKey(e: KeyboardEvent): string {
  switch (e.code) {
    case 'ArrowUp': case 'KeyW': return 'up';
    case 'ArrowDown': case 'KeyS': return 'down';
    case 'ArrowLeft': case 'KeyA': return 'left';
    case 'ArrowRight': case 'KeyD': return 'right';
    case 'Space': return 'space';
    case 'Enter': return 'enter';
    case 'Escape': return 'escape';
    case 'KeyP': return 'p';
    default: return e.code;
  }
}

window.addEventListener('keydown', (e) => {
  const k = mapKey(e);
  if (!keys.has(k)) justPressed.add(k);
  keys.add(k);
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) {
    e.preventDefault();
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(mapKey(e));
});

export function isDown(k: string): boolean { return keys.has(k); }
export function wasPressed(k: string): boolean { return justPressed.has(k); }
export function clearPressed(): void { justPressed.clear(); }
