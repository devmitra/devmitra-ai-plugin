'use strict';

const { wordCount } = require('./wordCount');
const { letterFrequency } = require('./letterFrequency');

/**
 * Returns the word count and the letter frequencies of a text.
 * @param {string} text
 * @returns {{ words: number, letters: Record<string, number> }}
 * @throws {TypeError} when text is not a string
 */
function summarize(text) {
  return { words: wordCount(text), letters: letterFrequency(text) };
}

module.exports = { wordCount, letterFrequency, summarize };
