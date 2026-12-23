'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { wordCount } = require('../src/wordCount');

test('counts words separated by runs of whitespace (AC1)', () => {
  assert.equal(wordCount('the quick  brown fox'), 4);
});

test('returns 0 for empty or blank text (AC2)', () => {
  assert.equal(wordCount(''), 0);
  assert.equal(wordCount('   '), 0);
});

test('throws TypeError for a non-string (AC5)', () => {
  assert.throws(() => wordCount(42), TypeError);
});
