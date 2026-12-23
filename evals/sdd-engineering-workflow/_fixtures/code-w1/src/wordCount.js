'use strict';

/**
 * Counts the words in a text. A word is a run of non-whitespace characters.
 * @param {string} text
 * @returns {number}
 * @throws {TypeError} when text is not a string
 */
function wordCount(text) {
  if (typeof text !== 'string') {
    throw new TypeError('text must be a string');
  }
  if (text.trim() === '') {
    return 0;
  }
  return text.split(/\s+/).length;
}

module.exports = { wordCount };
