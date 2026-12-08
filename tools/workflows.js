import assert from 'node:assert/strict';
import { evaluate } from '../domain/evaluate.js';
import { sample } from '../domain/sample.js';
import { delivery } from '../domain/bowler.js';

const defend = { stroke: 'defend', runs: 1 };
function game(overrides) { return evaluate({ ...sample(), ...overrides }); }
function seedFor(calls) {
  for (let seed = 0; seed < 10000; seed++) {
    if (calls.every((call, index) => delivery(seed, index, 0).call === call)) return seed;
  }
  throw new Error('没有找到裁决示例球序');
}

const checks = {
  fixture() { assert.equal(game().state.limit, 18); assert.throws(() => game({ overs: 0 }), /局数/); },
  preview() {
    const { state, briefing } = game();
    assert.equal(briefing.remaining, state.limit);
    assert.equal(briefing.gap, 32);
    assert.equal(Object.hasOwn(briefing.next, 'call'), false);
  },
  wide() {
    const report = game({ seed: seedFor(['wide']), actions: [defend] });
    assert.equal(report.state.legal, 0); assert.equal(report.state.score, 1); assert.equal(report.extras, 1);
  },
  free_hit() {
    const report = game({ seed: seedFor(['noBall', 'wide', 'fair']), actions: Array(3).fill(defend) });
    assert.equal(report.log[0].outcome.legal, false);
    assert.equal(report.log[1].outcome.label, 'wide');
    assert.ok(!['caught', 'bowled'].includes(report.log[2].outcome.loss));
    assert.equal(report.state.freeHit, false);
  },
  ends() {
    for (let seed = 0; seed < 200; seed++) {
      try {
        const report = game({ seed, target: 120, actions: Array(7).fill(defend) });
        const odd = report.log.findIndex(row => row.outcome.runs === 1 && row.legal % 6 !== 0 && !row.outcome.loss);
        if (odd >= 0 && odd + 1 < report.log.length) {
          assert.equal(report.log[odd + 1].batter, report.log[odd].partner);
          return;
        }
      } catch (error) { if (!/比赛已结束/.test(error.message)) throw error; }
    }
    assert.fail('未找到单跑换端');
  },
  over_end() {
    const leave = { stroke: 'leave', runs: 0 };
    for (let seed = 0; seed < 100; seed++) {
      try {
        const report = game({ seed, actions: Array(7).fill(leave) });
        const last = report.log.findIndex(row => row.legal === 6);
        if (last >= 0 && last + 1 < report.log.length && !report.log[last].outcome.loss) {
          assert.equal(report.log[last + 1].batter, report.log[last].partner);
          return;
        }
      } catch (error) { if (!/比赛已结束/.test(error.message)) throw error; }
    }
    assert.fail('未找到完局换端');
  },
  scoreboard() {
    const { card, extras, state } = game({ actions: [defend, defend, defend] });
    assert.equal(card.reduce((sum, entry) => sum + entry.runs, extras), state.score);
    assert.equal(card.reduce((sum, entry) => sum + entry.balls, 0), state.legal);
  },
  settlement() {
    const won = game({ target: 1, seed: seedFor(['wide']), actions: [defend] });
    assert.equal(won.state.phase, 'won'); assert.equal(won.briefing, null);
    assert.throws(() => game({ ...won.fixture, actions: [defend, defend] }), /已结束/);
  },
  invalid_action() { assert.throws(() => game({ actions: [{ stroke: 'drive', runs: 4 }] }), /有效击球/); },
  replay() {
    const report = game({ actions: [defend, { stroke: 'drive', runs: 2 }] });
    assert.deepEqual(evaluate(JSON.parse(JSON.stringify(report.fixture))), report);
  },
};

const requested = process.argv[2];
if (requested) assert.ok(Object.hasOwn(checks, requested), `未知工作流 ${requested}`);
for (const [name, check] of Object.entries(checks)) {
  if (!requested || requested === name) {
    check();
    console.log(`通过 ${name}`);
  }
}
