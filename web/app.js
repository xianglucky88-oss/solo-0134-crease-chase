import { get, rows } from './dom.js';
import { workspace } from './workspace.js';
import { experiment } from './experiment.js';
import { bindJournal } from './match-journal-panel.js';

const innings = workspace();
const checkpoint = get('fork-at');
const body = get('experiment-rows');
const calls = { wide: '宽球', noBall: '无效投球', bowled: '击倒门柱', caught: '接杀', runOut: '跑杀', dot: '零分', runs: '跑分', four: '四分边界', six: '六分边界' };
const phases = { playing: '续打', won: '追分成功', allOut: '全部出局', ballsUsed: '合法球用尽' };
get('input').addEventListener('workspace-ready', () => {
  checkpoint.max = innings.source().actions.length;
  checkpoint.value = checkpoint.max;
});
function plan(id) {
  return get(id).value.split(',').map(item => {
    const match = item.trim().match(/^(defend|drive|loft|leave):([0-3])$/);
    if (!match) throw new Error('续打方案须使用 drive:1 一类的格式。');
    return { stroke: match[1], runs: Number(match[2]) };
  });
}
experiment(innings, {
  inputs: ['fork-at', 'fork-a', 'fork-b'],
  payload: fixture => ({ fixture, at: checkpoint.valueAsNumber, plans: [plan('fork-a'), plan('fork-b')] }),
  clear: () => rows(body, []),
  render(result, source) {
    rows(body, result.branches.flatMap(({ log }, i) => log.map(ball => ['AB'[i], ball.index, source.batters[ball.batter].name, calls[ball.outcome.label], ball.score, ball.legal])));
    const branches = result.branches.map(({ state, unused }, i) => `${'AB'[i]} ${state.score}/${state.outs}，${phases[state.phase]}${unused ? `，跳过 ${unused} 球` : ''}`);
    return `第 ${result.at} 球后分岔（${result.checkpoint.score}/${result.checkpoint.outs}） · ${branches.join(' · ')}`;
  },
});

bindJournal(innings);
await innings.load();
