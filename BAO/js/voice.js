// Script classique (pas de module) : BAO s’ouvre aussi par double-clic sur index.html.
(() => {
  // La voix dépend des voix installées sur l’appareil : BAO ne peut utiliser que celles-là.
  // Objectif : une voix féminine française, la même sur PC, Android et iPhone quand c’est possible.
  const synth = window.speechSynthesis;
  const child = /enfant|child|kid|junior/i;
  // Voix féminines connues (Windows, macOS/iOS, Android, Chrome).
  const female = /amélie|amelie|audrey|aurélie|aurelie|marie|julie|denise|eloise|éloïse|vivienne|hortense|élise|elise|céline|celine|léa|virginie|chantal|sylvie|flo\b|sandy|shelley|grand-mère|grandma|google français|female|femme|fr-fr-x-fra|fr-fr-x-frc|fr-fr-x-vlf/i;
  // Voix masculines connues : à éviter (Thomas est la voix française par défaut sur iPhone).
  const male = /thomas|nicolas|daniel|henri|paul|jacques|mathieu|antoine|jean|claude|remy|rémy|eddy|reed|rocko|grand-père|grandpa|male|homme|fr-fr-x-frb|fr-fr-x-frd/i;

  function score(v) {
    let points = /^fr[-_]FR$/i.test(v.lang) ? 4 : 1;
    if (child.test(v.name)) points += 30;
    if (female.test(v.name)) points += 20;
    if (male.test(v.name) && !female.test(v.name)) points -= 20;
    if (/premium|natural|enhanced|améliorée|neural|online/i.test(v.name)) points += 6;
    if (v.localService) points += 1;
    return points;
  }

  // Les voix arrivent souvent après le chargement (surtout sur mobile) : on garde le meilleur choix à jour.
  let chosen = null;
  function choose() {
    const voices = synth?.getVoices().filter(v => /^fr(-|_|$)/i.test(v.lang)) || [];
    chosen = voices.sort((a, b) => score(b) - score(a))[0] || null;
    return chosen;
  }
  if (synth) {
    choose();
    synth.addEventListener?.("voiceschanged", choose);
  }

  function silence() {
    window.BAO?.stopVoice?.();
    synth?.cancel();
  }
  // D’abord la voix enregistrée de BAO (assets/sounds/voix/), sinon la voix du téléphone.
  function speak(text, status = () => {}) {
    const name = window.BAO?.VOIX?.[String(text).trim()];
    if (name && window.BAO.playVoice) {
      silence();
      if (window.BAO.playVoice(name, status, () => speakPhone(text, status))) return;
    }
    speakPhone(text, status);
  }
  function speakPhone(text, status = () => {}) {
    if (!synth || !window.SpeechSynthesisUtterance) return status("Indisponible");
    silence();
    const phrase = new SpeechSynthesisUtterance(text);
    const voice = chosen || choose();
    if (voice) phrase.voice = voice;
    phrase.lang = voice?.lang || "fr-FR";
    // Voix d’enfant : naturelle. Voix féminine : légèrement plus aiguë.
    // Voix inconnue ou masculine (seul choix possible) : plus aiguë pour rester douce et enfantine.
    const name = voice?.name || "";
    phrase.pitch = child.test(name) ? 1 : female.test(name) ? 1.15 : 1.35;
    phrase.rate = 0.94;
    phrase.onstart = () => status("Lecture en cours");
    phrase.onend = () => status("Lecture terminée");
    phrase.onerror = e => status("Erreur de lecture • " + e.error);
    status("Lecture demandée");
    synth.speak(phrase);
  }
  // Pour le diagnostic : quelle voix BAO utilise sur cet appareil.
  function voiceName() {
    const voice = chosen || choose();
    return voice ? voice.name + " (" + voice.lang + ")" : "voix par défaut du téléphone";
  }

  Object.assign(window.BAO ??= {}, {silence, speak, voiceName});
})();
