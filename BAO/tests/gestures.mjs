// Tests hors navigateur, uniquement avec des valeurs simulées.
import assert from "node:assert/strict";
import { breathDetector, rockingDetector, hugDetector } from "../js/emotions.js";

const blow = breathDetector();
for (let t = 0; t < 700; t += 20) assert.equal(blow(.004, t), null);
assert.ok(blow(.15, 700) < 1);
assert.equal(blow(.002, 740), 0);
for (let t = 760; t <= 1440; t += 20) blow(.08, t);
assert.equal(blow(.08, 1460), 1);

const rock = rockingDetector();
assert.equal(rock(.05, 0), 0);
assert.equal(rock(1, 300), .25);
assert.equal(rock(1, 600), .25);
assert.equal(rock(-1, 900), .5);
assert.equal(rock(.1, 3500), 0);
[1,-1,1,-1].forEach((x,i) => assert.equal(rock(x,4000+i*450), (i+1)/4));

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
