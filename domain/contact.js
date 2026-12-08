export function contact(ball, stroke, hitter) {
  if (stroke === 'leave') return ball.line === 'stump' ? -0.45 : -0.1;
  const base = stroke === 'defend' ? 0.28 : stroke === 'drive' ? 0.46 : 0.54;
  const fit = (ball.length === 'full' && stroke === 'drive') || (ball.length === 'short' && stroke === 'loft');
  const steep = ball.pace === 'spin' && stroke === 'loft' && ball.length === 'good';
  return base + hitter.control * 0.045 + (fit ? 0.20 : 0) - (steep ? 0.24 : 0) - (ball.line === 'leg' && stroke === 'drive' ? 0.15 : 0);
}
