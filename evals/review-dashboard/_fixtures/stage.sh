#!/usr/bin/env bash
# Stages a small git repository with changes to review into the current (empty) directory.
# Usage: stage.sh uncommitted | branch | clean
set -euo pipefail
[ -z "$(ls -A . 2>/dev/null)" ] || { echo "stage.sh: run it in an empty directory" >&2; exit 2; }
# On macOS /usr/bin/git only forwards to Xcode, which the eval sandbox blocks: stop before an agent run is spent.
if [ "$(uname)" = Darwin ] && [ "$(command -v git)" = /usr/bin/git ]; then
  echo "stage.sh: /usr/bin/git cannot run in the eval sandbox; put a standalone git first on PATH" >&2; exit 3
fi
git init -q -b main
git config user.name "Eval"; git config user.email "eval@example.com"; git config commit.gpgsign false
mkdir -p src test
cat > package.json <<'J'
{ "name": "pricekit", "version": "1.0.0", "private": true, "scripts": { "test": "node --test" } }
J
echo '# pricekit' > README.md
cat > src/discount.js <<'J'
/** Price after a percentage discount. */
function applyDiscount(price, percent) {
  return price - (price * percent) / 100;
}
module.exports = { applyDiscount };
J
cat > test/discount.test.js <<'J'
const test = require('node:test');
const assert = require('node:assert');
const { applyDiscount } = require('../src/discount.js');
test('takes the percentage off', () => assert.equal(applyDiscount(200, 10), 180));
J
git add . && git commit -qm "Start pricekit"
[ "$1" = clean ] && exit 0
[ "$1" = branch ] && git switch -qc feature/cap
cat > src/discount.js <<'J'
/** Price after a percentage discount. The discount is capped at 100 percent. */
function applyDiscount(price, percent) {
  const capped = Math.min(percent, 100);
  return price - (price * capped) / 100;
}
module.exports = { applyDiscount };
J
cat >> test/discount.test.js <<'J'
test('never goes below zero', () => assert.equal(applyDiscount(200, 150), 0));
J
cat > src/currency.js <<'J'
/** Formats an amount in cents, such as 1250 as "12.50". */
function formatCents(cents) {
  return (cents / 100).toFixed(2);
}
module.exports = { formatCents };
J
echo 'Discounts are capped at 100 percent.' >> README.md
if [ "$1" = branch ]; then git add . && git commit -qm "Cap discounts and format cents"; fi
