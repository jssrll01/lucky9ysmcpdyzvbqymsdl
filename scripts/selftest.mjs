import assert from 'node:assert/strict';
import { value, total, isNatural, winner, newMatch, deal, playerAct, shuffle } from '../src/lib/engine.js';
import { aiAct, aiDraws } from '../src/lib/ai.js';
assert.equal(value(0), 1); assert.equal(value(12), 0);
assert.equal(total([6, 7]), 5); assert.equal(total([8, 21]), 8);
assert.ok(isNatural([7, 9])); assert.ok(!isNatural([0, 1]));
assert.equal(winner([8, 9], [0, 1]), 'player'); assert.equal(winner([0], [13]), 'draw');
assert.ok(aiDraws({ difficulty: 'normal', a: [3, 9] })); assert.ok(!aiDraws({ difficulty: 'normal', a: [5, 9] }));
assert.equal(new Set(shuffle('x')).size, 52); assert.deepEqual(shuffle('x'), shuffle('x'));
for (const difficulty of ['easy', 'normal', 'hard', 'expert']) for (let s = 0; s < 200; s++) {
  let m = newMatch({ seed: 's' + s, difficulty, length: 7 });
  for (let i = 0; !m.over && i < 100; i++) {
    m = deal(m);
    if (m.phase === 'done') assert.ok(m.p.length === 2 && m.a.length === 2 && (isNatural(m.p) || isNatural(m.a)));
    else { m = playerAct(m, total(m.p) < 5); assert.equal(deal(m), m); m = aiAct(m); }
    assert.equal(new Set([...m.p, ...m.a]).size, m.p.length + m.a.length);
  }
  assert.ok(m.over);
}
console.log('Engine self-test passed');
