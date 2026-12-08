import assert from 'node:assert/strict';
import { once } from 'node:events';
import { makeServer } from '../server/service.js';
import { api } from '../runtime.js';
import { sample } from '../domain/sample.js';

const server = await makeServer();
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const url = `http://127.0.0.1:${server.address().port}${api}/journal`;
async function submit(input, status = 200) {
  const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
  const data = await response.json();
  assert.equal(response.status, status, data.error);
  return data;
}
try {
  const fixture = { ...sample(), actions: [{ stroke: 'drive', runs: 1 }] };
  const suspend = { at: 1, type: 'suspend' };
  const resume = { at: 1, type: 'resume', target: 1, legalLimit: 1 };
  const paused = await submit({ fixture, events: [suspend] });
  assert.equal(paused.clock, 'suspended');
  assert.equal(paused.briefing, null);
  assert.equal(paused.state.score, 1);
  const won = await submit({ fixture, events: [suspend, resume] });
  assert.equal(won.state.phase, 'won');
  assert.equal(won.state.limit, 1);
  assert.equal(won.state.legal, 1);
  assert.deepEqual(won.log, paused.log);
  assert.deepEqual(won.card, paused.card);
  assert.deepEqual(await submit(won), won);
  await submit({ fixture, events: [resume] }, 422);
  await submit({ fixture, events: [suspend, { ...resume, legalLimit: 0 }] }, 422);
  await submit({ fixture, events: [suspend, { ...resume, legalLimit: 19 }] }, 422);
  await submit({ fixture: { ...fixture, actions: [...fixture.actions, ...fixture.actions] }, events: [suspend] }, 422);
  const exhausted = await submit({ fixture, events: [suspend, { ...resume, target: 3 }] });
  assert.equal(exhausted.state.phase, 'ballsUsed');
  const abandoned = await submit({ fixture, events: [suspend, { at: 1, type: 'abandon' }] });
  assert.equal(abandoned.state.phase, 'abandoned');
  const left = await submit({ fixture: { ...fixture, actions: [...fixture.actions, ...fixture.actions] }, events: [suspend, { ...resume, target: 1, legalLimit: 3 }] }, 422);
  assert.match(left.error, /终局/);
  console.log('暂停、追分重算、合法球上限、弃赛与可重放裁定通过');
} finally {
  server.close();
}
