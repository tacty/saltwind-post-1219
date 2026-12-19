'use strict';
/* Saltwind Post main loop: flight model, ring route and landing judgement. */
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const keys = new Set();
let mouseRoll = 0, mousePitch = 0, lastStamp = performance.now();

function freshState() {
  return {
    phase: 'title', heading: 42, altitude: 1450, speed: 132, throttle: 0.68,
    roll: 0.12, pitch: 0.05, verticalSpeed: 240, fuel: 100, elapsed: 0,
    ringIndex: 0, ringsCleared: 0, score: 0, distance: 0.18, gear: false,
    bankOffset: 0, climbOffset: 0, message: '', messageUntil: 0, endReason: '',
    paused: false, warnedAt: 0
  };
}
let state = freshState();

function applyShotPreset(name) {
  const presets = {
    cover: { phase: 'fly', ringIndex: 0, ringsCleared: 0, score: 0, heading: 42, altitude: 1450, speed: 142, throttle: 0.72, roll: 0.18, pitch: 0.08, verticalSpeed: 310, fuel: 91, elapsed: 74, gear: false },
    coast: { phase: 'fly', ringIndex: 2, ringsCleared: 2, score: 540, heading: 96, altitude: 1720, speed: 128, throttle: 0.64, roll: -0.5, pitch: 0.14, verticalSpeed: 520, fuel: 76, elapsed: 168, gear: false },
    title: { phase: 'title', ringIndex: 0, ringsCleared: 0, score: 0, heading: 42, altitude: 1450, speed: 132, throttle: 0.68, roll: 0.1, pitch: 0.04, verticalSpeed: 220, fuel: 100, elapsed: 0, gear: false },
    landing: { phase: 'fly', ringIndex: 4, ringsCleared: 4, score: 1080, heading: 270, altitude: 340, speed: 92, throttle: 0.34, roll: 0.04, pitch: -0.07, verticalSpeed: -420, fuel: 48, elapsed: 286, gear: true }
  };
  Object.assign(state, presets[name] || presets.cover);
  syncTargetOffsets();
  if (name === 'landing') { state.message = 'Final approach — Runway 27'; state.messageUntil = 999; }
}
function headingError(target) {
  let diff = wrapHeading(state.heading) - target;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return diff;
}
function syncTargetOffsets() {
  const target = ROUTE[state.ringIndex];
  state.bankOffset = clamp(headingError(target.heading) * 5.2, -190, 190);
  state.climbOffset = clamp((state.altitude - target.altitude) * 0.14, -105, 105);
}
function say(message, seconds) {
  state.message = message;
  state.messageUntil = performance.now() / 1000 + (seconds || 2.6);
}
function startFlight() {
  const keepShot = state.phase;
  state = freshState();
  state.phase = 'fly';
  say('Harbour Ring ahead — hold 1,450 ft', 3);
  Sound.start();
  return keepShot;
}
function finish(won, reason) {
  state.phase = won ? 'landed' : 'crashed';
  state.endReason = reason || '';
  if (won) {
    state.score += 400 + Math.round(state.fuel * 3) + Math.max(0, 300 - Math.round(state.elapsed));
    Sound.touchdown();
  }
}
function judgeArrival() {
  const target = ROUTE[state.ringIndex];
  const headingOk = Math.abs(headingError(target.heading)) <= 20;
  const altitudeOk = Math.abs(state.altitude - target.altitude) <= 300;
  if (state.ringIndex < ROUTE.length - 1) {
    if (headingOk && altitudeOk) {
      state.ringsCleared++;
      state.score += 250 + Math.max(0, 80 - Math.round(Math.abs(state.altitude - target.altitude) / 5));
      Sound.ring();
      state.ringIndex++;
      state.distance = 0;
      const next = ROUTE[state.ringIndex];
      say(state.ringIndex < ROUTE.length - 1
        ? 'Ring cleared! Next: ' + next.name
        : 'All rings cleared — land on Runway 27', 3.2);
    } else {
      state.distance = 0.25;
      state.score = Math.max(0, state.score - 40);
      say('Missed the ring — circle back and line up', 3);
      Sound.warning();
    }
    return;
  }
  const slowEnough = state.speed <= 112;
  const lowEnough = state.altitude <= 620;
  if (headingOk && slowEnough && lowEnough && state.gear) {
    finish(true);
  } else {
    state.distance = 0.2;
    const missing = !state.gear ? 'gear is still up' : !slowEnough ? 'too fast to land' : !lowEnough ? 'too high over the strip' : 'not lined up with 27';
    say('Go around — ' + missing, 3.2);
    Sound.warning();
  }
}
function update(dt) {
  if (shot || state.paused) return;
  if (state.phase === 'title' || state.phase === 'landed' || state.phase === 'crashed') {
    state.roll = Math.sin(performance.now() / 1400) * 0.08;
    return;
  }
  state.elapsed += dt;
  const left = keys.has('ArrowLeft') || keys.has('KeyA');
  const right = keys.has('ArrowRight') || keys.has('KeyD');
  const up = keys.has('ArrowUp') || keys.has('KeyW');
  const down = keys.has('ArrowDown') || keys.has('KeyS');
  const targetRoll = clamp((right ? 0.72 : 0) - (left ? 0.72 : 0) + mouseRoll, -0.85, 0.85);
  const targetPitch = clamp((up ? 0.42 : 0) - (down ? 0.42 : 0) + mousePitch, -0.5, 0.5);
  state.roll = lerp(state.roll, targetRoll, 1 - Math.pow(0.0015, dt));
  state.pitch = lerp(state.pitch, targetPitch, 1 - Math.pow(0.0015, dt));
  if (keys.has('ShiftLeft') || keys.has('ShiftRight')) state.throttle = clamp(state.throttle + dt * 0.42, 0, 1);
  if (keys.has('ControlLeft') || keys.has('ControlRight')) state.throttle = clamp(state.throttle - dt * 0.42, 0, 1);
  state.heading = wrapHeading(state.heading + state.roll * 24 * dt);
  const targetSpeed = 54 + state.throttle * 138 - state.pitch * 34;
  state.speed = lerp(state.speed, clamp(targetSpeed, LIMITS.minSpeed, LIMITS.maxSpeed), 1 - Math.pow(0.08, dt));
  const lift = state.speed < LIMITS.stallSpeed ? -980 : state.pitch * 1500 + (state.throttle - 0.45) * 260;
  state.verticalSpeed = lerp(state.verticalSpeed, lift, 1 - Math.pow(0.02, dt));
  state.altitude = clamp(state.altitude + state.verticalSpeed * dt / 60, 0, LIMITS.maxAltitude);
  state.fuel = Math.max(0, state.fuel - dt * (0.055 + state.throttle * 0.11));
  state.distance += dt * state.speed / 5200;
  syncTargetOffsets();
  Sound.update(state.throttle, state.speed);
  if (state.altitude <= 4 && state.ringIndex < ROUTE.length - 1) finish(false, 'You ditched in the bay. The mail is damp, but the pilot is fine.');
  else if (state.fuel <= 0) finish(false, 'The tank ran dry over the coast. Glide home next time.');
  else if (state.distance >= 1) judgeArrival();
}
function render(nowMs) {
  const time = shot ? 12.4 : nowMs / 1000;
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawSky(ctx, state, time);
  drawTerrain(ctx, state, time);
  drawTargetRing(ctx, state, time);
  drawAircraft(ctx, state, time);
  drawHud(ctx, state, time);
  if (state.phase === 'title') drawTitle(ctx, state, time);
  if (state.phase === 'landed' || state.phase === 'crashed') drawEndCard(ctx, state);
  if (state.paused && !shot) {
    panel(ctx, 520, 330, 240, 64, 0.92);
    ctx.fillStyle = '#fff7e2'; ctx.font = '700 30px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('PAUSED', 640, 372);
  }
}
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastStamp) / 1000);
  lastStamp = nowMs;
  update(dt);
  render(nowMs);
  requestAnimationFrame(frame);
}
addEventListener('keydown', (event) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) event.preventDefault();
  keys.add(event.code);
  if (event.code === 'Enter' && state.phase === 'title') startFlight();
  if (event.code === 'KeyR' && state.phase !== 'title') startFlight();
  if (event.code === 'KeyG' && state.phase === 'fly') {
    state.gear = !state.gear;
    say(state.gear ? 'Gear down and locked' : 'Gear up', 1.8);
  }
  if (event.code === 'KeyP' && state.phase === 'fly') state.paused = !state.paused;
});
addEventListener('keyup', (event) => keys.delete(event.code));
canvas.addEventListener('mousemove', (event) => {
  const rect = canvas.getBoundingClientRect();
  mouseRoll = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 0.9, -0.45, 0.45);
  mousePitch = clamp((0.46 - (event.clientY - rect.top) / rect.height) * 0.55, -0.28, 0.28);
});
canvas.addEventListener('click', () => { if (state.phase === 'title') startFlight(); });
if (shot) applyShotPreset(shot);
requestAnimationFrame(frame);
