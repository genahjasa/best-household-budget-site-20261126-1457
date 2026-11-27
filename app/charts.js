// HomeLedger charts: small canvas drawings, no chart library.
// Both charts read the numbers they are given and draw with plain Canvas 2D.

function setupCanvas(canvas, heightCss) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  const height = heightCss;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

// A donut of spending by category. slices: [{label, value, color}].
export function drawDonut(canvas, slices) {
  const { ctx, width, height } = setupCanvas(canvas, 220);
  const total = slices.reduce((s, x) => s + x.value, 0);
  ctx.clearRect(0, 0, width, height);
  if (total <= 0) {
    ctx.fillStyle = '#4a5a50';
    ctx.font = '15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No spending yet this month.', width / 2, height / 2);
    return;
  }
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 12;
  const inner = outer * 0.62;
  let angle = -Math.PI / 2;
  for (const slice of slices) {
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#1d2b23';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('$' + Math.round(total).toLocaleString('en-US'), cx, cy - 2);
  ctx.fillStyle = '#4a5a50';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('spent', cx, cy + 18);
}

// Monthly bars. points: [{label, spent, income}]. Draws spent bars with an
// income tick above each month so the household sees the gap at a glance.
export function drawMonthBars(canvas, points) {
  const { ctx, width, height } = setupCanvas(canvas, 240);
  ctx.clearRect(0, 0, width, height);
  if (!points.length) {
    ctx.fillStyle = '#4a5a50';
    ctx.font = '15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No months to compare yet.', width / 2, height / 2);
    return;
  }
  const padLeft = 8;
  const padRight = 8;
  const padTop = 26;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const max = Math.max(...points.map((p) => Math.max(p.spent, p.income)), 1);
  const slot = plotW / points.length;
  const barW = Math.min(44, slot * 0.55);
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const x = padLeft + slot * i + slot / 2;
    const barH = (p.spent / max) * plotH;
    const y = padTop + (plotH - barH);
    ctx.fillStyle = '#1e6b4a';
    ctx.beginPath();
    ctx.roundRect(x - barW / 2, y, barW, barH, [4, 4, 0, 0]);
    ctx.fill();
    // Income tick: a short amber line at the income level.
    const iy = padTop + plotH - (p.income / max) * plotH;
    ctx.strokeStyle = '#c98a1b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - barW / 2 - 4, iy);
    ctx.lineTo(x + barW / 2 + 4, iy);
    ctx.stroke();
    ctx.fillStyle = '#1d2b23';
    ctx.fillText('$' + Math.round(p.spent).toLocaleString('en-US'), x, y - 6);
    ctx.fillStyle = '#4a5a50';
    ctx.fillText(p.label, x, height - 8);
  }
  ctx.fillStyle = '#4a5a50';
  ctx.textAlign = 'left';
  ctx.fillText('■ Spent', padLeft, 14);
  ctx.fillStyle = '#c98a1b';
  ctx.fillText('— Income level', padLeft + 62, 14);
}
