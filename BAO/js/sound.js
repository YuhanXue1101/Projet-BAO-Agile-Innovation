// Script classique (pas de module) : BAO s’ouvre aussi par double-clic sur index.html.
(() => {
  // Repères sonores et vibrations du mode poche. Aucun fichier : tout est synthétisé.
  // Bruit d’inspiration et de souffle doux pour tous les exercices, petits tics = secondes.
  let context;
  const playing = new Set();

  // À appeler pendant un geste (clic, toucher) : Safari bloque le son sinon.
  function unlockSound() {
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

  // Bruit de souffle : un bruit blanc filtré qui enfle (inspiration) ou s’éteint lentement (expiration).
  let noise;
  function breath(inhale, ms) {
    noise ??= (() => {
      const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      return buffer;
    })();
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const soft = context.createBiquadFilter();
    const gain = context.createGain();
    const t = context.currentTime, d = ms / 1000;
    source.buffer = noise;
    source.loop = true;
    // Son doux pour un enfant : petite variation de hauteur, volume bas, aigus coupés.
    filter.type = "bandpass";
    filter.Q.value = .5;
    filter.frequency.setValueAtTime(inhale ? 520 : 680, t);
    filter.frequency.linearRampToValueAtTime(inhale ? 680 : 500, t + d);
    soft.type = "lowpass";
    soft.frequency.value = 1400;
    gain.gain.setValueAtTime(.0001, t);
    if (inhale) {
      gain.gain.linearRampToValueAtTime(.12, t + d * .6);
      gain.gain.setValueAtTime(.12, t + d * .8);
      gain.gain.linearRampToValueAtTime(.0001, t + d);
    } else {
      gain.gain.linearRampToValueAtTime(.12, t + Math.min(.6, d * .2));
      gain.gain.linearRampToValueAtTime(.0001, t + d);
    }
    source.connect(filter).connect(soft).connect(gain).connect(context.destination);
    source.start(t);
    source.stop(t + d + .05);
    playing.add(source);
    source.onended = () => playing.delete(source);
  }

  function phaseSound(kind, ms, ticks = false) {
    if (!context) return;
    const d = Math.max(300, ms - 150);
    // Le même souffle doux pour tous les exercices.
    if (kind === "in") breath(true, d);
    else if (kind === "out") breath(false, d);
    else if (kind === "tick") note("square", 0, 70, 880, 880, .06);
    if (ticks) for (let s = 1; s * 1000 < ms; s++) note("square", s, 45, 1200, 1200, .04);
  }

  function stopSounds() {
    for (const oscillator of playing) {
      try { oscillator.stop(); } catch {}
    }
    playing.clear();
  }

  // Android uniquement : Safari sur iPhone ignore les vibrations web.
  function vibrate(pattern) {
    try { navigator.vibrate?.(pattern); } catch {}
  }

  Object.assign(window.BAO ??= {}, {unlockSound, phaseSound, stopSounds, vibrate});
})();
