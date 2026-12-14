// M3: soft chime, generated with Web Audio (two sine tones, 0.8 s fade). No audio file.
let ctx: AudioContext | null = null;
export function unlockAudio() {
  try {
    ctx ??= new (window.AudioContext || (window as any).webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch { /* no audio */ }
}
export function chime(enabled = true) {
  if (!enabled) return;
  try {
    unlockAudio();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    for (const [freq, delay] of [[659.25, 0], [880, 0.18]] as const) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t0 + delay);
      g.gain.exponentialRampToValueAtTime(0.18, t0 + delay + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + delay + 0.8);
      o.connect(g).connect(ctx.destination);
      o.start(t0 + delay); o.stop(t0 + delay + 0.85);
    }
  } catch { /* ignore */ }
}

let lock: any = null;
export async function keepAwake(on: boolean) {
  try {
    if (on && 'wakeLock' in navigator && !lock) lock = await (navigator as any).wakeLock.request('screen');
    if (!on && lock) { await lock.release(); lock = null; }
  } catch { lock = null; }
}
