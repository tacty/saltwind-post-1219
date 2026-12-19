'use strict';
/* Saltwind Post: route, palette and tuning constants. */
const VIEW = { width: 1280, height: 800, horizon: 318 };
const PALETTE = {
  ink: '#102733', cream: '#fff3d6', brass: '#e8b34b', coral: '#e4572e',
  teal: '#14707a', sea: '#1b7f8e', deepSea: '#0d5468', sand: '#e9cf9a',
  grass: '#5d9455', darkGrass: '#356b46', rock: '#6d6a72', cloud: '#fff7e8'
};
const ROUTE = [
  { name: 'Harbour Ring', heading: 42, altitude: 1450, offsetX: -90, offsetY: -18 },
  { name: 'Lighthouse Ring', heading: 68, altitude: 1180, offsetX: 120, offsetY: 34 },
  { name: 'Cliff Ring', heading: 96, altitude: 1720, offsetX: -150, offsetY: -52 },
  { name: 'Saltpan Ring', heading: 124, altitude: 980, offsetX: 80, offsetY: 58 },
  { name: 'Home Runway 27', heading: 270, altitude: 260, offsetX: 0, offsetY: 96 }
];
const LIMITS = { minSpeed: 58, maxSpeed: 196, stallSpeed: 66, maxAltitude: 4200 };
const CONTROLS = [
  ['← → / A D', 'bank and turn'], ['↑ ↓ / W S', 'climb and descend'],
  ['Shift / Ctrl', 'throttle'], ['Mouse', 'gentle steering'],
  ['G', 'landing gear'], ['P', 'pause'], ['R', 'restart']
];
function clamp(value, low, high) { return Math.max(low, Math.min(high, value)); }
function lerp(a, b, t) { return a + (b - a) * t; }
function wrapHeading(degrees) { return ((degrees % 360) + 360) % 360; }
function headingName(degrees) {
  const names = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return names[Math.round(wrapHeading(degrees) / 45) % 8];
}
function seeded(index) {
  let x = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
