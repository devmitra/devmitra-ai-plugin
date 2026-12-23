'use strict';

// W2, in progress: count letters a-z, ignoring case and every other character.
function letterFrequency(text) {
  const counts = {};
  for (const ch of text) {
    counts[ch] = (counts[ch] || 0) + 1;
  }
  return counts;
}
