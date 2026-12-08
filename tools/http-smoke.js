import assert from 'node:assert/strict';
import { once } from 'node:events';
import { makeServer } from '../server/service.js';
import { api } from '../runtime.js';

const server = await makeServer();
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const origin = `http://127.0.0.1:${server.address().port}`;
try {
  const home = await fetch(`${origin}/`);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /type="module"/);
  const script = await fetch(`${origin}/assets/app.js`);
  assert.match(script.headers.get('content-type'), /javascript/);
  await script.text();
  const model = await (await fetch(`${origin}${api}/sample`)).json();
  const post = body => fetch(`${origin}${api}/evaluate`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body,
  });
  const legacy = await post(JSON.stringify(model));
  assert.equal(legacy.status, 200);
  assert.equal((await legacy.json()).version, 1);
  const malformed = await post('{');
  assert.equal(malformed.status, 400);
  const invalid = await post('{}');
  assert.equal(invalid.status, 422);
  const missing = await fetch(`${origin}/assets/unknown.js`);
  assert.equal(missing.status, 404);
  const submit = async (operation, input, expected = 200) => {
    const response = await fetch(`${origin}${api}/${operation}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input),
    });
    const data = await response.json();
    assert.equal(response.status, expected, data.error);
    return data;
  };
  const experiment = (input, expected) => submit('fork', input, expected);
  const calculate = input => submit('evaluate', input);

  const at = 1;
  const fixture = { ...model, actions: [{ stroke: 'defend', runs: 0 }] };
  const plans = [[{ stroke: 'drive', runs: 1 }, { stroke: 'defend', runs: 0 }], [{ stroke: 'loft', runs: 2 }]];
  const result = await experiment({ fixture, at, plans });
  assert.equal(result.checkpoint.sent, 1);
  assert.ok(result.branches.every(branch => branch.log[0].index === 2));
  assert.deepEqual(result.branches[0].log[0].ball, result.branches[1].log[0].ball);
  for (const [i, branch] of result.branches.entries()) {
    const expected = await calculate({ ...fixture, actions: [...fixture.actions, ...plans[i].slice(0, branch.log.length)] });
    assert.deepEqual(branch.state, expected.state);
    assert.deepEqual(branch.card, expected.card);
  }
  assert.equal((await calculate(fixture)).log.length, 1);
  await experiment({ fixture, at: 2, plans }, 422);
  const terminal = await experiment({ fixture: { ...model, target: 1 }, at: 0, plans: Array.from({ length: 2 }, () => Array.from({ length: 12 }, () => ({ stroke: 'drive', runs: 1 }))) });
  assert.ok(terminal.branches.every(branch => branch.state.phase !== 'playing' && branch.unused > 0));
  console.log('HTTP 与逐球分岔、球序一致、计分回放和终局校验通过');
} finally {
  server.close();
}
