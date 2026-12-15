// Tests hors navigateur, uniquement avec des valeurs simulées.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
// emotions.js est un script classique (ouverture par double-clic) : on le charge comme le navigateur.
const window = {BAO: {startAudio() {}, stopAudio() {}, startMotion() {}, stopMotion() {}}};
vm.runInNewContext(readFileSync(new URL("../js/emotions.js", import.meta.url), "utf8"), {window, performance});
const { breathDetector, rockingDetector, hugDetector } = window.BAO;

const blow = breathDetector();
for (let t = 0; t < 700; t += 20) assert.equal(blow(.004, t), null);
assert.ok(blow(.15, 700) < 1);
assert.equal(blow(.002, 740), 0);
for (let t = 760; t <= 1440; t += 20) blow(.08, t);
assert.equal(blow(.08, 1460), 1);

// Quatre impulsions légères et alternées suffisent, sans maintien prolongé.
const rock = rockingDetector();
assert.equal(rock(.66, 0), 0);
assert.equal(rock(.7, 100), .25);
assert.equal(rock(-.7, 310), .25);
assert.equal(rock(-.7, 400), .5);
assert.equal(rock(-.8, 750), .5);
assert.equal(rock(.7, 900), .75);
assert.equal(rock(-.7, 1300), 1);
assert.equal(rock(.1, 3600), 0);
for (const step of [16, 33, 50, 100]) {
  const detect = rockingDetector();
  let value = 0;
  for (let t = 0; t < 3000; t += step) {
    value = detect(.75 * Math.sin(Math.PI * t / 600), t);
  }
  assert.equal(value, 1);
}

const hug = hugDetector();
for (let t = 0; t < 3000; t += 50) assert.equal(hug(0,0,t), 0);
assert.equal(hug(1,1,3000), .2);
assert.equal(hug(-1,1,3200), .4);
assert.equal(hug(0,0,3300), .5);
assert.equal(hug(0,1.3,3400), 0);
hug(1,1,3500);
hug(-1,1,3700);
for (let t = 3800; t < 5800; t += 50) assert.ok(hug(0,0,t) < 1);
assert.equal(hug(0,0,5800), 1);
console.log("Souffle, bercement et câlin simulés : OK");
