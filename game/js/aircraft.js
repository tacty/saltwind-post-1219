'use strict';
/* The Saltwind mail plane, drawn as a detailed chase-view vector aircraft. */
function drawAircraft(ctx, state, time) {
  const cx = 640 + state.roll * 34;
  const cy = 518 - state.pitch * 26 + Math.sin(time * 2.2) * 3;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(state.roll * 0.42);
  drawPropellerArc(ctx, time);
  drawWing(ctx, -1, state);
  drawWing(ctx, 1, state);
  drawFuselage(ctx, state, time);
  drawTail(ctx, state);
  drawMailLoad(ctx);
  drawNavigationLights(ctx, time);
  if (state.gear) drawLandingGear(ctx);
  ctx.restore();
  drawExhaust(ctx, cx, cy, state, time);
}
function drawPropellerArc(ctx, time) {
  ctx.save(); ctx.translate(0, -118);
  ctx.strokeStyle = 'rgba(240,248,250,.34)'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.ellipse(0, 0, 96, 25, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  ctx.strokeStyle = 'rgba(35,48,55,.5)'; ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    const a = time * 34 + i * Math.PI * 2 / 3;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 88, Math.sin(a) * 22 - 8); ctx.stroke();
  }
  ctx.restore();
}
function drawWing(ctx, side, state) {
  const tipX = side * 318, tipY = -34 + Math.abs(state.roll) * 10;
  const grad = ctx.createLinearGradient(0, 0, tipX, tipY);
  grad.addColorStop(0, '#f3e5c3'); grad.addColorStop(0.62, '#e4572e'); grad.addColorStop(1, '#b93c22');
  poly(ctx, [[side * 34, -48], [tipX, tipY], [side * 302, tipY + 42], [side * 42, 34]], grad);
  poly(ctx, [[side * 42, 18], [side * 302, tipY + 42], [side * 286, tipY + 58], [side * 48, 48]], '#8f2f1d');
  ctx.strokeStyle = 'rgba(90,35,24,.45)'; ctx.lineWidth = 2;
  for (let i = 1; i < 6; i++) {
    const x = side * (62 + i * 42);
    ctx.beginPath(); ctx.moveTo(x, -42 + i * 3); ctx.lineTo(x - side * 8, 30 + i * 2); ctx.stroke();
  }
  ctx.fillStyle = '#fff3d6'; ctx.font = '700 25px Georgia'; ctx.textAlign = 'center';
  ctx.save(); ctx.translate(side * 205, 8); ctx.rotate(side * -0.035);
  ctx.fillText(side < 0 ? 'SALT' : 'WIND', 0, 0); ctx.restore();
  // Roundel-style postmark on each wing.
  ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(side * 278, tipY + 24, 17, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#14707a'; ctx.beginPath(); ctx.arc(side * 278, tipY + 24, 9, 0, Math.PI * 2); ctx.fill();
}
function drawFuselage(ctx, state, time) {
  const body = ctx.createLinearGradient(-58, 0, 58, 0);
  body.addColorStop(0, '#b93c22'); body.addColorStop(0.28, '#f0dfbd');
  body.addColorStop(0.55, '#fff7e2'); body.addColorStop(1, '#c94f38');
  ctx.beginPath();
  ctx.moveTo(0, -142);
  ctx.bezierCurveTo(48, -128, 62, -62, 54, 28);
  ctx.bezierCurveTo(48, 92, 28, 142, 0, 154);
  ctx.bezierCurveTo(-28, 142, -48, 92, -54, 28);
  ctx.bezierCurveTo(-62, -62, -48, -128, 0, -142);
  ctx.fillStyle = body; ctx.fill();
  ctx.strokeStyle = 'rgba(90,35,24,.55)'; ctx.lineWidth = 3; ctx.stroke();
  // Engine cowling and spinner ahead of the canopy.
  ctx.beginPath(); ctx.ellipse(0, -122, 39, 27, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#14707a'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -132, 13, 17, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e8b34b'; ctx.fill();
  // Lit glass canopy with the pilot's silhouette.
  const glass = ctx.createLinearGradient(-34, -96, 34, -18);
  glass.addColorStop(0, '#bfe8ef'); glass.addColorStop(0.45, '#397d94'); glass.addColorStop(1, '#173d52');
  ctx.beginPath(); ctx.ellipse(0, -58, 35, 48, 0, 0, Math.PI * 2);
  ctx.fillStyle = glass; ctx.fill(); ctx.strokeStyle = '#102733'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -70, 14, 0, Math.PI * 2); ctx.fillStyle = '#2b211c'; ctx.fill();
  poly(ctx, [[-18, -38], [18, -38], [25, -12], [-25, -12]], '#274b5c');
  ctx.strokeStyle = 'rgba(255,255,255,.78)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-20, -88); ctx.quadraticCurveTo(-7, -98, 9, -94); ctx.stroke();
  ctx.strokeStyle = 'rgba(16,39,51,.65)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -104); ctx.lineTo(0, -14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-34, -58); ctx.lineTo(34, -58); ctx.stroke();
  // Fuselage stripe, registration and rivet line.
  poly(ctx, [[-52, 42], [52, 42], [46, 66], [-46, 66]], '#14707a');
  ctx.fillStyle = '#fff3d6'; ctx.font = '700 15px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('SP', -33, 60); ctx.fillText('27', 33, 60);
  ctx.fillStyle = 'rgba(90,35,24,.55)';
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(-42, -24 + i * 18, 2, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(42, -24 + i * 18, 2, 0, Math.PI * 2); ctx.fill(); }
}
function drawTail(ctx, state) {
  poly(ctx, [[-132, 104], [-28, 82], [-24, 118], [-112, 140]], '#e4572e');
  poly(ctx, [[132, 104], [28, 82], [24, 118], [112, 140]], '#e4572e');
  poly(ctx, [[-112, 140], [-24, 118], [-20, 132], [-96, 152]], '#8f2f1d');
  poly(ctx, [[112, 140], [24, 118], [20, 132], [96, 152]], '#8f2f1d');
  // Tall rudder with a postmark fin flash; it deflects as you bank.
  const rudder = state.roll * 18;
  poly(ctx, [[-13, 58], [4 + rudder, 6], [25 + rudder, 28], [22, 132], [-18, 132]], '#14707a');
  poly(ctx, [[-4 + rudder * 0.6, 34], [13 + rudder, 22], [19 + rudder, 58], [0, 72]], '#e8b34b');
  ctx.fillStyle = '#fff3d6'; ctx.font = '700 22px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('27', 5 + rudder * 0.5, 104);
}
function drawMailLoad(ctx) {
  for (const side of [-1, 1]) {
    ctx.save(); ctx.translate(side * 78, 58); ctx.rotate(side * 0.08);
    roundRect(ctx, -34, -24, 68, 48, 12); ctx.fillStyle = '#d9b878'; ctx.fill();
    ctx.strokeStyle = '#8a6a3b'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = '#8a4b32'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(34, 0); ctx.stroke();
    ctx.fillStyle = '#fff3d6'; ctx.fillRect(-15, -15, 30, 20);
    ctx.strokeStyle = '#c94f38'; ctx.lineWidth = 2; ctx.strokeRect(-15, -15, 30, 20);
    ctx.fillStyle = '#c94f38'; ctx.font = '700 11px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('POST', 0, -1);
    ctx.restore();
  }
}
function drawNavigationLights(ctx, time) {
  const blink = Math.sin(time * 7) > 0.35;
  const lights = [[-318, -18, '#ff3b30'], [318, -18, '#35e065'], [0, 150, '#ffffff']];
  for (const light of lights) {
    ctx.save(); ctx.shadowColor = light[2]; ctx.shadowBlur = blink ? 24 : 8;
    ctx.fillStyle = light[2]; ctx.beginPath(); ctx.arc(light[0], light[1], blink ? 7 : 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}
function drawLandingGear(ctx) {
  ctx.strokeStyle = '#26343d'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(side * 42, 58); ctx.lineTo(side * 76, 122); ctx.stroke();
    ctx.fillStyle = '#17242d'; ctx.beginPath(); ctx.ellipse(side * 82, 136, 17, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#cfd8dc'; ctx.beginPath(); ctx.arc(side * 82, 136, 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.beginPath(); ctx.moveTo(0, 128); ctx.lineTo(0, 158); ctx.stroke();
  ctx.fillStyle = '#17242d'; ctx.beginPath(); ctx.ellipse(0, 168, 11, 15, 0, 0, Math.PI * 2); ctx.fill();
}
function drawExhaust(ctx, cx, cy, state, time) {
  for (let i = 0; i < 22; i++) {
    const t = ((time * 1.7 + i / 22) % 1);
    const x = cx + Math.sin(i * 4.1) * (8 + t * 44) - state.roll * t * 90;
    const y = cy + 132 + t * 118;
    ctx.fillStyle = 'rgba(245,248,248,' + (0.24 * (1 - t)).toFixed(2) + ')';
    ctx.beginPath(); ctx.arc(x, y, 4 + t * 17, 0, Math.PI * 2); ctx.fill();
  }
  // Speed streaks at the wingtips when the throttle is high.
  if (state.speed > 138) {
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
      const x = cx + side * (300 + i * 28), y = cy - 8 + i * 24;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + side * 14, y + 58); ctx.stroke();
    }
  }
}
