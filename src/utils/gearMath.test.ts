import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMeshedCluster,
  buildSpurGearPath,
  clampPercent,
  computeGearAngle,
  computeMeshedDistance,
  evaluateOxbowPoint,
  validateJoinForm,
} from './gearMath';

test('computeMeshedDistance matches pitch circle geometry', () => {
  assert.equal(computeMeshedDistance(20, 12, 5), 80);
  assert.equal(computeMeshedDistance(24, 24, 4), 96);
});

test('buildMeshedCluster produces exact interlocking center distances and opposite directions', () => {
  const cluster = buildMeshedCluster(100, 100, 6, 20, 12, 16, 0.4, -0.6, 'test');
  assert.equal(cluster.length, 3);
  assert.equal(cluster[0].direction, 1);
  assert.equal(cluster[1].direction, -1);
  assert.equal(cluster[2].direction, 1);

  const d01 = Math.hypot(cluster[1].cx - cluster[0].cx, cluster[1].cy - cluster[0].cy);
  const d12 = Math.hypot(cluster[2].cx - cluster[1].cx, cluster[2].cy - cluster[1].cy);
  assert.ok(Math.abs(d01 - computeMeshedDistance(20, 12, 6)) < 1e-6);
  assert.ok(Math.abs(d12 - computeMeshedDistance(12, 16, 6)) < 1e-6);
  assert.ok(Math.abs(cluster[1].driverRatio - 20 / 12) < 1e-6);
});

test('computeGearAngle rotates inversely with exact gear ratio', () => {
  const cluster = buildMeshedCluster(0, 0, 5, 24, 12, 18, 0, 0, 'g');
  const delta0 = computeGearAngle(cluster[0], 30) - computeGearAngle(cluster[0], 0);
  const delta1 = computeGearAngle(cluster[1], 30) - computeGearAngle(cluster[1], 0);
  assert.equal(delta0, 30);
  assert.equal(delta1, -60);
});

test('buildSpurGearPath emits valid closed SVG path with bore cutout', () => {
  const path = buildSpurGearPath(16, 5, 10);
  assert.ok(path.startsWith('M '));
  assert.ok(path.includes('A 10.00 10.00'));
  assert.ok(path.endsWith('Z'));
});

test('evaluateOxbowPoint produces continuous S-curve coordinates spanning track length', () => {
  const start = evaluateOxbowPoint(0);
  const mid = evaluateOxbowPoint(0.5);
  const end = evaluateOxbowPoint(1);
  assert.ok(start.z > mid.z && mid.z > end.z);
  assert.ok(evaluateOxbowPoint(1 / 6).x > 5);
  assert.ok(evaluateOxbowPoint(0.5).x < -5);
  assert.ok(evaluateOxbowPoint(5 / 6).x > 5);
});

test('validateJoinForm rejects invalid inputs and accepts complete application', () => {
  const bad = validateJoinForm({
    fullName: 'A',
    rollNumber: '12',
    email: 'invalid',
    branch: '',
    motivation: 'hi',
  });
  assert.ok(bad.fullName);
  assert.ok(bad.rollNumber);
  assert.ok(bad.email);
  assert.ok(bad.branch);
  assert.ok(bad.motivation);

  const good = validateJoinForm({
    fullName: 'Aarav Dash',
    rollNumber: '123ME0451',
    email: 'aarav@nitrkl.ac.in',
    branch: 'Mechanical Engineering',
    motivation: 'I want to design composite fairings and suspension linkages for EHPVC.',
  });
  assert.deepEqual(good, {});
});

test('clampPercent clamps NaN and out-of-range values cleanly', () => {
  assert.equal(clampPercent(-12), 0);
  assert.equal(clampPercent(42.6), 43);
  assert.equal(clampPercent(150), 100);
  assert.equal(clampPercent(Number.NaN), 0);
});
