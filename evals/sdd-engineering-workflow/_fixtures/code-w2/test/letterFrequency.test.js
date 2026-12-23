'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { letterFrequency } = require('../src/letterFrequency');

test('counts letters ignoring case and other characters (AC3)', () => {
  assert.deepEqual(letterFrequency('Aab!'), { a: 2, b: 1 });
});

test('keeps keys in order of first occurrence', () => {
  assert.deepEqual(Object.keys(letterFrequency('cab')), ['c', 'a', 'b']);
});

test('throws TypeError for a non-string (AC5)', () => {
  assert.throws(() => letterFrequency(42), TypeError);
});
