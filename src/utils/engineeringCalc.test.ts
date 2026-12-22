import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBlockwork,
  calculateConcreteVolume,
  formatCounterValue,
  parseStatValue,
} from './engineeringCalc';

test('calculateBlockwork computes net area and blocks with waste factor', () => {
  const res = calculateBlockwork({ lengthM: 10, heightM: 3, deductionSqm: 2, wastePct: 10 });
  assert.equal(res.grossArea, 30);
  assert.equal(res.netArea, 28);
  assert.equal(res.baseBlocks, 350);
  assert.equal(res.totalBlocks, 385);
});

test('calculateBlockwork clamps excessive deductions cleanly at zero', () => {
  const res = calculateBlockwork({ lengthM: 2, heightM: 2, deductionSqm: 10, wastePct: 5 });
  assert.equal(res.netArea, 0);
  assert.equal(res.totalBlocks, 0);
});

test('calculateConcreteVolume applies optional 10% waste buffer and cement bags', () => {
  const base = calculateConcreteVolume({ lengthM: 5, widthM: 4, depthM: 0.2, includeWaste: false });
  assert.ok(Math.abs(base.baseVolume - 4) < 1e-6);
  assert.ok(Math.abs(base.totalVolume - 4) < 1e-6);
  assert.ok(base.estimatedBags > 0);

  const withWaste = calculateConcreteVolume({ lengthM: 5, widthM: 4, depthM: 0.2, includeWaste: true });
  assert.ok(Math.abs(withWaste.totalVolume - 4.4) < 1e-6);
});

test('parseStatValue and formatCounterValue handle integer, comma, decimal suffix, and text stats', () => {
  const p1 = parseStatValue('53+');
  assert.equal(p1.isNumeric, true);
  assert.equal(formatCounterValue(53, p1), '53+');

  const p2 = parseStatValue('1,691+');
  assert.equal(p2.target, 1691);
  assert.equal(formatCounterValue(1691, p2), '1,691+');

  const p3 = parseStatValue('2.2K+');
  assert.equal(p3.decimals, 1);
  assert.equal(p3.suffix, 'K+');
  assert.equal(formatCounterValue(2.2, p3), '2.2K+');

  const p4 = parseStatValue('UoD');
  assert.equal(p4.isNumeric, false);
  assert.equal(formatCounterValue(0, p4), 'UoD');
});
