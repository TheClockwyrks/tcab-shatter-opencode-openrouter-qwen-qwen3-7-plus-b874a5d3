let ctx: AudioContext | null = null;
let muted = false;

function ensure(): AudioContext | null {
  if (!ctx) {
    try { ctx = new AudioContext(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq: number, dur: number, type: OscillatorType = 'square', vol = 0.08) {
  const c = ensure();
  if (!c || muted) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, c.currentTime);
  g.gain.setValueAtTime(vol, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
  o.connect(g);
  g.connect(c.destination);
  o.start();
  o.stop(c.currentTime + dur);
}

function noise(dur: number, vol = 0.1) {
  const c = ensure();
  if (!c || muted) return;
  const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1);
  const src = c.createBufferSource();
  src.buffer = buf;
  const g = c.createGain();
  g.gain.setValueAtTime(vol, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
  src.connect(g);
  g.connect(c.destination);
  src.start();
}

export function sfxFire() { tone(880, 0.06, 'square', 0.06); }
export function sfxRockBreak() { noise(0.15, 0.12); tone(200, 0.1, 'sawtooth', 0.06); }
export function sfxThrust() { noise(0.04, 0.03); }
export function sfxSaucer() { tone(440, 0.3, 'sine', 0.04); }
export function sfxDeath() { noise(0.4, 0.15); tone(150, 0.3, 'sawtooth', 0.08); }
export function sfxSaucerShoot() { tone(660, 0.05, 'triangle', 0.05); }
export function sfxExtraLife() { tone(523, 0.1, 'sine', 0.08); setTimeout(() => tone(659, 0.1, 'sine', 0.08), 100); setTimeout(() => tone(784, 0.15, 'sine', 0.08), 200); }
export function sfxWave() { tone(440, 0.15, 'sine', 0.06); setTimeout(() => tone(554, 0.15, 'sine', 0.06), 150); setTimeout(() => tone(659, 0.2, 'sine', 0.06), 300); }

export function toggleMute(): boolean { muted = !muted; return muted; }
export function isMuted(): boolean { return muted; }
export function initAudio() { ensure(); }
