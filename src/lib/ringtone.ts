/** Simple looping ringtone via Web Audio API (no asset files). */

let ctx: AudioContext | null = null;
let timer: number | null = null;

export function startRingtone(): void {
  stopRingtone();
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  ctx = new AudioCtx();
  const playChirp = () => {
    if (!ctx) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = i === 0 ? 520 : 620;
      gain.gain.setValueAtTime(0.0001, now + i * 0.22);
      gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.22 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.22 + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.22);
      osc.stop(now + i * 0.22 + 0.22);
    }
  };

  playChirp();
  timer = window.setInterval(playChirp, 2200);
}

export function stopRingtone(): void {
  if (timer != null) {
    window.clearInterval(timer);
    timer = null;
  }
  if (ctx) {
    void ctx.close();
    ctx = null;
  }
}
