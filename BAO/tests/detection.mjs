// Tests hors navigateur de la détection de l’émotion par le souffle, avec des niveaux de micro simulés.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const window = {};
vm.runInNewContext(readFileSync(new URL("../js/detection.js", import.meta.url), "utf8"), {window});
const { emotionDetector } = window.BAO;

// Joue un souffle simulé : level(t) donne le niveau du micro à t ms après le début de l’écoute.
function play(level, duration = 9000) {
  const detect = emotionDetector();
  let result;
  for (let t = 0; t < 700; t += 16) detect(.005, t);               // bruit ambiant calme
  for (let t = 0; t <= duration; t += 16) {
    result = detect(level(t), 700 + t);
    if (result.phase === "fini") return result;
  }
  return result;
}
const noise = t => 1 + .03 * Math.sin(t * 1.7) * Math.cos(t * .9);

// Colère : trois souffles forts et courts, séparés par des pauses.
const colere = play(t => (t % 550 < 300 && t < 1650) ? .09 * noise(t) : .005);
assert.equal(colere.emotion, "colere", JSON.stringify(colere));
// Peur : souffle qui tremble (le niveau monte et descend vite).
const peur = play(t => t < 2000 ? .04 * (1 + .5 * Math.sin(2 * Math.PI * 7 * t / 1000)) : .005);
assert.equal(peur.emotion, "peur", JSON.stringify(peur));
// Tristesse : long soupir faible et régulier.
const tristesse = play(t => t < 3000 ? .03 * noise(t) : .005);
assert.equal(tristesse.emotion, "tristesse", JSON.stringify(tristesse));
// Joie : souffle léger, régulier et assez court.
const joie = play(t => t < 1500 ? .05 * noise(t) : .005);
assert.equal(joie.emotion, "joie", JSON.stringify(joie));
// Aucun souffle : pas d’émotion proposée.
const rien = play(() => .005);
assert.equal(rien.emotion, null);

console.log("Détection par le souffle simulée : OK", {colere: colere.mesures, peur: peur.mesures, tristesse: tristesse.mesures, joie: joie.mesures});
