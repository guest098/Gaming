let audioCtx: AudioContext | null = null;
let bgGain: GainNode | null = null;
let bgInterval: number | null = null;

function getCtx(): AudioContext {
  if (!audioCtx) audioCtx = new AudioContext();
  return audioCtx;
}

export function playTone(freq: number, duration: number, type: OscillatorType = 'square', volume = 0.1) {
  try {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {}
}

export function playCoinSound() {
  playTone(880, 0.1, 'square', 0.08);
  setTimeout(() => playTone(1320, 0.15, 'square', 0.06), 80);
}

export function playHitSound() {
  playTone(150, 0.3, 'sawtooth', 0.12);
}

export function playGameOverSound() {
  playTone(440, 0.2, 'square', 0.1);
  setTimeout(() => playTone(330, 0.2, 'square', 0.1), 200);
  setTimeout(() => playTone(220, 0.4, 'square', 0.1), 400);
}

export function playJumpSound() {
  const ctx = getCtx();
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  } catch {}
}

const MELODY = [
  262, 294, 330, 349, 392, 349, 330, 294,
  262, 330, 392, 523, 392, 330, 294, 262,
  196, 220, 262, 294, 330, 294, 262, 220,
  196, 262, 330, 392, 330, 262, 220, 196,
];

export function startBackgroundMusic() {
  if (bgInterval) return;
  const ctx = getCtx();
  bgGain = ctx.createGain();
  bgGain.gain.setValueAtTime(0.03, ctx.currentTime);
  bgGain.connect(ctx.destination);

  let noteIdx = 0;
  bgInterval = window.setInterval(() => {
    try {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(MELODY[noteIdx % MELODY.length], ctx.currentTime);
      noteGain.gain.setValueAtTime(0.04, ctx.currentTime);
      noteGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
      osc.connect(noteGain);
      noteGain.connect(bgGain!);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
      noteIdx++;
    } catch {}
  }, 250);
}

export function stopBackgroundMusic() {
  if (bgInterval) {
    clearInterval(bgInterval);
    bgInterval = null;
  }
}

export function resumeAudio() {
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}
