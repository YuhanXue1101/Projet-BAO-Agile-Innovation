// Script classique (pas de module) : BAO s’ouvre aussi par double-clic sur index.html.
(() => {
  // La voix dépend des langues présentes sur l’appareil.
  const synth = window.speechSynthesis;
  // Les voix installées varient selon le téléphone.
  const child = /enfant|child|kid|junior/i;
  function score(v) {
    let points = /^fr[-_]FR$/i.test(v.lang) ? 2 : 0;
    if (child.test(v.name)) points += 30;
    if (/premium|natural|enhanced|améliorée/i.test(v.name)) points += 6;
    if (/amélie|amelie|audrey|aurélie|aurelie|denise|hortense|élise/i.test(v.name)) points += 3;
    return points;
  }
  function silence() {
    synth?.cancel();
  }
  function speak(text, status = () => {}) {
    if (!synth || !window.SpeechSynthesisUtterance) return status("Indisponible");
    silence();
    const phrase = new SpeechSynthesisUtterance(text);
    const voice = synth.getVoices().filter(v => /^fr(-|_|$)/i.test(v.lang))
      .sort((a,b) => score(b) - score(a))[0];
    if (voice) phrase.voice = voice;
    phrase.lang = voice?.lang || "fr-FR";
    phrase.pitch = child.test(voice?.name || "") ? 1 : 1.15;
    phrase.rate = 0.94;
    phrase.onstart = () => status("Lecture en cours");
    phrase.onend = () => status("Lecture terminée");
    phrase.onerror = e => status("Erreur de lecture • " + e.error);
    status("Lecture demandée");
    synth.speak(phrase);
  }

  Object.assign(window.BAO ??= {}, {silence, speak});
})();
