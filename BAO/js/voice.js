// La voix dépend des langues présentes sur l’appareil.
const synth = window.speechSynthesis;
export function silence() {
  synth?.cancel();
}
export function speak(text, status = () => {}) {
  if (!synth || !window.SpeechSynthesisUtterance) return status("Indisponible");
  silence();
  const phrase = new SpeechSynthesisUtterance(text);
  phrase.lang = "fr-FR";
  phrase.voice = synth.getVoices().find(v => v.lang.startsWith("fr")) || null;
  phrase.onstart = () => status("Lecture en cours");
  phrase.onend = () => status("Lecture terminée");
  phrase.onerror = e => status("Erreur de lecture • " + e.error);
  status("Lecture demandée");
  synth.speak(phrase);
}
