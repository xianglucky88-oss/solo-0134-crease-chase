import { get, rows } from './dom.js';
import { requestDepth } from './client.js';
import { experiment } from './experiment.js';

import { download } from './download.js';

const rulings = { suspend: '暂停', resume: '复赛', abandon: '弃赛' };
const clocks = { open: '开放投球', suspended: '比赛暂停', closed: '比赛关闭' };
const phases = { playing: '进行中', won: '追分成功', allOut: '全队出局', ballsUsed: '合法球用尽', abandoned: '弃赛' };

export function bindJournal(workspace) {
  const table = get('depth-rows');
  const save = get('depth-download');
  let latest;
  save.onclick = () => download(JSON.stringify(latest, null, 2), 'crease-chase-journal.json', 'application/json');
  experiment(workspace, {
    request: requestDepth, buttonId: 'depth-run', noteId: 'depth-note', inputs: ['depth-events'],
    payload(fixture) {
      let events;
      try { events = JSON.parse(get('depth-events').value); }
      catch { throw new Error('裁定须使用 JSON 数组。'); }
      return { fixture, events };
    },
    clear() { rows(table, []); latest = undefined; save.disabled = true; },
    render(result) {
      latest = result;
      save.disabled = false;
      rows(table, result.decisions.map(item => [item.at, rulings[item.type], clocks[item.to], item.legal, item.target, item.limit, phases[item.phase]]));
      return `${clocks[result.clock]}，${phases[result.state.phase]}。得分 ${result.state.score}/${result.state.outs}，已投合法球 ${result.state.legal}/${result.state.limit}，目标 ${result.target}。`;
    },
  });
}
