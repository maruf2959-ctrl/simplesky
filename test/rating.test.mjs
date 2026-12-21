import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

// Load the browser scripts into a sandbox with minimal App shims.
const ctx = { console, structuredClone, Math, Date };
ctx.window = ctx;
ctx.App = { store: { get: (_k, f) => f, set() {} }, emit() {}, hourScore: () => null };
vm.createContext(ctx);
for (const f of ['assets/astro.js', 'assets/rating.js']) vm.runInContext(await readFile(new URL('../' + f, import.meta.url), 'utf8'), ctx);
const gear = JSON.parse(await readFile(new URL('../data/gear.json', import.meta.url), 'utf8'));
const targets = JSON.parse(await readFile(new URL('../data/targets.json', import.meta.url), 'utf8'));
const { Kit, Rating } = ctx;

const loc = { lat: 50.8179, lon: -0.3728, bortle: 6 };
const now = new Date('2026-10-17T21:00:00Z');
const night = { isDark: true, start: now, end: new Date('2026-10-18T04:40:00Z'), sunset: new Date('2026-10-17T17:05:00Z') };
const slt = () => ({
  id: 't', name: '127 SLT', scope: { name: '127 SLT', type: 'mak', aperture: 127, focal: 1500 }, mountId: 'slt',
  eyepieces: [{ focal: 25, afov: 50 }, { focal: 9, afov: 50 }, { focal: 6, afov: 50 }], barlowId: 'b2', filters: []
});
const planFor = (mod, base = slt) => {
  const s = base();
  mod?.(s);
  return Rating.plan({ targets, k: Rating.derive(s, gear), loc, night, hours: null, now });
};
const find = (plan, id) => plan.find((e) => e.target.id === id);

test('127 SLT: bright planets and M42 beat faint galaxies', () => {
  const p = planFor();
  assert.ok(find(p, 'saturn').visual.score > 85);
  assert.ok(find(p, 'M42').visual.score > find(p, 'M101').visual.score + 40);
  assert.ok(find(p, 'M33').visual.score < 45, 'M33 is hard from a Bortle 6 town');
});

test('no camera means no photography rating', () => {
  assert.equal(find(planFor(), 'M42').imaging, null);
});

test('a smart scope out-images the 127 SLT on big targets but not planets', () => {
  const slt = planFor((s) => (s.cameraId = 'asi585mc'));
  const seestar = planFor((s) => Object.assign(s, { scope: { name: 'Seestar', type: 'smart', aperture: 50, focal: 250 }, mountId: 'smart', eyepieces: [], barlowId: null, cameraId: 'seestar-s50' }));
  assert.ok(find(seestar, 'M31').imaging.score > find(slt, 'M31').imaging.score + 20);
  assert.ok(find(slt, 'saturn').imaging.score > find(seestar, 'saturn').imaging.score + 30);
});

test('darker skies raise deep-sky ratings', () => {
  const town = find(planFor(), 'M51').visual.score;
  const s = slt();
  const dark = find(Rating.plan({ targets, k: Rating.derive(s, gear), loc: { ...loc, bortle: 3 }, night, hours: null, now }), 'M51').visual.score;
  assert.ok(dark > town + 15);
});

test('alignment stars are well spread and above 20°', () => {
  const stars = Rating.alignStars(targets.alignStars, now, loc);
  assert.equal(stars.length, 3);
  for (const s of stars) assert.ok(s.alt > 20);
});

test('new users start with the naked eye', () => {
  assert.equal(Kit.get().setups[0].scope.type, 'eye');
  const p = planFor(null, () => Kit.get().setups[0]);
  assert.ok(find(p, 'M45').visual.score > 50, 'the Pleiades are a naked-eye sight');
  assert.ok(find(p, 'M51').visual.score < 10, 'the Whirlpool is not');
});

test('binoculars show Jupiter and Saturn as bright points, not detail', () => {
  const p = planFor(null, () => ({ id: 'b', scope: { type: 'binoculars', aperture: 50, magnification: 10, field: 6.5 }, mountId: 'handheld', eyepieces: [], filters: [] }));
  assert.ok(find(p, 'jupiter').visual.score >= 60);
  assert.equal(find(p, 'M42').imaging, null);
});

test('a DSLR with a short lens on a tripod suits big targets better than the 127 SLT', () => {
  const lens = () => ({ id: 'l', scope: { type: 'lens', aperture: 17.9, focal: 50 }, mountId: 'tripod', cameraId: 'nikon-d5300', eyepieces: [], filters: [] });
  const tripod = planFor(null, lens);
  const scope = planFor((s) => (s.cameraId = 'nikon-d5300'));
  assert.ok(find(tripod, 'M45').imaging.score > find(scope, 'M45').imaging.score);
  assert.ok(find(scope, 'saturn').imaging.score > find(tripod, 'saturn').imaging.score + 20);
  assert.equal(find(tripod, 'M42').visual, null, 'a camera lens has no viewing rating');
});

const withAccessories = (extra) => () => ({ ...slt(), cameraId: 'nikon-d5300', ...extra });
const kFor = (s) => Rating.derive(s, gear);

test('a 0.5x reducer adds wider, lower-power eyepiece views', () => {
  const k = kFor({ ...slt(), reducerId: 'r05' });
  const plain = k.views.find((v) => v.label === '25 mm');
  const reduced = k.views.find((v) => v.reducer && v.focal === 25);
  assert.ok(reduced, 'expected a "25 mm + 0.5× reducer" view');
  assert.ok(reduced.mag < plain.mag && reduced.tfov > plain.tfov);
});

test('the reducer is recommended for big targets and skipped for tiny ones', () => {
  const p = planFor(null, withAccessories({ reducerId: 'r05' }));
  const plain = planFor(null, withAccessories({}));
  assert.equal(find(p, 'M42').imaging.useReducer, true);
  assert.ok(find(p, 'M42').imaging.score >= find(plain, 'M42').imaging.score);
  assert.equal(find(p, 'M57').imaging.useReducer, false);
});

test('a big sensor behind the 1.25" reducer is warned about dark corners; a small one is not', () => {
  const dslr = find(planFor(null, withAccessories({ reducerId: 'r05' })), 'M42').imaging.reasons.join(' ');
  const astro = find(planFor(null, withAccessories({ reducerId: 'r05', cameraId: 'asi585mc' })), 'M42').imaging.reasons.join(' ');
  assert.match(dslr, /corners go dark/);
  assert.doesNotMatch(astro, /corners go dark/);
});

test('a light-pollution filter helps nebulae under town skies but not galaxies', () => {
  const p = planFor(null, withAccessories({ filters: ['lp'] }));
  const plain = planFor(null, withAccessories({}));
  assert.ok(find(p, 'M42').visual.score > find(plain, 'M42').visual.score);
  assert.ok(find(p, 'M42').imaging.score > find(plain, 'M42').imaging.score);
  assert.equal(find(p, 'M42').visual.tip, 'Use your light-pollution filter');
  assert.equal(find(p, 'M81').visual.score, find(plain, 'M81').visual.score);
  assert.equal(find(p, 'M81').visual.tip, 'Filter off');
});

test('an SCT reducer is not used on a Maksutov', () => {
  assert.equal(kFor({ ...slt(), reducerId: 'r063' }).reducer, null);
});
