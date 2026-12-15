// Script classique (pas de module) : BAO s’ouvre aussi par double-clic sur index.html.
// Détection de l’émotion par le souffle, AVANT le choix des quatre émotions.
// Le micro ne donne qu’un niveau sonore : on regarde la force, la durée, les à-coups et les tremblements.
// C’est une estimation à calibrer sur l’iPhone : BAO demande toujours confirmation à l’enfant.
(() => {
  const CALIBRATION = 700;   // ms de bruit ambiant mesuré avant d’écouter
  const MAX_LISTEN = 8000;   // ms d’écoute au maximum
  const END_SILENCE = 900;   // ms de silence qui terminent le souffle
  const GAP = 150;           // ms de silence pour compter un nouvel à-coup

  // Seuils de décision (à régler sur le vrai téléphone, voir le diagnostic des capteurs).
  const SEUILS = {
    minimum: 600,          // ms de souffle en dessous desquelles on n’a « pas entendu »
    colereForce: 3.5,      // souffle fort : niveau moyen ≥ 3,5 × le seuil…
    colereACoups: 2,       // … et au moins 2 à-coups, ou un souffle court
    colereCourt: 1500,
    peurTremblement: .15,  // variation moyenne d’une mesure à l’autre
    tristesseLong: 2000,   // souffle long…
    tristesseFaible: 2.5   // … et faible
  };

  // Calcule les mesures d’un souffle, puis propose une émotion (ou null si pas de souffle).
  function emotionFromBreath({active, bursts, frames}) {
    if (active < SEUILS.minimum || frames.length < 5) return null;
    const force = frames.reduce((a, b) => a + b, 0) / frames.length;
    let tremblement = 0;
    for (let i = 1; i < frames.length; i++) {
      tremblement += Math.abs(frames[i] - frames[i - 1]) / ((frames[i] + frames[i - 1]) / 2);
    }
    tremblement /= frames.length - 1;
    let emotion;
    if (force >= SEUILS.colereForce && (bursts >= SEUILS.colereACoups || active < SEUILS.colereCourt)) emotion = "colere";
    else if (tremblement >= SEUILS.peurTremblement) emotion = "peur";
    else if (active >= SEUILS.tristesseLong && force < SEUILS.tristesseFaible) emotion = "tristesse";
    else emotion = "joie";
    return {emotion, mesures: {duree: Math.round(active), aCoups: bursts, force: +force.toFixed(2), tremblement: +tremblement.toFixed(3)}};
  }

  // Reçoit le niveau du micro (RMS) à chaque image et dit où en est l’écoute.
  function emotionDetector() {
    let start, previous, threshold, lastActive = null, offSince = null;
    let total = 0, count = 0, active = 0, bursts = 0, on = false;
    const frames = [];
    return (level, now) => {
      if (start === undefined) start = now;
      if (now - start < CALIBRATION) {
        total += level;
        count++;
        previous = now;
        return {phase: "calibrage"};
      }
      threshold ??= Math.max(.018, Math.min(.18, 2.8 * total / Math.max(1, count)));
      const delta = Math.min(100, now - previous);
      previous = now;
      if (level > threshold) {
        if (!on && (offSince === null || now - offSince >= GAP)) bursts++;
        on = true;
        active += delta;
        frames.push(level / threshold);
        lastActive = now;
      } else {
        if (on) offSince = now;
        on = false;
      }
      const silent = lastActive === null ? 0 : now - lastActive;
      const listened = now - start - CALIBRATION;
      if ((active >= SEUILS.minimum && silent >= END_SILENCE) || active >= 4000 || listened >= MAX_LISTEN) {
        return {phase: "fini", ...(emotionFromBreath({active, bursts, frames}) || {emotion: null})};
      }
      return {phase: "ecoute", progress: Math.min(1, active / 3000), souffle: level > threshold};
    };
  }

  Object.assign(window.BAO ??= {}, {emotionDetector, emotionFromBreath, SEUILS});
})();
