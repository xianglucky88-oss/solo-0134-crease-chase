export function scorecard(batters, log) {
  const card = batters.map(({ name }) => ({ name, runs: 0, balls: 0, fours: 0, sixes: 0, out: false }));
  let extras = 0;
  for (const row of log) {
    const own = card[row.batter];
    own.runs += row.outcome.runs;
    own.balls += Number(row.outcome.legal);
    own.fours += Number(row.outcome.label === 'four');
    own.sixes += Number(row.outcome.label === 'six');
    extras += row.outcome.extras;
    if (row.outcome.loss) {
      const victim = row.outcome.loss === 'runOut' && row.outcome.runs % 2 ? row.partner : row.batter;
      card[victim].out = true;
    }
  }
  return { card, extras };
}
