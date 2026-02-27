const test = require('node:test');
const assert = require('node:assert/strict');

test('math coherence ordering sample', () => {
  const probs = [0.92, 0.81, 0.62, 0.37];
  for (let i = 0; i < probs.length - 1; i += 1) {
    assert.ok(probs[i] >= probs[i + 1]);
  }
});
