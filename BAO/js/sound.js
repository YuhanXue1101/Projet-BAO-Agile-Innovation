// Repères sonores et vibrations du mode poche. Aucun fichier : tout est synthétisé.
// Son qui monte = inspirer, son qui descend = expirer, petits tics = secondes.
let context;
const playing = new Set();

// À appeler pendant un geste (clic, toucher) : Safari bloque le son sinon.
export function unlockSound() {
  try {
    context ??= new (window.AudioContext || window.webkitAudioContext)();
    if (context.state === "suspended") context.resume();
  } catch {
    context = null;
  }
}

function note(type, delay, ms, from, to, peak) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const t = context.currentTime + delay, d = ms / 1000;
  const attack = Math.min(.12, d / 3);
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, t);
  oscillator.frequency.exponentialRampToValueAtTime(to, t + d);
  gain.gain.setValueAtTime(.0001, t);
  gain.gain.exponentialRampToValueAtTime(peak, t + attack);
  gain.gain.setValueAtTime(peak, t + Math.max(attack, d - .25));
  gain.gain.exponentialRampToValueAtTime(.0001, t + d);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(t);
  oscillator.stop(t + d + .05);
  playing.add(oscillator);
  oscillator.onended = () => playing.delete(oscillator);
}

export function phaseSound(kind, ms, ticks = false) {
  if (!context) return;
  const d = Math.max(300, ms - 150);
  if (kind === "in") note("sine", 0, d, 262, 523, .16);
  else if (kind === "out") note("sine", 0, d, 523, 262, .16);
  else if (kind === "burst") note("triangle", 0, 700, 330, 70, .3);
  else if (kind === "tick") note("square", 0, 70, 880, 880, .06);
  if (ticks) for (let s = 1; s * 1000 < ms; s++) note("square", s, 45, 1200, 1200, .04);
}

export function stopSounds() {
  for (const oscillator of playing) {
    try { oscillator.stop(); } catch {}
  }
  playing.clear();
}

// Android uniquement : Safari sur iPhone ignore les vibrations web.
export function vibrate(pattern) {
  try { navigator.vibrate?.(pattern); } catch {}
}
