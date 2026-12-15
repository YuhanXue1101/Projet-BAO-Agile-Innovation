// Tests hors navigateur, uniquement avec des valeurs simulées.
import assert from "node:assert/strict";
import { breathDetector, rockingDetector, hugDetector } from "../js/emotions.js";

const blow = breathDetector();
for (let t = 0; t < 700; t += 20) assert.equal(blow(.004, t), null);
assert.ok(blow(.15, 700) < 1);
assert.equal(blow(.002, 740), 0);
for (let t = 760; t <= 1440; t += 20) blow(.08, t);
assert.equal(blow(.08, 1460), 1);

// Simuler un accéléromètre à plusieurs fréquences, y compris les secousses
// dont seule une inversion sur deux était autrefois comptée.
function simulate(halfPeriod, amplitude, step = 20) {
  const detect = rockingDetector();
  let peak = 0;
  for (let t = 0; t <= 9000; t += step) {
    const x = amplitude * Math.sin(Math.PI * t / halfPeriod);
    peak = Math.max(peak, detect(x, t));
  }
  return peak;
}
for (const step of [16, 33, 50, 100]) {
  for (const fast of [100, 180, 300, 350]) {
    assert.equal(simulate(fast, 3, step), 0);
  }
  assert.equal(simulate(1000, .6, step), 0);
  assert.equal(simulate(550, 1.1, step), 1);
  assert.equal(simulate(850, .85, step), 1);
  assert.equal(simulate(900, 1.4, step), 1);
  assert.equal(simulate(1250, 1.2, step), 1);
  assert.equal(simulate(1000, 7, step), 0);
}
const rock = rockingDetector();
for (let t = 0; t < 2000; t += 20) rock(t < 1000 ? 1 : -1, t);
assert.equal(rock(1, 2000), .5);
assert.equal(rock(-1, 2100), 0);
assert.equal(rock(0, 5000), 0);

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
