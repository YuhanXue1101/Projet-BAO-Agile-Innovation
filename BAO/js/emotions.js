// Script classique (pas de module) : BAO s’ouvre aussi par double-clic sur index.html.
(() => {
  const {startAudio, stopAudio} = window.BAO;
  const {startMotion, stopMotion} = window.BAO;

  // US-03 : mesurer le bruit ambiant, puis chercher un son continu.
  // L’amplitude seule ne distingue pas un souffle d’une voix ou du vent.
  function breathDetector() {
    let start, previous, total = 0, count = 0, duration = 0;
    return (level, now) => {
      if (start === undefined) start = now;
      if (now - start < 700) {
        total += level;
        count++;
        previous = now;
        return null;
      }
      const threshold = Math.max(.018, Math.min(.18, 2.8 * total / count));
      const delta = now - previous;
      previous = now;
      if (delta > 180) duration = 0;
      else if (level > threshold) duration += delta;
      else duration = Math.max(0, duration - 2 * delta);
      return Math.min(1, duration / 650);
    };
  }

  function anger({ hint, progress, fail }) {
    const detect = breathDetector();
    let ready = false;
    startAudio(status => {
      if (status === "Autorisation accordée") hint("Un instant… J’écoute autour de toi.");
      else if (status !== "Autorisation en attente") fail("Micro • " + status);
    }, level => {
      const value = detect(level, performance.now());
      if (value === null) return;
      if (!ready) hint("Souffle doucement vers le bas du téléphone.");
      ready = true;
      progress(value);
    });
    return stopAudio;
  }

  // US-05 : en portrait, compter quatre impulsions latérales alternées.
  // Ignorer les petites vibrations et les changements de sens trop rapides.
  function rockingDetector() {
    let direction = 0, last = 0, count = 0;
    return (x, now, threshold = .68) => {
      if (now - last > 2200) {
        direction = 0;
        count = 0;
      }
      if (Math.abs(x) >= threshold && Math.sign(x) !== direction &&
          (!direction || now - last >= 280)) {
        direction = Math.sign(x);
        last = now;
        count++;
      }
      return Math.min(1, count / 4);
    };
  }
  function sadness({ hint, progress, fail }) {
    const detect = rockingDetector();
    let ready = false;
    let baseline;
    startMotion((type, status) => {
      if (status === "Autorisation accordée" || status === "Sans demande explicite") {
        hint("Tiens ton téléphone droit, écran vers toi.");
      } else fail("Mouvement • " + status);
    }, (type, event) => {
      const linear = event.acceleration?.x;
      const raw = event.accelerationIncludingGravity?.x;
      if (!Number.isFinite(linear) && !Number.isFinite(raw)) return;
      if (!ready) hint("Suis le repère vert en me berçant doucement.");
      ready = true;
      const now = performance.now();
      if (Number.isFinite(linear)) progress(detect(linear, now));
      else {
        // Retirer la composante fixe liée à l’inclinaison initiale.
        if (baseline === undefined) baseline = raw;
        baseline += .025 * (raw - baseline);
        progress(detect(raw - baseline, now, 1.1));
      }
    }, false);
    return stopMotion;
  }

  // US-04 : écran vers soi, axe Z sortant de l’écran.
  // Accélération, freinage, puis deux secondes calmes. Aucun contact mesuré.
  function hugDetector() {
    let phase = 0, since = 0, last;
    return (z, amplitude, now) => {
      if (now - last > 350 || (phase === 1 && now - since > 1400) ||
          (phase === 2 && now - since > 1200)) phase = 0;
      last = now;
      if (phase === 0 && z > .8) {
        phase = 1;
        since = now;
      } else if (phase === 1 && z < -.6 && now - since >= 80) {
        phase = 2;
        since = now;
      } else if (phase === 2 && amplitude < .55) {
        phase = 3;
        since = now;
      } else if (phase === 3 && amplitude > .95) {
        phase = 0;
      }
      if (phase === 3) return Math.min(1, .5 + (now - since) / 4000);
      return phase * .2;
    };
  }
  function fear({ hint, progress, fail }) {
    const detect = hugDetector();
    let previousHint;
    startMotion((type, status) => {
      if (status === "Autorisation accordée" || status === "Sans demande explicite") {
        hint("Écran vers toi, ramène doucement BAO contre ton cœur.");
      } else {
        fail("Mouvement • " + status);
      }
    }, (type, event) => {
      const {x,y,z} = event.acceleration || {};
      if (![x,y,z].every(Number.isFinite)) return;
      const value = detect(z, Math.hypot(x,y,z), performance.now());
      const message = value >= .4 ? "Reste comme ça deux secondes…" :
        "Écran vers toi, ramène doucement BAO contre ton cœur.";
      if (message !== previousHint) hint(message);
      previousHint = message;
      progress(value);
    }, false);
    return stopMotion;
  }
  const emotions = [
    {id:"colere", label:"Colère", icon:"😠", run:anger, prompt:"Souffle ta colère", success:"J’ai avalé ta colère !"},
    {id:"peur", label:"Peur", icon:"😟", run:fear, prompt:"Fais-moi un câlin", success:"Merci pour ton câlin !"},
    {id:"tristesse", label:"Tristesse", icon:"😢", run:sadness, prompt:"Berce-moi", success:"Merci de m’avoir bercé !"},
    {id:"joie", label:"Joie", icon:"😊"}
  ];

  Object.assign(window.BAO ??= {}, {emotions, breathDetector, rockingDetector, hugDetector});
})();
