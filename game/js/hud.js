'use strict';
/* HUD and lit cockpit instruments: altitude, speed and heading up front. */
function drawHud(ctx, state, time) {
  drawTopStrip(ctx, state);
  drawObjectiveCard(ctx, state);
  drawMinimap(ctx, state);
  drawInstrumentPanel(ctx, state, time);
  drawWarnings(ctx, state, time);
  if (state.message && time < state.messageUntil) drawMessage(ctx, state.message);
}
function panel(ctx, x, y, w, h, alpha) {
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  roundRect(ctx, x, y, w, h, 16);
  ctx.fillStyle = 'rgba(13,35,48,' + (alpha || 0.86) + ')'; ctx.fill();
  ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,220,150,.55)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.restore();
}
function drawTopStrip(ctx, state) {
  panel(ctx, 286, 16, 708, 82, 0.88);
  const items = [
    ['ALTITUDE', Math.round(state.altitude).toLocaleString('en-US') + ' FT'],
    ['AIRSPEED', Math.round(state.speed) + ' KT'],
    ['HEADING', String(Math.round(wrapHeading(state.heading))).padStart(3, '0') + '° ' + headingName(state.heading)]
  ];
  items.forEach((item, i) => {
    const x = 404 + i * 236;
    if (i) { ctx.strokeStyle = 'rgba(255,243,214,.28)'; ctx.beginPath(); ctx.moveTo(x - 118, 30); ctx.lineTo(x - 118, 84); ctx.stroke(); }
    ctx.fillStyle = '#e8b34b'; ctx.font = '700 15px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(item[0], x, 42);
    ctx.fillStyle = '#fff7e2'; ctx.font = '700 37px Georgia';
    ctx.fillText(item[1], x, 82);
  });
  // Heading tape under the numbers.
  ctx.save(); ctx.beginPath(); ctx.rect(330, 88, 620, 8); ctx.clip();
  ctx.fillStyle = 'rgba(255,243,214,.75)';
  for (let d = -60; d <= 60; d += 10) {
    const x = 640 + d * 4.6 - (wrapHeading(state.heading) % 10) * 4.6;
    ctx.fillRect(x, d % 30 === 0 ? 88 : 92, 2, d % 30 === 0 ? 8 : 4);
  }
  ctx.restore();
  ctx.fillStyle = '#e4572e'; poly(ctx, [[632, 86], [648, 86], [640, 98]], '#e4572e');
}
function drawObjectiveCard(ctx, state) {
  panel(ctx, 18, 16, 248, 196, 0.84);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e8b34b'; ctx.font = '700 16px Georgia';
  ctx.fillText('SALTWIND POST', 38, 46);
  ctx.fillStyle = '#fff7e2'; ctx.font = '700 25px Georgia';
  ctx.fillText(state.ringIndex < ROUTE.length - 1 ? 'Fly the rings' : 'Land on 27', 38, 78);
  ctx.font = '17px Georgia'; ctx.fillStyle = '#dcebf0';
  const target = ROUTE[state.ringIndex];
  ctx.fillText('Next: ' + target.name, 38, 106);
  ctx.fillText('Target ' + target.altitude + ' ft · ' + String(target.heading).padStart(3, '0') + '°', 38, 131);
  // Route pips: cleared rings fill gold.
  ROUTE.forEach((stop, i) => {
    const x = 48 + i * 42, y = 162;
    ctx.beginPath(); ctx.arc(x, y, i === state.ringIndex ? 14 : 11, 0, Math.PI * 2);
    ctx.fillStyle = i < state.ringIndex ? '#e8b34b' : (i === state.ringIndex ? '#e4572e' : 'rgba(255,243,214,.22)');
    ctx.fill(); ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#102733'; ctx.font = '700 13px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(i === ROUTE.length - 1 ? '⌂' : String(i + 1), x, y + 5); ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#fff7e2'; ctx.font = '700 18px Georgia';
  ctx.fillText('Score ' + state.score, 38, 216 - 28);
}
function drawMinimap(ctx, state) {
  panel(ctx, 1014, 16, 248, 176, 0.84);
  ctx.save(); roundRect(ctx, 1030, 32, 216, 118, 12); ctx.clip();
  ctx.fillStyle = '#1b7f8e'; ctx.fillRect(1030, 32, 216, 118);
  poly(ctx, [[1125, 32], [1246, 32], [1246, 150], [1160, 150], [1138, 96]], '#5d9455');
  poly(ctx, [[1125, 32], [1142, 32], [1152, 96], [1174, 150], [1160, 150], [1138, 96]], '#e9cf9a');
  ctx.strokeStyle = 'rgba(255,243,214,.85)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
  ctx.beginPath();
  const stops = [[1072, 122], [1108, 94], [1152, 70], [1188, 92], [1208, 126]];
  stops.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
  ctx.stroke(); ctx.setLineDash([]);
  stops.forEach((p, i) => {
    ctx.beginPath(); ctx.arc(p[0], p[1], i === state.ringIndex ? 8 : 6, 0, Math.PI * 2);
    ctx.fillStyle = i < state.ringIndex ? '#e8b34b' : (i === state.ringIndex ? '#e4572e' : '#fff3d6'); ctx.fill();
  });
  // Aircraft arrow rotates with heading.
  const ax = stops[Math.min(state.ringIndex, 4)][0] - 22, ay = stops[Math.min(state.ringIndex, 4)][1] + 14;
  ctx.save(); ctx.translate(ax, ay); ctx.rotate(wrapHeading(state.heading) * Math.PI / 180);
  poly(ctx, [[0, -13], [8, 10], [0, 5], [-8, 10]], '#fff7e2'); ctx.restore();
  ctx.restore();
  ctx.fillStyle = '#dcebf0'; ctx.font = '700 15px Georgia'; ctx.textAlign = 'left';
  ctx.fillText('COASTAL ROUTE', 1032, 172);
  ctx.textAlign = 'right'; ctx.fillStyle = '#e8b34b';
  ctx.fillText(formatTime(state.elapsed), 1244, 172); ctx.textAlign = 'left';
}
function formatTime(seconds) {
  const m = Math.floor(seconds / 60), s = Math.floor(seconds % 60);
  return m + ':' + String(s).padStart(2, '0');
}
function drawInstrumentPanel(ctx, state, time) {
  const grad = ctx.createLinearGradient(0, 678, 0, 800);
  grad.addColorStop(0, '#294653'); grad.addColorStop(0.12, '#162f3d'); grad.addColorStop(1, '#0a1d29');
  ctx.fillStyle = grad; ctx.fillRect(0, 678, VIEW.width, 122);
  ctx.fillStyle = '#e8b34b'; ctx.fillRect(0, 678, VIEW.width, 3);
  drawGauge(ctx, 92, 740, 46, 'SPEED', state.speed / LIMITS.maxSpeed, Math.round(state.speed) + ' kt');
  drawAttitude(ctx, 218, 740, 46, state);
  drawGauge(ctx, 344, 740, 46, 'ALT', state.altitude / LIMITS.maxAltitude, Math.round(state.altitude) + ' ft');
  drawCompass(ctx, 470, 740, 46, state);
  drawGauge(ctx, 596, 740, 46, 'CLIMB', clamp(0.5 + state.verticalSpeed / 2400, 0, 1), (state.verticalSpeed >= 0 ? '+' : '') + Math.round(state.verticalSpeed));
  drawThrottleAndFuel(ctx, state);
  drawChecklist(ctx, state);
  drawControlHints(ctx);
}
function gaugeFace(ctx, x, y, r, label) {
  ctx.save(); ctx.shadowColor = 'rgba(255,205,105,.45)'; ctx.shadowBlur = 13;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = '#f7ecd2'; ctx.fill();
  ctx.restore();
  ctx.lineWidth = 5; ctx.strokeStyle = '#0d222f'; ctx.stroke();
  ctx.lineWidth = 2; ctx.strokeStyle = '#c99b45';
  ctx.beginPath(); ctx.arc(x, y, r - 5, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + i / 10 * Math.PI * 1.5;
    ctx.strokeStyle = i > 8 ? '#c0392b' : '#33424c'; ctx.lineWidth = i % 5 === 0 ? 3 : 1.6;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r - 13), y + Math.sin(a) * (r - 13));
    ctx.lineTo(x + Math.cos(a) * (r - 7), y + Math.sin(a) * (r - 7)); ctx.stroke();
  }
  ctx.fillStyle = '#5a4632'; ctx.font = '700 12px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(label, x, y + r - 13);
}
function drawGauge(ctx, x, y, r, label, fraction, value) {
  gaugeFace(ctx, x, y, r, label);
  const a = Math.PI * 0.75 + clamp(fraction, 0, 1) * Math.PI * 1.5;
  ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * (r - 15), y + Math.sin(a) * (r - 15)); ctx.stroke();
  ctx.fillStyle = '#102733'; ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
  ctx.font = '700 15px Georgia'; ctx.fillText(value, x, y + 24);
}
function drawAttitude(ctx, x, y, r, state) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  ctx.translate(x, y); ctx.rotate(-state.roll * 0.7); ctx.translate(0, state.pitch * 22);
  ctx.fillStyle = '#5f9db8'; ctx.fillRect(-r - 8, -r - 30, (r + 8) * 2, r + 30);
  ctx.fillStyle = '#7a5b3a'; ctx.fillRect(-r - 8, 0, (r + 8) * 2, r + 30);
  ctx.strokeStyle = '#fff7e2'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
  ctx.restore();
  ctx.lineWidth = 5; ctx.strokeStyle = '#0d222f';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#e8b34b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 28, y); ctx.lineTo(x - 9, y); ctx.lineTo(x, y + 7); ctx.lineTo(x + 9, y); ctx.lineTo(x + 28, y); ctx.stroke();
  ctx.fillStyle = '#fff7e2'; ctx.font = '700 12px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('ATTITUDE', x, y + r - 8);
}
function drawCompass(ctx, x, y, r, state) {
  gaugeFace(ctx, x, y, r, 'HEADING');
  const points = [['N', 0], ['E', 90], ['S', 180], ['W', 270]];
  ctx.font = '700 16px Georgia'; ctx.textAlign = 'center';
  for (const p of points) {
    const a = (p[1] - state.heading - 90) * Math.PI / 180;
    ctx.fillStyle = p[0] === 'N' ? '#c0392b' : '#33424c';
    ctx.fillText(p[0], x + Math.cos(a) * (r - 20), y + Math.sin(a) * (r - 20) + 6);
  }
  poly(ctx, [[x, y - r + 8], [x - 7, y - r + 22], [x + 7, y - r + 22]], '#e4572e');
  ctx.fillStyle = '#102733'; ctx.font = '700 16px Georgia';
  ctx.fillText(String(Math.round(wrapHeading(state.heading))).padStart(3, '0') + '°', x, y + 24);
}
function drawThrottleAndFuel(ctx, state) {
  const x = 676;
  ctx.textAlign = 'left'; ctx.fillStyle = '#e8b34b'; ctx.font = '700 14px Georgia';
  ctx.fillText('THROTTLE', x, 716); ctx.fillText('FUEL', x, 758);
  for (const row of [[724, state.throttle, '#e4572e'], [766, state.fuel / 100, '#35b6a0']]) {
    roundRect(ctx, x, row[0], 150, 15, 7); ctx.fillStyle = 'rgba(255,243,214,.18)'; ctx.fill();
    roundRect(ctx, x, row[0], Math.max(12, 150 * clamp(row[1], 0, 1)), 15, 7); ctx.fillStyle = row[2]; ctx.fill();
  }
  ctx.fillStyle = '#fff7e2'; ctx.font = '700 16px Georgia';
  ctx.fillText(Math.round(state.throttle * 100) + '%', x + 160, 737);
  ctx.fillText(Math.round(state.fuel) + '%', x + 160, 779);
}
function drawChecklist(ctx, state) {
  const x = 884;
  ctx.textAlign = 'left'; ctx.fillStyle = '#e8b34b'; ctx.font = '700 14px Georgia';
  ctx.fillText('LANDING CHECK', x, 710);
  const finalLeg = state.ringIndex >= ROUTE.length - 1;
  const checks = [
    ['Gear down', state.gear], ['Speed under 105 kt', state.speed < 105],
    ['Altitude under 700 ft', state.altitude < 700], ['On final leg', finalLeg]
  ];
  ctx.font = '16px Georgia';
  checks.forEach((check, i) => {
    const y = 734 + i * 17;
    ctx.fillStyle = check[1] ? '#65d68a' : 'rgba(255,243,214,.48)';
    ctx.fillText(check[1] ? '✓' : '○', x, y);
    ctx.fillStyle = check[1] ? '#fff7e2' : 'rgba(255,243,214,.62)';
    ctx.fillText(check[0], x + 24, y);
  });
}
function drawControlHints(ctx) {
  ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(220,235,240,.78)'; ctx.font = '15px Georgia';
  ctx.fillText('Arrows / WASD fly · Shift throttle', 1258, 722);
  ctx.fillText('G gear · P pause · R restart', 1258, 746);
  ctx.fillStyle = stateGearColor(); ctx.font = '700 16px Georgia';
  function stateGearColor() { return '#e8b34b'; }
  ctx.fillText('Mouse steers gently', 1258, 770);
}
function drawWarnings(ctx, state, time) {
  const warnings = [];
  if (state.speed < LIMITS.stallSpeed + 8 && state.phase === 'fly') warnings.push('STALL — NOSE DOWN / ADD POWER');
  if (state.altitude < 420 && !state.gear && state.phase === 'fly') warnings.push('GEAR UP — PRESS G');
  if (state.fuel < 22 && state.phase === 'fly') warnings.push('LOW FUEL');
  warnings.forEach((warning, i) => {
    if (Math.sin(time * 7 + i) < -0.45) return;
    panel(ctx, 452, 112 + i * 44, 376, 36, 0.9);
    ctx.fillStyle = '#ffd166'; ctx.font = '700 18px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('⚠ ' + warning, 640, 136 + i * 44);
  });
}
function drawMessage(ctx, message) {
  panel(ctx, 430, 196, 420, 54, 0.9);
  ctx.fillStyle = '#fff7e2'; ctx.font = '700 25px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(message, 640, 231);
}
function drawTitle(ctx, state, time) {
  ctx.fillStyle = 'rgba(7,24,38,.34)'; ctx.fillRect(0, 0, VIEW.width, 678);
  panel(ctx, 318, 128, 644, 410, 0.9);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8b34b'; ctx.font = '700 20px Georgia';
  ctx.fillText('✉  COASTAL MAIL ROUTE  ✉', 640, 182);
  ctx.fillStyle = '#fff7e2'; ctx.font = '700 74px Georgia';
  ctx.fillText('Saltwind Post', 640, 258);
  ctx.font = 'italic 27px Georgia'; ctx.fillStyle = '#dcebf0';
  ctx.fillText('Thread four golden rings over the coast,', 640, 306);
  ctx.fillText('then bring the mail home to Runway 27.', 640, 342);
  ctx.font = '19px Georgia'; ctx.fillStyle = '#fff3d6';
  CONTROLS.slice(0, 4).forEach((row, i) => {
    ctx.textAlign = 'right'; ctx.fillText(row[0], 610, 392 + i * 27);
    ctx.textAlign = 'left'; ctx.fillStyle = '#dcebf0'; ctx.fillText(row[1], 632, 392 + i * 27);
    ctx.fillStyle = '#fff3d6';
  });
  ctx.textAlign = 'center';
  const pulse = 0.72 + Math.sin(time * 4) * 0.28;
  ctx.fillStyle = 'rgba(232,179,75,' + pulse.toFixed(2) + ')';
  roundRect(ctx, 492, 484, 296, 42, 21); ctx.fill();
  ctx.fillStyle = '#102733'; ctx.font = '700 22px Georgia';
  ctx.fillText('PRESS ENTER TO FLY', 640, 512);
}
function drawEndCard(ctx, state) {
  ctx.fillStyle = 'rgba(7,24,38,.42)'; ctx.fillRect(0, 0, VIEW.width, 678);
  panel(ctx, 356, 150, 568, 372, 0.92);
  ctx.textAlign = 'center';
  const won = state.phase === 'landed';
  ctx.fillStyle = won ? '#65d68a' : '#ff8a70'; ctx.font = '700 58px Georgia';
  ctx.fillText(won ? 'Mail delivered!' : 'Rough arrival', 640, 232);
  ctx.fillStyle = '#fff7e2'; ctx.font = '24px Georgia';
  ctx.fillText(won ? 'A smooth touchdown on Runway 27.' : state.endReason, 640, 282);
  ctx.font = '21px Georgia'; ctx.fillStyle = '#dcebf0';
  const rows = [
    ['Rings cleared', state.ringsCleared + ' / 4'], ['Flight time', formatTime(state.elapsed)],
    ['Fuel remaining', Math.round(state.fuel) + '%'], ['Final score', String(state.score)]
  ];
  rows.forEach((row, i) => {
    ctx.textAlign = 'left'; ctx.fillText(row[0], 470, 340 + i * 36);
    ctx.textAlign = 'right'; ctx.fillStyle = '#e8b34b'; ctx.font = '700 23px Georgia';
    ctx.fillText(row[1], 810, 340 + i * 36);
    ctx.fillStyle = '#dcebf0'; ctx.font = '21px Georgia';
  });
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff7e2'; ctx.font = '700 22px Georgia';
  ctx.fillText('PRESS R TO FLY AGAIN', 640, 500);
}
