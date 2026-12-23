'use strict';

const LETTER = /^[A-Za-z]$/;

/**
 * Counts each letter a-z in a text, ignoring case and every other character.
 * Keys appear in order of first occurrence.
 * @param {string} text
 * @returns {Record<string, number>}
 * @throws {TypeError} when text is not a string
 */
function letterFrequency(text) {
  if (typeof text !== 'string') {
    throw new TypeError('text must be a string');
  }
  const counts = {};
  for (const ch of text) {
    if (LETTER.test(ch)) {
      const key = ch.toLowerCase();
      counts[key] = (counts[key] || 0) + 1;
    }
  }
  return counts;
}

module.exports = { letterFrequency };
