import { get, rows } from './dom.js';
import { pitch } from './pitch.js';

const outcomes = { wide: '宽球', noBall: '无效投球', bowled: '击倒门柱', caught: '接杀', runOut: '跑杀', dot: '零分', runs: '跑分', four: '四分边界', six: '六分边界' };
const phases = { won: '追分成功', allOut: '全部出局', ballsUsed: '合法球已用尽' };
const lines = { off: '外侧', stump: '门柱线', leg: '腿侧' };
const lengths = { full: '近落点', good: '标准落点', short: '短球' };
const shapes = { ring: '内圈', balanced: '均衡', deep: '深区' };

export function show(report) {
  const { state, briefing, fixture, log, card } = report;
  get('total').textContent = `${state.score} / ${state.outs}`;
  get('situation').textContent = briefing ? `还差 ${briefing.gap} 分，剩 ${briefing.remaining} 个合法球。` : phases[state.phase];
  get('next').textContent = briefing ? `${lines[briefing.next.line]} · ${lengths[briefing.next.length]} · ${shapes[briefing.field]}防守${state.freeHit ? ' · 自由击球' : ''}` : `目标 ${fixture.target} 分 · 额外分 ${report.extras}`;
  get('play').disabled = !briefing;
  pitch(get('pitch'), briefing?.field, fixture.batters[state.striker]?.name, fixture.batters[state.partner]?.name);
  rows(get('deliveries'), log.slice().reverse().map(ball => [ball.index, card[ball.batter].name, outcomes[ball.outcome.label], ball.outcome.runs, ball.outcome.extras, ball.score]));
  rows(get('batters'), card.map(batter => [batter.name, batter.runs, batter.balls, batter.out ? '出局' : '可击球']));
}

export function bindProduct({ input, evaluate, report, status }) {
  get('play').onclick = async () => {
    const saved = report();
    if (!saved?.briefing) return;
    get('play').disabled = true;
    input.replace({ ...saved.fixture, actions: [...saved.fixture.actions, { stroke: get('stroke').value, runs: Number(get('runs').value) }] });
    await evaluate();
    get('play').disabled = !report()?.briefing;
  };
  get('file').onchange = async event => {
    try {
      const file = event.target.files[0];
      if (!file) return;
      if (file.size > 200_000) throw new Error('比赛档太大。');
      const data = JSON.parse(await file.text());
      input.replace(data.fixture ?? data);
      await evaluate();
    } catch { status.textContent = '比赛档无法读取。'; }
    finally { event.target.value = ''; }
  };
}
