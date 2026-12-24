#!/usr/bin/env node
/*
 * review.js — builds review.md (and optionally review.html): a guide for a person who verifies changed files.
 *
 * The script collects the facts from git, gh, and the SDD records; the agent fills in the text in review.data.json;
 * the script renders the documents. It reads git and GitHub only: it never changes the index, a branch, or a pull request.
 *
 * Commands:
 *   collect   update review.data.json from the repository, and list the text that is missing or out of date
 *   build     write review.md, and review.html when asked for; stops while text is missing or out of date
 *   check     report missing or out-of-date text, broken links, and documents that do not match the data; writes nothing
 *
 * What is reviewed (same options for every command):
 *   --base <branch>   the current branch compared with <branch>, from the commit where they split
 *   --task <id|dir>   an SDD task, from its git.base to the files as they are now
 *   --standalone      the uncommitted and untracked changes, even when an SDD task is open
 *   (none)            the open SDD task when there is exactly one, else the uncommitted and untracked changes
 *
 * Other options:
 *   --html            build: also write review.html, and keep it up to date from then on
 *   --note <text>     build: the revision-history line, instead of the generated one
 *   --by <actor>      build: the actor for the frontmatter of an SDD task's review.md
 *   --root <dir>      where to start looking for the repository and the bundle (default: the current directory)
 *   --bundle-dir <rel> the bundle directory, else $SDD_BUNDLE_DIR, else "bundle_dir" in .sdd.json, else .agentic_coding
 *
 * Exit code: 0 done; 1 stopped (problems are listed); 2 wrong usage.
 * Templates: ../assets/review_template.md and ../assets/review_template.html. Data format: ../references/data_format.md.
 * No dependencies. Node 16+.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const ASSETS = path.join(__dirname, '..', 'assets');
const DEFAULT_BUNDLE = '.agentic_coding';
const OUT_DIR = 'review-docs';
const DATA = 'review.data.json';
const OWN_FILES = ['review.md', 'review.html', DATA];
const NOTES_HEADING = '## Reviewer notes';
const NOTES_EMPTY = '_Add your notes here. They are kept when this file is rebuilt._';

function fail(message, code) { console.error('✗ ' + message); process.exit(code || 1); }

// ---------- arguments ----------

function parseArgs(argv) {
  const a = { command: argv[0] };
  if (!a.command || a.command === '-h' || a.command === '--help') { usage(); process.exit(a.command ? 0 : 2); }
  if (!['collect', 'build', 'check'].includes(a.command)) fail('Unknown command: ' + a.command + ' (use collect, build, or check)', 2);
  const values = { '--base': 'base', '--task': 'task', '--note': 'note', '--by': 'by', '--root': 'root', '--bundle-dir': 'bundleDir' };
  for (let i = 1; i < argv.length; i++) {
    const k = argv[i];
    if (values[k]) {
      if (i + 1 >= argv.length || argv[i + 1] === '') fail('Missing value for ' + k, 2);
      a[values[k]] = argv[++i];
    } else if (k === '--standalone') a.standalone = true;
    else if (k === '--html') a.html = true;
    else if (k === '-h' || k === '--help') { usage(); process.exit(0); }
    else fail('Unknown argument: ' + k, 2);
  }
  if ([a.base, a.task, a.standalone].filter(Boolean).length > 1) fail('Use only one of --base, --task, and --standalone', 2);
  for (const k of ['html', 'note', 'by']) if (a[k] && a.command !== 'build') fail('--' + k + ' is an option of build', 2);
  return a;
}
function usage() {
  console.log('Usage: review.js collect|build|check [--base <branch> | --task <id|dir> | --standalone]\n' +
    '                 [--root <dir>] [--bundle-dir <rel>]   build only: [--html] [--note <text>] [--by <actor>]');
}

// ---------- small helpers ----------

const posix = (p) => p.split(path.sep).join('/');
const read = (file) => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null);
const sha = (value) => crypto.createHash('sha256').update(value).digest('hex').slice(0, 16);
const oneLine = (s) => String(s === undefined || s === null ? '' : s).replace(/\s+/g, ' ').trim();
const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many || one + 's');

function run(cmd, args, cwd, env, timeout) {
  return spawnSync(cmd, args, { cwd, encoding: 'utf8', maxBuffer: 1 << 29, timeout, env: Object.assign({}, process.env, env) });
}
/** git output, or null when the command fails. Optional locks are off, so not even the index is refreshed on disk. */
function git(cwd, ...args) {
  const r = run('git', ['-c', 'core.quotepath=false', ...args], cwd, { GIT_OPTIONAL_LOCKS: '0' });
  if (r.error && r.error.code === 'ENOENT') fail('git is not installed; this skill needs it');
  return r.status === 0 ? r.stdout : null;
}
/** Stops when git exists but cannot run (blocked or half installed), so it is not taken for "not a repository". */
function requireGit(cwd) {
  const r = run('git', ['--version'], cwd);
  if (r.error && r.error.code === 'ENOENT') fail('git is not installed; this skill needs it');
  if (r.error || r.status !== 0) fail('git is installed but cannot run here: ' + (oneLine(r.stderr || (r.error && r.error.message)).slice(0, 300) || 'exit code ' + r.status));
}
const gitLine = (cwd, ...args) => { const out = git(cwd, ...args); return out === null ? null : out.trim(); };
const commitOf = (cwd, ref) => (/^-|\s/.test(ref) ? null : gitLine(cwd, 'rev-parse', '--verify', '--quiet', ref + '^{commit}'));
const short = (commit) => (commit ? commit.slice(0, 7) : '');

function gh(cwd, ...args) {
  const r = run('gh', args, cwd, { GH_PROMPT_DISABLED: '1', GH_NO_UPDATE_NOTIFIER: '1', NO_COLOR: '1' }, 15000);
  if (r.error || r.status !== 0) return { ok: false, none: /no pull requests? found/i.test(r.stderr || '') };
  try { return { ok: true, value: JSON.parse(r.stdout) }; } catch (e) { return { ok: false }; }
}

// ---------- SDD records (same reading rules as the plugin's other bundle scripts) ----------

function resolveBundleDir(flag, startDir) {
  let v = flag || process.env.SDD_BUNDLE_DIR;
  for (let dir = startDir; !v;) {
    const file = path.join(dir, '.sdd.json');
    if (fs.existsSync(file)) {
      try { v = JSON.parse(fs.readFileSync(file, 'utf8')).bundle_dir; } catch (e) { fail(file + ' is not valid JSON: ' + e.message); }
      break;
    }
    if (path.dirname(dir) === dir) break;
    dir = path.dirname(dir);
  }
  if (!v) return DEFAULT_BUNDLE;
  if (typeof v !== 'string' || path.isAbsolute(v) || v.includes('\\') || v.replace(/\/+$/, '').split('/').some((x) => x === '..' || x === '')) {
    fail('Invalid bundle_dir "' + v + '": use a relative path without ".."');
  }
  return v.replace(/\/+$/, '');
}
/** The nearest folder from startDir up to the repository root that holds a bundle. */
function findBundleRoot(startDir, repo, bundleDir) {
  for (let dir = startDir; ; dir = path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, bundleDir, 'index.md'))) return dir;
    if (dir === repo || path.dirname(dir) === dir) return null;
  }
}
function frontmatter(text) {
  const out = {};
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text || '');
  for (const line of match ? match[1].split(/\r?\n/) : []) {
    const kv = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
    if (!kv) continue;
    const quoted = /^"(.*?)"/.exec(kv[2].trim());
    out[kv[1]] = quoted ? quoted[1] : kv[2].replace(/\s+#.*$/, '').trim();
  }
  return out;
}
/** Rows of the first table under `## {heading}`, keyed by the lower-cased column name. */
function table(text, heading) {
  const lines = (text || '').split(/\r?\n/);
  const start = lines.findIndex((l) => l.trim().toLowerCase() === '## ' + heading.toLowerCase());
  const rows = [];
  let header = null;
  for (let i = start + 1; start >= 0 && i < lines.length && !/^##\s/.test(lines[i]); i++) {
    const line = lines[i].trim();
    if (!line.startsWith('|')) { if (rows.length) break; continue; }
    const cells = line.replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
    if (!header) header = cells.map((c) => c.toLowerCase());
    else if (!cells.every((c) => /^:?-+:?$/.test(c))) rows.push(Object.fromEntries(header.map((h, n) => [h, cells[n] || ''])));
  }
  return rows;
}
const plain = (s) => oneLine(String(s || '').replace(/\*\*|`/g, ''));

function findTasks(bundle) {
  const out = [];
  const scan = (dir) => {
    for (const name of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
      if (fs.existsSync(path.join(dir, name, 'status.md'))) out.push(path.join(dir, name));
    }
  };
  scan(path.join(bundle, 'tasks'));
  const features = path.join(bundle, 'features');
  for (const f of fs.existsSync(features) ? fs.readdirSync(features) : []) scan(path.join(features, f, 'tasks'));
  return out;
}

const GATES = [['G1', 'phase_intent', 'intent approved'], ['G2', 'phase_plan', 'plan approved'],
  ['G3', 'phase_design', 'design approved'], ['G4', 'phase_validation', 'results accepted']];

function loadTask(dir) {
  const text = read(path.join(dir, 'status.md'));
  const fm = frontmatter(text);
  const decisions = table(text, 'Approvals').map((r) => ({ gate: plain(r.gate), decision: plain(r.decision).toLowerCase() }))
    .filter((d) => /^[A-Z]\d+$/.test(d.gate));
  const last = (gate) => (decisions.filter((d) => d.gate === gate).pop() || {}).decision;
  const passed = (d) => d.decision === 'approved' || d.decision === 'auto-approved';
  const gates = GATES.map(([gate, field]) => {
    const phase = fm[field] || 'pending';
    let state = 'pending';
    if (phase === 'approved' || phase === 'accepted') state = last(gate) === 'auto-approved' ? 'auto-approved' : 'approved';
    else if (phase === 'in_review') state = 'waiting for approval';
    else if (phase === 'skipped' || phase === 'reverted') state = phase;
    return { gate, state };
  });
  // Gates a profile adds (F1, F2, …) are known only from their approval rows.
  for (const gate of new Set(decisions.map((d) => d.gate))) if (!GATES.some((g) => g[0] === gate)) gates.push({ gate, state: last(gate) });
  const passes = decisions.filter(passed);
  const since = passes.length ? passes[passes.length - 1].gate : null;
  const meaning = (GATES.find((g) => g[0] === since) || [])[2];
  const action = /\*\*Next action\*\*:\s*(.+)/.exec(text || '');
  const items = [...table(text, 'Progress'), ...table(read(path.join(dir, 'plan.md')), 'Work items')]
    .map((r) => ({ id: plain(r['work item'] || r.id), files: fileTokens(r.files) })).filter((w) => w.id && w.files.length);
  return {
    dir, items,
    id: fm.title || path.basename(dir),
    root: fm.root || '.',
    closed: fm.next === 'done',
    base: (/\bbase:\s*"?([^\s,}"]+)/.exec(fm.git || '') || [])[1] || null,
    group: since ? { key: since + '#' + passes.length, label: 'Since ' + since + (meaning ? ' (' + meaning + ')' : '') }
      : { key: 'start', label: 'Since the task started' },
    status: fm.next === 'Close' ? 'stable' : 'draft',
    workflow: { phase: fm.next === 'done' ? 'Closed' : fm.next || 'Intent', next: action ? plain(action[1]) : '', gates },
  };
}
/** The paths in a `Files` cell: the ones in backticks when there are any, else the comma-separated words. */
function fileTokens(cell) {
  const text = String(cell || '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
  const ticked = [...text.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
  return (ticked.length ? ticked : text.split(/[,;]|<br\s*\/?>/i).map((t) => t.replace(/\s\(.*$/, '')))
    .map((t) => t.trim().replace(/^\.\//, '')).filter((t) => t && !/^(—|–|-|none|n\/a)$/i.test(t));
}
function matchesToken(token, file) {
  if (token.includes('*')) {
    const re = token.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*\/?|\*/g, (m) => (m === '*' ? '[^/]*' : '.*'));
    return new RegExp('^' + re + '$').test(file);
  }
  return file === token || file.startsWith(token.replace(/\/+$/, '') + '/');
}

// ---------- what is reviewed ----------

function resolveTarget(args) {
  const start = path.resolve(args.root || '.');
  if (!fs.existsSync(start)) fail('No such folder: ' + start);
  const top = gitLine(start, 'rev-parse', '--show-toplevel');
  const real = fs.realpathSync(start);
  if (!top) requireGit(start);
  const repo = top ? path.resolve(top) : null;
  const bundleDir = resolveBundleDir(args.bundleDir, real);
  const root = findBundleRoot(real, repo || real, bundleDir);
  const bundle = root && path.join(root, bundleDir);

  let taskDir = null;
  if (args.task) {
    const known = bundle ? findTasks(bundle) : [];
    taskDir = known.find((d) => path.basename(d) === args.task)
      || known.find((d) => d === path.resolve(args.task) || d === path.resolve(real, args.task));
    if (!taskDir) fail('No task "' + args.task + '" in ' + (bundle || 'this repository: it has no bundle'));
  } else if (!args.base && !args.standalone && bundle) {
    const open = findTasks(bundle).filter((d) => frontmatter(read(path.join(d, 'status.md'))).next !== 'done');
    if (open.length > 1) fail('Several SDD tasks are open; use --task <id>, or --standalone for the uncommitted changes:\n  ' + open.map((d) => path.basename(d)).join('\n  '));
    taskDir = open[0] || null;
  }
  if (!repo && !taskDir) fail('Not a git repository: ' + start);
  const t = { repo: repo || root, git: !!repo, bundle, root };
  const branch = repo ? gitLine(repo, 'symbolic-ref', '--quiet', '--short', 'HEAD') : null;
  const head = repo ? commitOf(repo, 'HEAD') : null;
  t.branch = branch || (head ? 'detached at ' + short(head) : '');
  t.head = head;

  if (taskDir) {
    t.mode = 'sdd';
    t.task = loadTask(taskDir);
    t.dir = taskDir;
    t.id = 'sdd:' + path.basename(taskDir);
    t.base = repo && t.task.base ? commitOf(repo, t.task.base) : null;
    t.warnings = [];
    if (!repo) t.warnings.push('Not a git repository: the files come from the task records');
    else if (!t.base) { t.base = head; t.warnings.push('The task records no usable starting commit: only uncommitted changes are listed'); }
    return t;
  }
  if (args.base) {
    const target = commitOf(repo, args.base) ? args.base : commitOf(repo, 'origin/' + args.base) ? 'origin/' + args.base : null;
    if (!target) fail('No branch or commit "' + args.base + '" in this repository');
    if (!head) fail('The current branch has no commit to compare');
    t.base = gitLine(repo, 'merge-base', 'HEAD', target);
    if (!t.base) fail('"' + target + '" and the current branch have no common commit');
    Object.assign(t, { mode: 'branch', target, warnings: [], id: 'branch:' + t.branch + '>' + args.base });
    const safe = (s) => s.replace(/[^A-Za-z0-9._-]+/g, '-');
    t.dir = path.join(repo, OUT_DIR, safe(branch || short(head)) + '--vs--' + safe(args.base));
    const other = readData(t.dir);
    if (other && other.id !== t.id) t.dir += '-' + sha(t.id).slice(0, 6); // feat/a and feat-a share a folder name
    return t;
  }
  return Object.assign(t, { mode: 'working-tree', base: head, warnings: [], id: 'working-tree', dir: path.join(repo, OUT_DIR, 'working-tree') });
}

function readData(dir) {
  const text = read(path.join(dir, DATA));
  if (text === null) return null;
  try { return JSON.parse(text); } catch (e) { return fail(path.join(dir, DATA) + ' is not valid JSON: ' + e.message); }
}

// ---------- changed files ----------

const CODE = /\.(jsx?|tsx?|[mc][jt]s|vue|svelte|astro|py|rb|go|rs|java|kts?|swift|mm?|c|cc|cpp|cxx|h|hh|hpp|cs|fs|vb|php|scala|dart|exs?|erl|hs|cljs?|lua|r|jl|pl|pm|sh|bash|zsh|ps1|sql|groovy|sol|zig|nim)$/i;
const TEST_DIR = /(^|\/)(tests?|__tests__|specs?|e2e|integration[-_]?tests?|[A-Za-z0-9]+Tests)\//;
const TEST_NAME = /((^|[._-])(test|tests|spec|e2e|cy)[._-]|[._-](test|tests|spec)\.[^.]+$|(Test|Tests|Spec|IT)\.[^.]+$)/;
const isTest = (file) => CODE.test(file) && (TEST_NAME.test(path.posix.basename(file)) || TEST_DIR.test(file));
const kindOf = (file) => (isTest(file) ? 'test' : CODE.test(file) && !/\.min\.js$/.test(file) ? 'code' : 'other');
const STATES = { A: 'new', M: 'changed', T: 'changed', D: 'deleted', R: 'renamed', C: 'new' };
const isOwn = (t, file) => file.startsWith(OUT_DIR + '/') ||
  (t.bundle && OWN_FILES.includes(path.posix.basename(file)) && file.startsWith(posix(path.relative(t.repo, t.bundle)) + '/'));

const PRIORITIES = ['high', 'medium', 'low'];
const IMAGE = /\.(png|jpe?g|gif|svg|webp|ico|mp4|mov)$/i;
const DOCUMENT = /\.(mdx?|markdown|txt|rst|adoc|pdf|docx?)$|(^|\/)(LICENSE|NOTICE|CHANGELOG|AUTHORS)$/i;
const SETUP = /^(package(-lock)?\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml|requirements.*\.txt|pyproject\.toml|poetry\.lock|uv\.lock|Pipfile(\.lock)?|Gemfile(\.lock)?|Podfile(\.lock)?|Package\.(swift|resolved)|project\.yml|go\.(mod|sum)|Cargo\.(toml|lock)|pom\.xml|build\.gradle(\.kts)?|settings\.gradle(\.kts)?|composer\.(json|lock)|CMakeLists\.txt|Makefile|Info\.plist|.*\.entitlements|PrivacyInfo\.xcprivacy|\.env.*)$/i;
const INFRA = /(^|\/)(\.github\/workflows|\.circleci|terraform|k8s|kubernetes|helm|infra|infrastructure|deploy|deployment|migrations?)\/|(^|\/)(Dockerfile[^/]*|Jenkinsfile|\.gitlab-ci\.yml|(docker-)?compose[^/]*\.ya?ml|deploy[^/]*)$|\.(tf|tfvars|sql)$/i;
const HELPER = /(^|\/)(scripts?|tools?)\//i;
const NOT_SHIPPED = /(^|\/)(examples?|samples?|demos?|_?fixtures?|mocks?|__mocks__|stories|benchmarks?|playground|sandbox)\/|\.stories\.[^/]+$/i;
const SECURITY = new Set('auth authentication authorization oauth login signin session sessions password passwords credential credentials secret secrets token tokens jwt crypto encrypt encryption decrypt keychain permission permissions role roles acl policy csrf cors security payment payments billing checkout'.split(' '));
/** A first guess from the path alone: [priority, why, whether the reason may stand without the agent]. */
function guessPriority(file, kind) {
  const name = path.posix.basename(file);
  if (kind === 'test') return ['low', 'test, not part of the product', true];
  if (kind === 'other' && IMAGE.test(name)) return ['low', 'image', true];
  if (NOT_SHIPPED.test(file) || TEST_DIR.test(file)) return ['low', 'example, test data, or other non-production file'];
  if (SETUP.test(name)) return ['high', 'dependencies, build, or setup'];
  if (kind === 'other' && DOCUMENT.test(name)) return ['low', 'document']; // confirmed by the agent: it can be the product itself
  if (INFRA.test(file)) return ['high', 'infrastructure, deployment, or stored data'];
  if (HELPER.test(file)) return ['low', 'helper script or developer tool'];
  const words = file.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase().split(/[^a-z0-9]+/);
  if (words.some((w) => SECURITY.has(w))) return ['high', 'security, access, or payments'];
  return ['medium', kind === 'code' ? 'product code' : 'configuration or product resource'];
}

/** Whether the priority's reason is the script's text, not the agent's. */
const ownReason = (f) => { const [, why, settled] = guessPriority(f.path, f.kind); return !!settled && f.priority_reason === why; };

function fingerprint(t, file) {
  if (t.mode === 'branch') return gitLine(t.repo, 'rev-parse', '--verify', '--quiet', 'HEAD:' + file) || 'missing';
  const full = path.join(t.repo, file);
  try {
    const st = fs.lstatSync(full);
    if (st.isSymbolicLink()) return sha('link:' + fs.readlinkSync(full));
    if (st.isDirectory()) return 'commit:' + (commitOf(full, 'HEAD') || '');
    return sha(fs.readFileSync(full));
  } catch (e) { return 'missing'; }
}

function changedFiles(t) {
  if (!t.git) {
    const files = [...new Set(t.task.items.flatMap((w) => w.files))].filter((f) => !f.includes('*'));
    return files.map((f) => posix(path.relative(t.repo, path.join(t.root, t.task.root, f)))).map((file) => {
      const print = fingerprint(t, file);
      return { path: file, state: print === 'missing' ? 'deleted' : 'changed', fingerprint: print };
    }).filter((f) => f.state !== 'deleted');
  }
  // A repository without a commit is compared with the empty tree.
  const base = t.base || gitLine(t.repo, 'hash-object', '-t', 'tree', '/dev/null');
  const range = t.mode === 'branch' ? [base, 'HEAD'] : [base];
  const diff = ['diff', '--no-ext-diff', '--no-textconv', '--no-color', '--no-relative', '-M'];
  const raw = git(t.repo, ...diff, '--raw', '-z', '--no-abbrev', ...range, '--');
  if (raw === null) fail('git could not compare the files with ' + short(base));
  const out = [];
  const parts = raw.split('\0');
  for (let i = 0; i < parts.length && parts[i]; i++) {
    const [, , oldId, , status] = parts[i].split(' ');
    const letter = status[0];
    const from = parts[++i];
    const file = letter === 'R' || letter === 'C' ? parts[++i] : from;
    out.push({ path: file, old_path: letter === 'R' ? from : undefined, state: STATES[letter] || 'changed', fingerprint: letter + ':' + short(oldId) + ':' + (letter === 'D' ? 'gone' : fingerprint(t, file)) });
  }
  if (t.mode !== 'branch') {
    for (const f of (git(t.repo, 'ls-files', '--others', '--exclude-standard', '-z') || '').split('\0').filter(Boolean)) {
      const file = f.replace(/\/$/, '');
      // Removed from the index only: the file is still there, so it is a change, not a deletion.
      const known = out.findIndex((x) => x.path === file);
      if (known >= 0) out.splice(known, 1, { path: file, state: 'changed', fingerprint: 'U:' + fingerprint(t, file) });
      else out.push({ path: file, state: 'new', fingerprint: 'A:0000000:' + fingerprint(t, file) });
    }
  }
  for (const f of out) {
    if (f.state !== 'changed' && f.state !== 'renamed') continue;
    const patch = git(t.repo, ...diff, '-U0', ...range, '--', ...(f.old_path ? [f.old_path] : []), f.path) || '';
    const hunk = /^@@ -\S+ \+(\d+)/m.exec(patch);
    if (hunk) f.line = Math.max(1, parseInt(hunk[1], 10));
  }
  return out.filter((f) => !isOwn(t, f.path));
}

/** Test files whose name matches the code file, nearest folder first. */
function testCandidates(file, all) {
  const stem = (f) => path.posix.basename(f).replace(/\.[^.]+$/, '').replace(/([._-]|^)(tests?|spec|e2e|cy)(?=[._-]|$)/gi, '$1').replace(/(Tests?|Spec|IT)$/, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '');
  const name = stem(file);
  const dirs = file.split('/').slice(0, -1);
  const near = (f) => { const d = f.split('/').slice(0, -1); return d.filter((x) => dirs.includes(x)).length * 2 - Math.abs(d.length - dirs.length); };
  return name ? all.filter((f) => f !== file && isTest(f) && stem(f) === name).sort((a, b) => near(b) - near(a) || (a < b ? -1 : 1)).slice(0, 5) : [];
}

const SDD_DOCS = { 'intent.md': 'What the task delivers and why', 'plan.md': 'How it is built: files, decisions, and work items',
  'validation.md': 'The validation plan, test runs, and results', 'ux_design.md': 'The screens and their states',
  'build.spec.md': 'The working specification of the build', 'handoff.md': 'Notes for the next session' };
const BOOKKEEPING = ['index.md', 'log.md', 'progress.html'];

/** For an SDD task: how a changed file relates to it — skip, include true/false/null (null: the agent decides), plan item, ready text. */
function relate(t, file) {
  const bundle = posix(path.relative(t.repo, t.bundle)) + '/';
  if (file.startsWith(bundle)) {
    const name = path.posix.basename(file);
    if (BOOKKEEPING.includes(name)) return { skip: true };
    const own = posix(path.relative(t.repo, t.dir)) + '/';
    if (file.startsWith(own)) return name === 'status.md' ? { skip: true } : { include: true, document: true, summary: SDD_DOCS[file.slice(own.length)] || (/^W\d+\.spec\.md$/.test(name) ? 'The specification and report of work item ' + name.split('.')[0] : '') };
    if (/(^|\/)tasks\/[^/]+\//.test(file.slice(bundle.length))) return { include: false, reason: 'belongs to another task' };
    return { include: true };
  }
  const inRoot = posix(path.relative(path.join(t.root, t.task.root), path.join(t.repo, file)));
  const items = t.task.items.filter((w) => w.files.some((token) => matchesToken(token, inRoot))).map((w) => w.id);
  return items.length ? { include: true, plan_item: [...new Set(items)].join(', ') } : { include: null };
}

// ---------- data ----------

/** The review data brought up to date with the repository. The agent's text is kept, and marked stale when its file changed. */
function refresh(t, withGitHub) {
  const old = readData(t.dir) || { version: 1, id: t.id, mode: t.mode, revision: 0, html: false, groups: [], files: [], history: [] };
  if (old.version !== 1 || old.id !== t.id) fail(path.join(t.dir, DATA) + ' belongs to another review (' + old.id + ')');
  const data = Object.assign({}, old);
  const group = t.mode === 'sdd' ? t.task.group : { key: 'r' + (old.revision + 1), label: old.revision ? 'Since revision ' + old.revision : '' };
  const all = !t.git ? [] : ((t.mode === 'branch' ? git(t.repo, 'ls-tree', '-r', '-z', '--name-only', 'HEAD')
    : git(t.repo, 'ls-files', '-z', '--cached', '--others', '--exclude-standard')) || '').split('\0').filter(Boolean);
  const before = new Map(old.files.map((f) => [f.path, f]));

  data.files = [];
  for (const c of changedFiles(t)) {
    const rel = t.mode === 'sdd' ? relate(t, c.path) : { include: true };
    if (rel.skip) continue;
    const had = before.get(c.path);
    const f = had ? Object.assign({}, had) : { path: c.path, kind: kindOf(c.path), include: rel.include, summary: rel.summary || '' };
    if (!had) {
      if (rel.summary) f.ready_text = true;
      if (rel.reason) f.reason = rel.reason;
      if (f.kind !== 'other') Object.assign(f, { tests: [], no_test: false, verify: [], expected: '' });
      if (f.kind === 'test' && c.state !== 'deleted') f.tests.push({ path: c.path, command: '', cwd: '.', setup: '', result: '', reason: '' });
    } else if (had.include === null && rel.include === true) f.include = true; // the plan now names it
    if (t.mode === 'sdd' && rel.plan_item) f.plan_item = rel.plan_item;
    // The task's own documents are read at their gate, so they are listed apart, without a priority.
    if (rel.document && f.kind === 'other') { f.document = true; delete f.priority; delete f.priority_reason; } else {
      delete f.document;
      const [priority, why, settled] = guessPriority(c.path, f.kind);
      if (!f.priority) Object.assign(f, { priority, priority_reason: f.priority_reason || (settled ? why : '') });
    }
    f.stale = Array.isArray(f.stale) ? f.stale.slice() : [];
    const stale = (what) => { if (!f.stale.includes(what)) f.stale.push(what); };
    if (!had || had.fingerprint !== c.fingerprint) {
      f.group = group.key;
      if (had && f.summary && !f.ready_text) stale('summary');
      if (had && f.priority_reason && !ownReason(f)) stale('priority');
      if (had) { if ((f.verify || []).length) stale('verify'); if ((f.tests || []).length) stale('tests'); }
    }
    Object.assign(f, { state: c.state, old_path: c.old_path, line: c.line, fingerprint: c.fingerprint });
    if (f.kind === 'code') {
      f.test_candidates = testCandidates(c.path, all);
      // A likely test that was not there when the agent recorded "no test"; the ones it already rejected do not count.
      if (had && f.no_test && f.test_candidates.some((x) => !(had.test_candidates || []).includes(x))) stale('no_test');
    } else delete f.test_candidates;
    data.files.push(f);
  }
  const changed = new Map(data.files.map((f) => [f.path, f.state]));
  for (const f of data.files) {
    for (const test of f.tests || []) {
      const print = fingerprint(t, test.path);
      if (test.fingerprint && test.fingerprint !== print && !f.stale.includes('tests')) f.stale.push('tests');
      Object.assign(test, { fingerprint: print, state: print === 'missing' ? 'missing' : changed.get(test.path) || 'unchanged' });
    }
    if (!f.stale.length) delete f.stale;
  }
  // A changed test of an included file is part of that file's entry, so it needs neither a decision nor text of its own.
  const covered = new Set(data.files.filter((f) => f.kind !== 'test' && f.include).flatMap((f) => (f.tests || []).map((x) => x.path)));
  for (const f of data.files) {
    if (f.kind === 'test' && covered.has(f.path)) { f.covered = true; if (f.include === null) f.include = true; } else delete f.covered;
  }

  const used = new Set(data.files.map((f) => f.group));
  data.groups = [...old.groups.filter((g) => g.key !== group.key), group].filter((g) => used.has(g.key));
  data.compare = { branch: t.branch, target: t.target || null, base: short(t.base), head: short(t.head), warnings: t.warnings.slice() };
  if (t.mode === 'branch') {
    const dirty = (git(t.repo, 'status', '--porcelain', '-z', '--untracked-files=all') || '').split('\0').filter((x) => /^.. /.test(x) && !isOwn(t, x.slice(3)));
    if (dirty.length) data.compare.warnings.push('Not included: ' + plural(dirty.length, 'uncommitted file'));
  }
  if (t.mode === 'sdd') Object.assign(data, { task: t.task.id, workflow: t.task.workflow, doc_status: t.task.status });
  if (withGitHub && t.git) data.pull_request = pullRequest(t);
  return data;
}

function pullRequest(t) {
  if (!gitLine(t.repo, 'remote')) return { none: true };
  const r = gh(t.repo, 'pr', 'view', '--json', 'number,title,url,baseRefName');
  if (r.ok && /^https:\/\//.test(r.value.url)) return { number: r.value.number, title: oneLine(r.value.title), url: r.value.url, base: r.value.baseRefName };
  return r.none ? { none: true } : { unavailable: true };
}
function defaultBranch(t) {
  const ref = gitLine(t.repo, 'symbolic-ref', '--quiet', '--short', 'refs/remotes/origin/HEAD');
  if (ref) return ref.replace(/^origin\//, '');
  const r = gh(t.repo, 'repo', 'view', '--json', 'defaultBranchRef');
  if (r.ok && r.value.defaultBranchRef && r.value.defaultBranchRef.name) return r.value.defaultBranchRef.name;
  return ['main', 'master'].find((b) => commitOf(t.repo, b)) || null;
}

/** What the agent still has to supply, one line per problem. */
function missingText(data) {
  const out = [];
  for (const f of data.files) {
    const need = [];
    if (f.include === null) { out.push(f.path + ': not in the plan — set include to true, or to false with a reason'); continue; }
    if (!f.include) { if (!oneLine(f.reason)) out.push(f.path + ': left out without a reason'); continue; }
    if (f.covered) continue;
    if (!['code', 'test', 'other'].includes(f.kind)) need.push('kind must be code, test, or other');
    if (!oneLine(f.summary)) need.push('summary');
    if (!f.document) {
      const [priority, why] = guessPriority(f.path, f.kind);
      if (!PRIORITIES.includes(f.priority)) need.push('priority must be high, medium, or low');
      else if (!oneLine(f.priority_reason) || (f.priority !== priority && ownReason(f))) need.push('priority_reason (priority is ' + f.priority + (f.priority === priority ? ', guessed from the path: ' + why + '; confirm or correct it' : '') + ')');
    }
    if (f.kind !== 'other' && f.state !== 'deleted') {
      if (!(f.verify || []).some(oneLine)) need.push('verify');
      if (!oneLine(f.expected)) need.push('expected');
      if (!(f.tests || []).length && !f.no_test) need.push('tests' + ((f.test_candidates || []).length ? ' (likely: ' + f.test_candidates.join(', ') + ')' : ' (none found by name: set no_test to true if there is none)'));
      if ((f.tests || []).length && f.no_test) need.push('tests or no_test, not both');
    }
    if (f.kind === 'other' && f.state !== 'deleted' && (f.verify || []).some(oneLine) && !oneLine(f.expected)) need.push('expected');
    for (const x of f.tests || []) {
      const label = 'test ' + (x.path || '?');
      if (!x.path) need.push(label + ' path');
      else if (x.state === 'missing') need.push(label + ' does not exist');
      if (!oneLine(x.command)) need.push(label + ' command');
      if (!['passed', 'failed', 'not run'].includes(x.result)) need.push(label + ' result (passed, failed, or not run)');
      else if (x.result !== 'passed' && !oneLine(x.reason)) need.push(label + ' reason');
    }
    const owner = f.kind === 'test' && data.files.find((x) => x.include && (x.test_candidates || []).includes(f.path));
    if (need.length) out.push(f.path + ': ' + (owner ? 'nothing, once it is in the tests of ' + owner.path + '; else ' : '') + 'missing ' + need.join('; '));
    if ((f.stale || []).length) out.push(f.path + ': ' + (f.stale.every((x) => x === 'no_test') ? 'a likely test now exists' : 'changed since its text was written') + ' — renew ' + f.stale.join(', ') +
      (f.stale.includes('no_test') ? ' (likely: ' + f.test_candidates.join(', ') + ')' : '') + ', then remove "stale"');
  }
  return out;
}

// ---------- rendering ----------

/** The view both documents are rendered from. Holds no date or revision, so it also tells whether the content changed. */
function viewOf(t, data) {
  const up = (p) => posix(path.relative(t.dir, path.join(t.repo, p)));
  const shown = data.files.filter((f) => f.include && !f.covered);
  const order = data.groups.map((g) => g.key);
  const lastChanged = (f) => { // told only when the files did not all change in the same step
    const label = (data.groups.find((g) => g.key === f.group) || {}).label || 'In the first revision';
    return order.length > 1 ? label[0].toLowerCase() + label.slice(1) : '';
  };
  const link = (f) => (f.state === 'deleted' ? null : { href: up(f.path), line: f.line || null });
  const entry = (f) => ({
    path: f.path, link: link(f), kind: f.kind, state: f.state, old_path: f.old_path || null, summary: oneLine(f.summary),
    priority: f.document ? null : f.priority, priority_reason: f.document ? '' : oneLine(f.priority_reason), last_changed: lastChanged(f),
    plan_item: t.mode === 'sdd' ? f.plan_item || 'Not in the plan' : null,
    no_test: f.state !== 'deleted' && !!f.no_test,
    tests: (f.tests || []).map((x) => ({ path: x.path, link: x.state === 'deleted' ? null : { href: up(x.path), line: null }, state: x.state,
      command: String(x.command).trim(), cwd: oneLine(x.cwd) || '.', setup: oneLine(x.setup), result: x.result, reason: oneLine(x.reason) })),
    verify: f.state === 'deleted' ? [] : (f.verify || []).map(oneLine).filter(Boolean), expected: f.state === 'deleted' ? '' : oneLine(f.expected),
  });
  const newest = (a, b) => order.indexOf(b.group) - order.indexOf(a.group);
  // Highest priority first; within a priority the newest changes first, then git's order.
  const section = (label, files) => {
    const compact = (f) => f.kind === 'other' && (f.document || f.priority === 'low');
    return { label, files: files.filter((f) => !compact(f)).sort(newest).map(entry), others: files.filter(compact).sort(newest).map(entry) };
  };
  const ranked = (p) => shown.filter((f) => !f.document && f.priority === p);
  const c = data.compare;
  const compared = t.mode === 'branch' ? '`' + c.branch + '` compared with `' + c.target + '` (' + c.base + '..' + c.head + ')'
    : t.mode === 'sdd' ? (c.base ? '`' + c.branch + '` since ' + c.base : 'files in the task records')
      : '`' + c.branch + '`: uncommitted changes' + (c.base ? ' since ' + c.base : '');
  const pr = data.pull_request || {};
  const left = data.files.filter((f) => f.include === false);
  const included = data.files.filter((f) => f.include);
  return {
    mode: t.mode,
    title: t.mode === 'sdd' ? data.task : t.mode === 'branch' ? c.branch + ' compared with ' + c.target : 'uncommitted changes',
    compared, file_count: included.length, untested_count: shown.filter((f) => f.kind === 'code' && f.no_test && f.state !== 'deleted').length,
    warnings: c.warnings.concat(pr.unavailable ? ['Pull request details are missing: gh is not available, not signed in, or could not reach GitHub'] : []),
    pull_request: pr.url ? { label: '#' + pr.number + ' ' + pr.title, url: pr.url, base: pr.base } : null,
    workflow: t.mode === 'sdd' ? data.workflow : null,
    priorities: PRIORITIES.map((p) => ({ priority: p, count: ranked(p).length })).filter((x) => x.count),
    groups: [...PRIORITIES.map((p) => section(p[0].toUpperCase() + p.slice(1) + ' priority', ranked(p))), section('Task documents', shown.filter((f) => f.document))]
      .filter((g) => g.files.length || g.others.length),
    left_out: left.map((f) => ({ path: f.path, reason: oneLine(f.reason) })),
  };
}

/** Mustache-like: {{name}} (as is), {{#name}}…{{/name}} (list, object, or truthy), {{^name}}…{{/name}} (empty). Tags alone on a line leave no line. */
function render(template, view) {
  const tokens = template.replace(/^[ \t]*(\{\{[#^/]\w+\}\})[ \t]*\r?\n/gm, '$1').split(/(\{\{[#^/]?\w+\}\})/);
  let pos = 0;
  const parse = (end) => {
    const nodes = [];
    while (pos < tokens.length) {
      const token = tokens[pos++];
      const tag = /^\{\{([#^/]?)(\w+)\}\}$/.exec(token);
      if (!tag) nodes.push(token);
      else if (tag[1] === '/') { if (tag[2] !== end) throw new Error('Template: unexpected ' + token); return nodes; }
      else nodes.push({ type: tag[1], name: tag[2], body: tag[1] ? parse(tag[2]) : null });
    }
    if (end) throw new Error('Template: {{#' + end + '}} is not closed');
    return nodes;
  };
  const write = (nodes, scopes) => nodes.map((n) => {
    if (typeof n === 'string') return n;
    const scope = scopes.find((s) => s !== null && typeof s === 'object' && n.name in s);
    const value = n.name === 'item' && !scope ? scopes[0] : scope && scope[n.name];
    const empty = !value || (Array.isArray(value) && !value.length);
    if (!n.type) return value === undefined || value === null ? '' : String(value);
    if (n.type === '^') return empty ? write(n.body, scopes) : '';
    if (empty) return '';
    return (Array.isArray(value) ? value : [value]).map((v) => write(n.body, [v, ...scopes])).join('');
  }).join('');
  return write(parse(null), [view]);
}

const hrefMd = (link) => link.href.split('/').map((s) => encodeURIComponent(s).replace(/[()'!*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase())).join('/') + (link.line ? '#L' + link.line : '');
/** Text from a person, an agent, or the repository: outside code spans, HTML and link brackets are shown, not interpreted. */
const textMd = (s) => String(s || '').split(/(`[^`]+`)/).map((p, i) => (i % 2 ? p : p.replace(/[\\<\[\]]/g, (c) => (c === '<' ? '&lt;' : '\\' + c)))).join('');
const nameMd = (s) => String(s).replace(/[\\`*_\[\]<>]/g, (c) => (c === '<' ? '&lt;' : c === '>' ? '&gt;' : '\\' + c));
const linkMd = (name, link) => (link ? '[' + nameMd(name) + '](' + hrefMd(link) + ')' : nameMd(name));

function renderMd(t, data, view, notes) {
  const code = (s) => { let fence = '```'; while (s.includes(fence)) fence += '`'; return ['  ' + fence + 'bash', ...s.split('\n').map((l) => '  ' + l), '  ' + fence].join('\n'); };
  const where = (cwd) => (cwd === '.' ? 'the repository root' : '`' + cwd + '`');
  const entry = (f) => ({
    link: linkMd(f.path, f.link), state: f.state + (f.old_path ? ' from ' + nameMd(f.old_path) : ''), summary: textMd(f.summary),
    priority: f.priority && f.priority[0].toUpperCase() + f.priority.slice(1), priority_reason: textMd(f.priority_reason), last_changed: f.last_changed,
    plan_item: f.plan_item && (f.plan_item === 'Not in the plan' ? f.plan_item : '[' + nameMd(f.plan_item) + '](plan.md)'), no_test: f.no_test,
    tests: f.tests.map((x) => ({ is_test: f.kind !== 'other', link: linkMd(x.path, x.link), state: x.state, command: code(x.command), where: where(x.cwd), setup: textMd(x.setup), result: x.result, reason: textMd(x.reason) })),
    verify: f.verify.map((s, i) => ({ n: i + 1, step: textMd(s) })), has_verify: f.verify.length > 0, expected: textMd(f.expected),
  });
  return render(fs.readFileSync(path.join(ASSETS, 'review_template.md'), 'utf8'), {
    sdd: t.mode === 'sdd', actor: data.by || 'review-dashboard', generated_at: data.updated, doc_status: data.doc_status,
    raw_title: String(view.title).replace(/["\\]/g, ''), title: nameMd(view.title), revision: data.revision, updated: data.updated.slice(0, 16).replace('T', ' ') + ' UTC',
    compared: view.compared, files_label: plural(view.file_count, 'file') + (view.priorities.length ? ' · ' + view.priorities.map((x) => x.count + ' ' + x.priority).join(', ') + ' priority' : ''), untested: view.untested_count,
    warnings: view.warnings.map((w) => ({ warning: textMd(w) })), warned: view.warnings.length > 0,
    pull_request: view.pull_request && { pr: '[' + textMd(view.pull_request.label) + '](' + view.pull_request.url + ')', pr_base: nameMd(view.pull_request.base) },
    workflow: view.workflow && { phase: view.workflow.phase, next: textMd(view.workflow.next), gates: view.workflow.gates.map((g) => g.gate + ' ' + g.state).join(' · ') },
    groups: view.groups.map((g) => ({ label: g.label, entries: g.files.map(entry), others: g.others.map(entry), others_label: g.others.length > 0 && g.files.length > 0 })),
    has_left_out: view.left_out.length > 0, left_out: view.left_out.map((f) => ({ path: nameMd(f.path), reason: textMd(f.reason) })),
    history: data.history.slice().reverse().map((h) => ({ rev: h.revision, change: textMd(h.change) })),
    notes_heading: NOTES_HEADING, notes,
  });
}

function renderHtml(data, view, notes) {
  const payload = Object.assign({}, view, { revision: data.revision, updated: data.updated, history: data.history, notes: notes === NOTES_EMPTY ? '' : notes });
  const json = JSON.stringify(payload).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  return fs.readFileSync(path.join(ASSETS, 'review_template.html'), 'utf8').replace('__REVIEW_DATA__', () => json);
}

/** Everything a person wrote after the notes heading; the heading is always the last section. */
function notesIn(text) {
  const lines = (text || '').split(/\r?\n/);
  const at = lines.indexOf(NOTES_HEADING);
  return (at < 0 ? '' : lines.slice(at + 1).join('\n').trim()) || NOTES_EMPTY;
}

const aboveNotes = (text) => text.split(/\r?\n/).slice(0, text.split(/\r?\n/).indexOf(NOTES_HEADING)).join('\n');

// ---------- commands ----------

const write = (file, text) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); };
const show = (t, file) => posix(path.relative(process.cwd(), path.join(t.dir, file))) || file;
const saveData = (t, data) => write(path.join(t.dir, DATA), JSON.stringify(data, null, 2) + '\n');
function stopIfClosed(t) { if (t.mode === 'sdd' && t.task.closed) fail('The task is closed: its review is final'); }
function stopIfEmpty(t, data) {
  if (data.files.some((f) => f.include !== false)) return;
  const branch = t.mode === 'working-tree' ? defaultBranch(t) : null;
  console.log('No changes found; nothing was written.');
  if (branch && branch !== t.branch) console.log('To review the whole branch instead: --base ' + branch);
  else if (t.git && gitLine(t.repo, 'rev-list', '--count', 'HEAD') === '1') console.log('The only commit has nothing before it to compare with, so it cannot be reviewed either: do not offer that.');
  if (fs.existsSync(path.join(t.dir, 'review.md'))) console.log('The existing ' + show(t, 'review.md') + ' describes earlier changes.');
  process.exit(0);
}

function collect(t) {
  stopIfClosed(t);
  const data = refresh(t, true);
  stopIfEmpty(t, data);
  const first = t.mode !== 'sdd' && !fs.existsSync(path.join(t.repo, OUT_DIR));
  saveData(t, data);
  const todo = missingText(data);
  console.log('✓ ' + show(t, DATA) + ': ' + plural(data.files.filter((f) => f.include !== false).length, 'changed file') + ', mode ' + t.mode);
  for (const w of data.compare.warnings) console.log('! ' + w);
  if (first && git(t.repo, 'check-ignore', '-q', OUT_DIR + '/x') === null) console.log('! ' + OUT_DIR + '/ is new: tell the user they can add it to .gitignore to keep reviews out of the repository');
  console.log(todo.length ? 'Fill in, then run build:\n  ' + todo.join('\n  ') : 'All text is current: run build');
}

function build(t, args) {
  stopIfClosed(t);
  if (!readData(t.dir)) fail('No ' + DATA + ' for this review: run collect first');
  const data = refresh(t, false);
  stopIfEmpty(t, data);
  if (args.html) data.html = true;
  if (args.by) data.by = oneLine(args.by).replace(/[{}",]/g, '');
  const todo = missingText(data);
  if (todo.length) { saveData(t, data); fail('Not built: text is missing or out of date\n  ' + todo.join('\n  ')); }

  const view = viewOf(t, data);
  const hash = sha(JSON.stringify(view));
  if (hash !== data.hash) {
    const was = new Map((data.built_files || []).map((f) => [f.path, f.fingerprint]));
    const now = data.files.filter((f) => f.include).map((f) => ({ path: f.path, fingerprint: f.fingerprint }));
    const added = now.filter((f) => !was.has(f.path)).length;
    const updated = now.filter((f) => was.has(f.path) && was.get(f.path) !== f.fingerprint).length;
    const gone = [...was.keys()].filter((p) => !now.some((f) => f.path === p)).length;
    const auto = [added && plural(added, 'file') + ' added', updated && plural(updated, 'file') + ' changed again', gone && plural(gone, 'file') + ' no longer changed'].filter(Boolean).join(', ');
    data.revision += 1;
    data.hash = hash;
    data.updated = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    data.history = data.history.concat({ revision: data.revision, change: oneLine(args.note) || (data.revision === 1 ? 'Created with ' + plural(now.length, 'file') : auto || 'Status or text updated') });
    data.built_files = now;
  }
  const notes = notesIn(read(path.join(t.dir, 'review.md')));
  // Rendered before anything is written, so a template error leaves the earlier documents as they were.
  const md = renderMd(t, data, view, notes);
  const html = data.html ? renderHtml(data, view, notes) : null;
  saveData(t, data);
  write(path.join(t.dir, 'review.md'), md);
  if (html) write(path.join(t.dir, 'review.html'), html);
  console.log('✓ ' + show(t, 'review.md') + ' — revision ' + data.revision + ', ' + plural(view.file_count, 'file') + ', ' + view.untested_count + ' without a test');
  if (html) console.log('✓ ' + show(t, 'review.html'));
}

function check(t) {
  const saved = readData(t.dir);
  if (!saved) fail('No ' + DATA + ' for this review: run collect first');
  const current = read(path.join(t.dir, 'review.md'));
  const problems = [];
  // A closed task's review is final: only the documents themselves are checked, not later changes to the repository.
  const closed = t.mode === 'sdd' && t.task.closed;
  const data = closed ? saved : refresh(t, false);
  if (!closed) problems.push(...missingText(data));
  const view = viewOf(t, data);
  const links = view.groups.flatMap((g) => [...g.files, ...g.others]).flatMap((f) => [f, ...f.tests]).filter((x) => x.link);
  for (const p of new Set(links.map((x) => x.path))) if (!fs.existsSync(path.join(t.repo, p))) problems.push(p + ': the link is broken, the file is not in the working folder');
  if (current === null) problems.push('review.md is not built yet');
  else if (!problems.length) {
    const notes = notesIn(current);
    if (!closed && sha(JSON.stringify(view)) !== data.hash) problems.push('review.md is out of date: run build');
    else if (aboveNotes(current) !== aboveNotes(renderMd(t, saved, view, notes))) problems.push('review.md was edited outside Reviewer notes: run build to restore it');
    if (data.html && read(path.join(t.dir, 'review.html')) !== renderHtml(saved, view, notes)) problems.push('review.html does not match review.md: run build');
  }
  if (problems.length) fail(plural(problems.length, 'problem') + '\n  ' + problems.join('\n  '));
  console.log('✓ ' + show(t, 'review.md') + ' is current (revision ' + saved.revision + ')');
}

const args = parseArgs(process.argv.slice(2));
const target = resolveTarget(args);
if (args.command === 'collect') collect(target);
else if (args.command === 'build') build(target, args);
else check(target);
