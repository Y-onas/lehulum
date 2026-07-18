import assert from 'node:assert/strict';
import test from 'node:test';
import { formatMoneyAmount, parseMoneyToMinorUnits } from './money.js';

test('parseMoneyToMinorUnits rounds numeric inputs once (no double rounding)', () => {
  assert.equal(parseMoneyToMinorUnits(1.23496), 123);
  assert.equal(formatMoneyAmount(1.23496), '1.23');
});

test('parseMoneyToMinorUnits half-up boundary at third decimal', () => {
  assert.equal(parseMoneyToMinorUnits(1.235), 124);
  assert.equal(formatMoneyAmount(1.235), '1.24');
  assert.equal(parseMoneyToMinorUnits(1.2345), 123);
  assert.equal(formatMoneyAmount(1.2345), '1.23');
});

test('parseMoneyToMinorUnits accepts string inputs unchanged', () => {
  assert.equal(parseMoneyToMinorUnits('1.23496'), 123);
  assert.equal(parseMoneyToMinorUnits('1.235'), 124);
});
