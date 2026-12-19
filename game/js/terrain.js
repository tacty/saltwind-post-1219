'use strict';
/* Procedural coastal terrain: sky, sea, headlands, town, runway and rings. */
function poly(ctx, points, fill) {
  ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function drawSky(ctx, state, time) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.horizon + 90);
  g.addColorStop(0, '#315f86'); g.addColorStop(0.42, '#7fb0c4');
  g.addColorStop(0.78, '#f2c98a'); g.addColorStop(1, '#f7dfae');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.width, VIEW.horizon + 90);
  const sunX = 1035 - state.roll * 90, sunY = 128 + state.pitch * 34;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 150);
  glow.addColorStop(0, 'rgba(255,244,190,.95)'); glow.addColorStop(0.22, 'rgba(255,205,105,.55)');
  glow.addColorStop(1, 'rgba(255,205,105,0)');
  ctx.fillStyle = glow; ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fillStyle = '#fff0bd'; ctx.fill();
  for (let i = 0; i < 17; i++) {
    const drift = (time * (3 + seeded(i) * 5) + seeded(i + 40) * 1500) % 1500 - 110;
    const y = 42 + seeded(i + 80) * 205 + state.pitch * 18;
    const s = 0.55 + seeded(i + 9) * 1.25;
    drawCloud(ctx, drift - state.roll * 70, y, s, 0.5 + seeded(i + 3) * 0.42);
  }
  drawBirds(ctx, time);
}
function drawCloud(ctx, x, y, s, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = PALETTE.cloud;
  const blobs = [[0, 0, 48, 20], [-42, 7, 36, 15], [42, 8, 40, 16], [8, -14, 34, 18]];
  for (const b of blobs) { ctx.beginPath(); ctx.ellipse(x + b[0] * s, y + b[1] * s, b[2] * s, b[3] * s, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = 'rgba(232,164,105,.35)';
  ctx.beginPath(); ctx.ellipse(x + 8 * s, y + 15 * s, 58 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function drawBirds(ctx, time) {
  ctx.strokeStyle = 'rgba(25,48,63,.72)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const x = 150 + i * 46 + Math.sin(time * 0.7 + i) * 8;
    const y = 112 + (i % 3) * 22 + Math.cos(time + i * 1.7) * 5;
    const flap = Math.sin(time * 6 + i * 2) * 5;
    ctx.beginPath(); ctx.moveTo(x - 11, y + flap); ctx.quadraticCurveTo(x - 3, y - 5, x, y);
    ctx.quadraticCurveTo(x + 4, y - 5, x + 12, y + flap); ctx.stroke();
  }
}
function ridge(ctx, baseY, amp, color, phase, roll) {
  ctx.beginPath(); ctx.moveTo(-40, baseY + 80);
  for (let x = -40; x <= 1320; x += 55) {
    const y = baseY - Math.abs(Math.sin(x * 0.008 + phase)) * amp - seeded(x + phase * 10) * amp * 0.35 + roll * (x - 640) * 0.025;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(1320, baseY + 90); ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}
function drawTerrain(ctx, state, time) {
  const horizon = VIEW.horizon + state.pitch * 42;
  ridge(ctx, horizon - 18, 92, '#5d7f8d', 1.4, state.roll);
  ridge(ctx, horizon + 8, 64, '#426f68', 4.1, state.roll);
  // Sea fills the lower world; the coast cuts diagonally through it.
  const sea = ctx.createLinearGradient(0, horizon, 0, 800);
  sea.addColorStop(0, '#65aeb4'); sea.addColorStop(0.35, PALETTE.sea); sea.addColorStop(1, PALETTE.deepSea);
  ctx.fillStyle = sea; ctx.fillRect(0, horizon, VIEW.width, 800 - horizon);
  const coastShift = -state.roll * 130 + Math.sin(state.heading * Math.PI / 180) * 45;
  poly(ctx, [[470 + coastShift, horizon], [1280, horizon], [1280, 800], [735 + coastShift, 800], [585 + coastShift, 590], [520 + coastShift, 455]], PALETTE.grass);
  poly(ctx, [[470 + coastShift, horizon], [545 + coastShift, horizon], [585 + coastShift, 455], [650 + coastShift, 590], [800 + coastShift, 800], [735 + coastShift, 800], [585 + coastShift, 590], [520 + coastShift, 455]], PALETTE.sand);
  drawFields(ctx, state, horizon, coastShift);
  drawSeaSparkle(ctx, state, time, horizon);
  drawIsland(ctx, 205 - state.roll * 60, horizon + 86, 1.05);
  drawIsland(ctx, 355 - state.roll * 80, horizon + 178, 1.55);
  drawLighthouse(ctx, 565 + coastShift, horizon + 118);
  drawTown(ctx, state, horizon, coastShift);
  drawRoad(ctx, horizon, coastShift);
  drawRunway(ctx, state, horizon);
}
function drawFields(ctx, state, horizon, shift) {
  const rows = 9;
  for (let i = 0; i < rows; i++) {
    const t0 = i / rows, t1 = (i + 1) / rows;
    const y0 = horizon + Math.pow(t0, 1.7) * 470, y1 = horizon + Math.pow(t1, 1.7) * 470;
    const left0 = lerp(500 + shift, 760 + shift, t0), left1 = lerp(500 + shift, 760 + shift, t1);
    const colors = ['#6da35c', '#87ad55', '#4f8757', '#c9b96d', '#5d9455'];
    for (let j = 0; j < 4; j++) {
      const x0 = lerp(left0, 1300, j / 4), x1 = lerp(left0, 1300, (j + 1) / 4);
      const x2 = lerp(left1, 1320, (j + 1) / 4), x3 = lerp(left1, 1320, j / 4);
      if ((i + j) % 2 === 0) poly(ctx, [[x0, y0], [x1, y0], [x2, y1], [x3, y1]], colors[(i * 2 + j) % colors.length]);
    }
    ctx.strokeStyle = 'rgba(43,83,54,.35)'; ctx.lineWidth = 1 + t0 * 2;
    ctx.beginPath(); ctx.moveTo(left0, y0); ctx.lineTo(1280, y0); ctx.stroke();
  }
  // Tree clusters as dark commas scattered over the fields.
  for (let i = 0; i < 90; i++) {
    const t = seeded(i + 200), x = lerp(560 + shift, 1260, seeded(i + 300));
    const y = horizon + 24 + Math.pow(t, 1.6) * 420, r = 2 + t * 8;
    ctx.fillStyle = i % 3 ? '#2f6545' : '#7d9b45';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}
function drawSeaSparkle(ctx, state, time, horizon) {
  ctx.lineCap = 'round';
  for (let i = 0; i < 130; i++) {
    const t = seeded(i + 500), y = horizon + 14 + Math.pow(t, 1.55) * 430;
    const maxX = lerp(500, 720, t) - state.roll * 90;
    const x = seeded(i + 600) * maxX;
    const w = 5 + t * 34, shimmer = 0.18 + 0.5 * Math.abs(Math.sin(time * 2 + i));
    ctx.strokeStyle = 'rgba(255,240,190,' + shimmer.toFixed(2) + ')';
    ctx.lineWidth = 1 + t * 2.4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  }
  // A little mail boat leaving a wake.
  const bx = 270, by = horizon + 238;
  poly(ctx, [[bx - 34, by], [bx + 38, by], [bx + 24, by + 13], [bx - 20, by + 13]], '#8a4b32');
  ctx.fillStyle = '#fff3d6'; ctx.fillRect(bx - 8, by - 18, 24, 18);
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(bx - 38, by + 10); ctx.quadraticCurveTo(bx - 105, by + 22, bx - 155, by + 8); ctx.stroke();
}
function drawIsland(ctx, x, y, s) {
  poly(ctx, [[x - 95 * s, y + 18 * s], [x - 45 * s, y - 28 * s], [x + 8 * s, y - 46 * s], [x + 72 * s, y - 18 * s], [x + 102 * s, y + 18 * s]], '#477a5c');
  poly(ctx, [[x - 95 * s, y + 18 * s], [x + 102 * s, y + 18 * s], [x + 82 * s, y + 30 * s], [x - 70 * s, y + 30 * s]], PALETTE.sand);
  ctx.fillStyle = '#2f6545';
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(x - 55 * s + i * 14 * s, y - 18 * s + seeded(i + x) * 18 * s, 7 * s, 0, Math.PI * 2); ctx.fill(); }
}
function drawLighthouse(ctx, x, y) {
  poly(ctx, [[x - 42, y + 58], [x - 12, y + 18], [x + 34, y + 20], [x + 52, y + 58]], '#5c5a63');
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#f4ead2' : '#c94f38'; ctx.fillRect(x - 11 + i, y - 58 + i * 15, 24 - i * 2, 15); }
  ctx.fillStyle = '#20313d'; ctx.fillRect(x - 13, y - 72, 28, 15);
  ctx.fillStyle = '#ffe58a'; ctx.fillRect(x - 7, y - 69, 14, 9);
  const beam = ctx.createLinearGradient(x, y - 64, x - 230, y - 92);
  beam.addColorStop(0, 'rgba(255,229,138,.55)'); beam.addColorStop(1, 'rgba(255,229,138,0)');
  poly(ctx, [[x - 8, y - 68], [x - 238, y - 104], [x - 238, y - 38]], beam);
}
function drawTown(ctx, state, horizon, shift) {
  for (let i = 0; i < 34; i++) {
    const t = seeded(i + 700), x = 760 + shift + seeded(i + 800) * 430;
    const y = horizon + 62 + Math.pow(t, 1.5) * 245, w = 12 + t * 30, h = 9 + t * 22;
    ctx.fillStyle = ['#f0dfbd', '#e8c9a0', '#d9e2d5', '#f3e7cf'][i % 4];
    ctx.fillRect(x, y - h, w, h);
    poly(ctx, [[x - 2, y - h], [x + w / 2, y - h - h * 0.55], [x + w + 2, y - h]], i % 3 ? '#9b4a35' : '#596b72');
    ctx.fillStyle = 'rgba(255,220,120,.9)';
    if (t > 0.35) ctx.fillRect(x + w * 0.25, y - h * 0.62, Math.max(2, w * 0.16), Math.max(2, h * 0.22));
  }
}
function drawRoad(ctx, horizon, shift) {
  ctx.strokeStyle = '#d8c493'; ctx.lineCap = 'round';
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(640 + shift, horizon + 28);
  ctx.bezierCurveTo(760 + shift, horizon + 130, 700 + shift, horizon + 265, 880 + shift, 800); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 1.6; ctx.setLineDash([12, 14]);
  ctx.beginPath(); ctx.moveTo(640 + shift, horizon + 28);
  ctx.bezierCurveTo(760 + shift, horizon + 130, 700 + shift, horizon + 265, 880 + shift, 800); ctx.stroke();
  ctx.setLineDash([]);
}
function drawRunway(ctx, state, horizon) {
  const finalApproach = state.ringIndex >= ROUTE.length - 1;
  const scale = finalApproach ? 1.55 : 0.82;
  const cx = (finalApproach ? 642 : 900) - state.roll * 55;
  const topY = horizon + (finalApproach ? 92 : 128), bottomY = finalApproach ? 724 : 618;
  const topW = 34 * scale, bottomW = 132 * scale;
  poly(ctx, [[cx - topW, topY], [cx + topW, topY], [cx + bottomW, bottomY], [cx - bottomW, bottomY]], '#39434a');
  poly(ctx, [[cx - topW - 7, topY], [cx - topW, topY], [cx - bottomW, bottomY], [cx - bottomW - 18, bottomY]], '#e9cf9a');
  poly(ctx, [[cx + topW, topY], [cx + topW + 7, topY], [cx + bottomW + 18, bottomY], [cx + bottomW, bottomY]], '#e9cf9a');
  ctx.fillStyle = '#f7f2df';
  for (let i = 0; i < 7; i++) {
    const t = i / 7, y = lerp(topY + 18, bottomY - 34, Math.pow(t, 1.25));
    const w = lerp(3, 13, t) * scale, h = lerp(8, 34, t) * scale;
    ctx.fillRect(cx - w / 2, y, w, h);
  }
  ctx.font = '700 ' + Math.round(25 * scale) + 'px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('27', cx, bottomY - 12 * scale);
  for (let i = 0; i < 8; i++) {
    const t = i / 7, y = lerp(topY, bottomY, Math.pow(t, 1.2));
    const w = lerp(topW + 12, bottomW + 24, t);
    ctx.fillStyle = i % 2 ? '#ffd166' : '#fff3d6';
    ctx.beginPath(); ctx.arc(cx - w, y, 2.5 + t * 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + w, y, 2.5 + t * 3.5, 0, Math.PI * 2); ctx.fill();
  }
  // Threshold chevrons and a windsock beside the strip.
  ctx.strokeStyle = '#f7f2df'; ctx.lineWidth = 4 * scale;
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(cx + side * bottomW * 0.72, bottomY - 42 * scale);
    ctx.lineTo(cx + side * bottomW * 0.38, bottomY - 70 * scale); ctx.stroke();
  }
  const wx = cx + bottomW + 54 * scale, wy = bottomY - 88 * scale;
  ctx.strokeStyle = '#e8e2d0'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(wx, wy + 62 * scale); ctx.lineTo(wx, wy); ctx.stroke();
  poly(ctx, [[wx, wy], [wx + 46 * scale, wy + 8 * scale], [wx, wy + 18 * scale]], '#e4572e');
}
function drawTargetRing(ctx, state, time) {
  if (state.ringIndex >= ROUTE.length - 1 && state.phase === 'fly') return;
  const target = ROUTE[state.ringIndex];
  const cx = 640 + target.offsetX - state.bankOffset;
  const cy = 300 + target.offsetY - state.climbOffset;
  const pulse = 1 + Math.sin(time * 4) * 0.025;
  const rx = 118 * pulse, ry = 104 * pulse;
  ctx.save();
  ctx.shadowColor = 'rgba(255,190,70,.95)'; ctx.shadowBlur = 26;
  ctx.strokeStyle = '#ffcf5c'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, state.roll * 0.18, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0; ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 3;
  ctx.setLineDash([16, 12]); ctx.lineDashOffset = -time * 42;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx - 11, ry - 11, state.roll * 0.18, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2 + time * 0.5;
    ctx.fillStyle = i % 2 ? '#e4572e' : '#fff3d6';
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(16,39,51,.82)';
  roundRect(ctx, cx - 92, cy - ry - 48, 184, 34, 17); ctx.fill();
  ctx.fillStyle = '#fff3d6'; ctx.font = '700 19px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(target.name.toUpperCase(), cx, cy - ry - 25);
  ctx.restore();
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
