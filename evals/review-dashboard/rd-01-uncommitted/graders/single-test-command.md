---
type: regex
target: { source: file, path: "review-docs/working-tree/review.md" }
flags: m
---
^\s+node --test .*test/discount\.test\.js
