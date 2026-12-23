#!/usr/bin/env node
/*
 * compose_profile.js — builds one helper's instruction from base.md, the profiles a profile extends, and the profile,
 * keeping only the `### {stack}` sections under each `## Stacks` heading that match the work item's stacks, then
 * appending the unit type's section of its catalog (see references/orchestration.md).
 *
 * Reads (never writes): references/roles/*.md and references/units/*.md of this skill.
 * Prints:               the composed instruction (Markdown, frontmatter removed) to stdout, or to --out; a size summary to stderr.
 *
 * Usage:
 *   compose_profile.js --profile <name> [--stack <id>[,<id>...]] [--unit <type>] [--out <file>]
 *   compose_profile.js --list
 *
 *   --profile  a profile file name without .md, e.g. frontend_developer.
 *   --stack    the stack ids the work item uses, e.g. react or airflow,spark,postgresql. Omitted: every stack section is kept.
 *              A section heading may give several ids, separated by " · " (e.g. `### web · react · vue · angular`).
 *   --unit     a unit type, e.g. fe.view: appends its catalog's opening lines and its `### {type}` section.
 *   --list     prints each profile, what it extends, and its stack ids.
 *
 * Frontmatter `extends: [a.md, b.md#id1+id2!id3+id4]` lists the files composed before the profile, in order.
 *   #ids  fixes the stack sections kept from that file, whatever --stack says.
 *   !ids  drops every `### {id}` section of that file, wherever it is (e.g. `backend_developer.md!rest+grpc`).
 * Files are included once. An inherited file loses its `**Takes**` paragraph, and its `## Stacks` section when no stack
 * section matches. An id (--stack, #, or !) that matches no section is an error.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'references', 'roles');
const UNITS = path.join(__dirname, '..', 'references', 'units');
const CATALOG = { fe: 'frontend.md', be: 'backend.md', db: 'database.md', de: 'data_engineering.md', ops: 'devops.md', qa: 'qa.md' };

function fail(msg) { process.stderr.write(`compose_profile: ${msg}\n`); process.exit(1); }

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--list') args.list = true;
    else if (a === '--profile' || a === '--stack' || a === '--unit' || a === '--out') {
      if (i + 1 >= argv.length) fail(`${a} needs a value`);
      args[a.slice(2)] = argv[++i];
    } else fail(`unknown argument: ${a}`);
  }
  return args;
}

function read(file) {
  const p = path.join(DIR, file);
  if (!fs.existsSync(p)) fail(`no such profile file: ${file}`);
  const text = fs.readFileSync(p, 'utf8');
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  const front = m ? m[1] : '';
  const body = m ? text.slice(m[0].length) : text;
  const ext = front.match(/^extends:\s*\[(.*)\]\s*$/m);
  const extendsList = ext ? ext[1].split(',').map((s) => s.trim()).filter(Boolean) : [];
  return { body, extendsList };
}

// Splits a body into: before `## Stacks`, the intro, the `###` sections, and the rest after the next `## ` heading.
function splitStacks(body) {
  const lines = body.split('\n');
  const start = lines.findIndex((l) => /^## Stacks\s*$/.test(l));
  if (start < 0) return null;
  let end = lines.findIndex((l, i) => i > start && /^## /.test(l));
  if (end < 0) end = lines.length;
  const inner = lines.slice(start + 1, end);
  const intro = [];
  const sections = [];
  for (const l of inner) {
    const h = l.match(/^### (.+?)\s*$/);
    if (h) sections.push({ ids: h[1].split(' · ').map((s) => s.trim()), lines: [l] });
    else if (sections.length) sections[sections.length - 1].lines.push(l);
    else intro.push(l);
  }
  return { before: lines.slice(0, start), heading: lines[start], intro, sections, after: lines.slice(end) };
}

function stackIds(body) {
  const s = splitStacks(body);
  return s ? s.sections.map((x) => x.ids.join(' · ')) : [];
}

// Removes every `### {id}` section (up to the next heading of level 1-3) whose ids include one of `drop`.
function dropSections(body, drop, dropped) {
  if (!drop) return body;
  const out = [];
  let skipping = false;
  for (const l of body.split('\n')) {
    const h3 = l.match(/^### (.+?)\s*$/);
    if (h3) {
      const hit = h3[1].split(' · ').map((s) => s.trim()).filter((id) => drop.includes(id));
      hit.forEach((id) => dropped.add(id));
      skipping = hit.length > 0;
    } else if (/^#{1,2} /.test(l)) skipping = false;
    if (!skipping) out.push(l);
  }
  return out.join('\n');
}

// Removes the `**Takes**` paragraph: it tells the lead when to pick a profile, not the sub-agent what to do.
function dropTakes(body) {
  return body.replace(/^\*\*Takes\*\*:[\s\S]*?(\n\n|$)/m, '');
}

function filterStacks(body, wanted, matched) {
  const s = splitStacks(body);
  if (!s || !wanted) return body;
  const kept = s.sections.filter((x) => x.ids.some((id) => wanted.includes(id)));
  kept.forEach((x) => x.ids.forEach((id) => { if (wanted.includes(id)) matched.add(id); }));
  if (!kept.length) return [...s.before, ...s.after].join('\n');
  const keptLines = kept.flatMap((x) => x.lines);
  return [...s.before, s.heading, ...s.intro, ...keptLines, ...s.after].join('\n');
}

function compose(profile, wanted) {
  const seen = new Set();
  const parts = [];
  const matched = new Set();
  const visit = (spec, stacks, inherited) => {
    const [head, dropSpec] = spec.split('!');
    const [file, fixed] = head.split('#');
    if (seen.has(file)) return;
    seen.add(file);
    const { body, extendsList } = read(file);
    const own = fixed ? fixed.split('+') : stacks;
    const drop = dropSpec ? dropSpec.split('+') : null;
    for (const e of extendsList) visit(e, stacks, true);
    let text = dropSections(body, drop, new Set());
    if (drop) {
      const missing = drop.filter((id) => !new RegExp(`^### (.* · )?${id}( · .*)?\\s*$`, 'm').test(body));
      if (missing.length) fail(`${file}: section id(s) ${missing.join(', ')} to drop not found`);
    }
    if (inherited) text = dropTakes(text);
    if (fixed) {
      const kept = new Set();
      text = filterStacks(text, own, kept);
      const missing = own.filter((id) => !kept.has(id));
      if (missing.length) fail(`${file}: stack id(s) ${missing.join(', ')} not found`);
    } else text = filterStacks(text, own, matched);
    parts.push({ file, body: text.replace(/\n{3,}/g, '\n\n').trim() });
  };
  visit(`${profile}.md`, wanted, false);
  if (wanted) {
    const missing = wanted.filter((id) => !matched.has(id));
    if (missing.length) {
      const all = parts.flatMap((p) => stackIds(read(p.file).body));
      fail(`stack id(s) ${missing.join(', ')} match no section; available: ${all.join('; ') || 'none'}`);
    }
  }
  return parts;
}

// The unit type's catalog: its opening lines (after the title, before the first `## `) and its `### {type}` section.
function unit(type) {
  const file = CATALOG[type.split('.')[0]];
  if (!file) fail(`unit type ${type}: unknown prefix; use one of ${Object.keys(CATALOG).map((k) => k + '.').join(', ')}`);
  const lines = fs.readFileSync(path.join(UNITS, file), 'utf8').split('\n');
  const firstH2 = lines.findIndex((l) => /^## /.test(l));
  const intro = lines.slice(1, firstH2 < 0 ? lines.length : firstH2).join('\n').trim();
  const start = lines.findIndex((l) => new RegExp('^### ' + type.replace('.', '\\.') + '\\b').test(l));
  if (start < 0) {
    const types = lines.map((l) => (l.match(/^### (\S+)/) || [])[1]).filter(Boolean);
    fail(`unit type ${type} not found in ${file}; available: ${types.join(', ')}`);
  }
  let end = lines.findIndex((l, i) => i > start && /^#{1,3} /.test(l));
  if (end < 0) end = lines.length;
  return `## Unit type: ${type}\n${intro}\n\n${lines.slice(start + 1, end).join('\n').trim()}`;
}

function list() {
  const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.md') && f !== 'README.md' && f !== 'base.md').sort();
  for (const f of files) {
    const { body, extendsList } = read(f);
    process.stdout.write(`${f.replace(/\.md$/, '')}\n  extends: ${extendsList.join(', ') || '-'}\n  stacks:  ${stackIds(body).join('; ') || '-'}\n`);
  }
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.list) return list();
  if (!args.profile) fail('give --profile <name> or --list');
  const wanted = args.stack ? args.stack.split(',').map((s) => s.trim()).filter(Boolean) : null;
  const parts = compose(args.profile, wanted);
  if (args.unit) parts.push({ file: `units/${CATALOG[args.unit.split('.')[0]] || '?'}#${args.unit}`, body: unit(args.unit) });
  const out = parts.map((p) => p.body).join('\n\n') + '\n';
  if (args.out) fs.writeFileSync(args.out, out);
  else process.stdout.write(out);
  const words = out.split(/\s+/).filter(Boolean).length;
  process.stderr.write(`composed ${parts.map((p) => p.file).join(' + ')} | stacks: ${wanted ? wanted.join(', ') : 'all'} | ${words} words\n`);
}

main();
