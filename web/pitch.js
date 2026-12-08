const positions = { ring: 76, balanced: 109, deep: 130 };

export function pitch(canvas, shape, striker, partner) {
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  ctx.fillStyle = '#173e2c'; ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = '#86a88b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(310, 150, 285, 134, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#c2a16b'; ctx.fillRect(280, 66, 60, 168);
  ctx.strokeStyle = '#fff4cb';
  for (const y of [78, 222]) { ctx.beginPath(); ctx.moveTo(273, y); ctx.lineTo(347, y); ctx.stroke(); }
  const radius = positions[shape] ?? positions.balanced;
  ctx.fillStyle = '#a3d2cd';
  for (let i = 0; i < 7; i++) {
    const theta = (i + 0.4) / 7 * Math.PI * 2;
    ctx.beginPath(); ctx.arc(310 + Math.cos(theta) * radius * 1.42, 150 + Math.sin(theta) * radius * 0.77, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#291d12'; ctx.textAlign = 'center'; ctx.font = 'bold 15px system-ui';
  ctx.fillText(striker ?? '—', 310, 104, 56);
  ctx.fillText(partner ?? '—', 310, 204, 56);
}
