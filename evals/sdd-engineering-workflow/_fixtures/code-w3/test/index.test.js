'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { wordCount, letterFrequency, summarize } = require('../src/index');

test('summarize returns words and letters (AC4)', () => {
  assert.deepEqual(summarize('Hi hi'), { words: 2, letters: { h: 2, i: 2 } });
});

test('every call throws TypeError for a non-string (AC5)', () => {
  for (const fn of [wordCount, letterFrequency, summarize]) {
    assert.throws(() => fn(42), TypeError);
  }
});
