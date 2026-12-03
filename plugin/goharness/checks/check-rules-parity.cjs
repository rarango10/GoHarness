#!/usr/bin/env node
'use strict';

/**
 * Parity guard (L42).
 *
 * Two things of the method live written in more than one place, and nothing checked that they
 * said the same:
 *
 *   - The router's rules (`SKILL.md`)          ↔  the "Rules" of `CLAUDE.template.md`.
 *   - The router's cycle table                 ↔  the template's cycle table.
 *   - Each template in `assets/es/`            ↔  its twin in `assets/en/`.
 *
 * A rule fixed on one side and not the other breaks nothing visible: the plugin still validates,
 * and the project seeded tomorrow is born with the old version. This script turns that into a red.
 *
 * **Rules are compared by tag, not by wording.** Every rule carries an invisible comment above it,
 * `<!-- rule: done-means-verified -->`, just like the slots carry `<!-- slot: … -->`. Before,
 * the identity was the bold title, and that was enough while everything was in one language; once
 * translated, "`hecho` significa verificado" and "`done` means verified" would be two different
 * rules. The tag is never translated.
 *
 * The router summarizes: it has 4 rules and the template 11, and its fourth one joins two of the
 * template's (that is why it carries two tags). So the comparison goes in a single direction: every
 * tag of the router has to exist in the template.
 *
 * And a rule without a tag is a red: otherwise, a new rule written without a mark would stay out of
 * the comparison without anyone noticing.
 *
 * The contract template exists in English and in Spanish, and the router is compared against both.
 *
 * **The two languages are compared by structure, not by wording.** The two contract templates have
 * to carry the same `rule` and `slot` marks in the same order, and the same cycle table. Every
 * template has to have its twin in the other language, with the same skeleton: the same heading
 * levels in the same order, as many table rows and hidden comments, and the same `rule`/`slot`
 * marks. That catches the typical drift —a section added in one language and forgotten in the
 * other— without pretending to judge a translation. The marks are compared by name in every pair,
 * not only in the contract templates: counting comments let a slot renamed on one side of
 * `persistence-block.md` pass green (0.7).
 *
 * Up to 0.5.2 it also compared the repo's own `CLAUDE.md`, which was the calculator's contract.
 * That file stayed in `GoHarness-es`.
 *
 * **The marks were in Spanish until 0.6.1** (`regla`, `ranura`, and the slots `idioma`,
 * `correccion`, `higiene`; L63). Contracts seeded before keep them, and `harness-init` reads both
 * forms there. But the plugin only writes the new one: an old mark in the router or in a contract
 * template is a red, because the comparison below would skip it without a word.
 *
 * **The phrase of an unfilled slot has to fit on one line** (L76): `harness-init` looks for it with a
 * grep, and one split by the line wrap is a slot left empty that nobody sees.
 *
 * Usage: node plugin/goharness/checks/check-rules-parity.cjs
 * Exits 0 if there is parity, 1 if not.
 */

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..', '..');

const SKILLS = path.join(ROOT, 'plugin/goharness/skills');
const LANGS = ['en', 'es'];

const SOURCES = {
  router: {
    label: 'SKILL.md (router)',
    file: path.join(ROOT, 'plugin/goharness/SKILL.md'),
  },
};
for (const lang of LANGS) {
  SOURCES[lang] = {
    label: `${lang}/CLAUDE.template.md (harness-init)`,
    file: path.join(SKILLS, 'harness-init/assets', lang, 'CLAUDE.template.md'),
  };
}

const TAG = /^<!--\s*rule:\s*([\w-]+)\s*-->$/;
const OLD_MARK = /<!--\s*(?:regla|ranura):\s*[\w-]+\s*-->/g;
// The phrase of an unfilled slot. `harness-init` looks for it with a grep, line by line (L76).
const UNFILLED = ['ask before filling in', 'preguntá antes de completar'];
const UNFILLED_SPLIT = new RegExp(
  UNFILLED.map((p) => p.replaceAll(' ', '\\s+')).join('|'),
  'g',
);

function read(source) {
  if (!fs.existsSync(source.file)) {
    throw new Error(`${path.relative(ROOT, source.file)} does not exist`);
  }
  const text = fs.readFileSync(source.file, 'utf8');
  // HTML comments are dropped before parsing, except the rule tags. The template closes its rules
  // section with a "what does NOT go in this file" comment block that has its own bullets: they
  // are notes for whoever edits the template, not rules of the method.
  return text.replace(/<!--(?!\s*rule:)[\s\S]*?-->/g, '');
}

/**
 * A file's rules, as a list of tags. The list of rules is located by the tags and not by its
 * section's title, so translating the title doesn't make it disappear: it starts at the first tag
 * and ends at the first heading that comes after it.
 *
 * Each top-level item (`- ` or `1. `) is a rule and has to have at least one tag right above it.
 * The `- <...>` items are gaps for the project to fill in, not rules.
 */
function rules(text, label, errors) {
  const lines = text.split('\n');
  const from = lines.findIndex((l) => TAG.test(l.trim()));
  if (from === -1) {
    errors.push(`${label}: it has no \`<!-- rule: … -->\` tag.`);
    return [];
  }
  const tags = [];
  let waiting = [];
  for (const line of lines.slice(from)) {
    if (/^#{1,6}\s/.test(line)) break;
    const m = line.trim().match(TAG);
    if (m) {
      waiting.push(m[1]);
    } else if (/^(- |\d+\. )/.test(line) && !/^- </.test(line)) {
      if (waiting.length === 0) {
        errors.push(`${label}: rule without a tag:\n    "${line.trim().slice(0, 70)}…"`);
      }
      tags.push(...waiting);
      waiting = [];
    }
  }
  if (waiting.length > 0) {
    errors.push(`${label}: tag without a rule below it: ${waiting.join(', ')}.`);
  }
  for (const t of new Set(tags)) {
    if (tags.indexOf(t) !== tags.lastIndexOf(t)) {
      errors.push(`${label}: the tag "${t}" is repeated.`);
    }
  }
  return tags;
}

/** Rows of the cycle table: `| 4 | tasks.md | skill planning-tasks → workflow ... | ... |`. */
function cycleTable(text) {
  const rows = new Map();
  for (const line of text.split('\n')) {
    const m = line.match(/^\|\s*(\d+)\s*\|([^|]*)\|([^|]*)\|/);
    if (!m) continue;
    const step = Number(m[1]);
    // The producer is identified by the names between backticks, not by the prose around them:
    // the router says "skill `specify`, phase 1" and the template could say it another way.
    const producers = [...m[3].matchAll(/`([^`]+)`/g)].map((x) => x[1]);
    rows.set(step, producers.join(' + '));
  }
  return rows;
}

/** The `rule` and `slot` marks of a file, in order, as `rule:tdd`, `slot:stack`… */
function marks(raw) {
  return [...raw.matchAll(/<!--\s*(rule|slot):\s*([\w-]+)\s*-->/g)].map((m) => `${m[1]}:${m[2]}`);
}

/**
 * What must match between a template and its twin: the heading levels in order, the table rows and
 * the hidden comments. Lines inside code fences don't count as headings (`# comment` in bash).
 */
function skeleton(raw) {
  let fenced = false;
  const headings = [];
  let tableRows = 0;
  for (const line of raw.split('\n')) {
    if (line.startsWith('```')) fenced = !fenced;
    if (fenced) continue;
    const h = line.match(/^(#{1,6})\s/);
    if (h) headings.push(h[1].length);
    if (line.startsWith('|')) tableRows++;
  }
  return {
    headings: headings.join(' '),
    tableRows,
    comments: (raw.match(/<!--/g) || []).length,
  };
}

/** Every `skills/<skill>/assets/<lang>/*.md`, as `<skill>/<file>` → set of languages it exists in. */
function templatesByLang() {
  const found = new Map();
  for (const skill of fs.readdirSync(SKILLS)) {
    for (const lang of LANGS) {
      const dir = path.join(SKILLS, skill, 'assets', lang);
      if (!fs.existsSync(dir)) continue;
      for (const file of fs.readdirSync(dir).filter((x) => x.endsWith('.md'))) {
        const key = `${skill}/${file}`;
        if (!found.has(key)) found.set(key, new Set());
        found.get(key).add(lang);
      }
    }
  }
  return found;
}

function setDifference(a, b) {
  return [...a].filter((x) => !b.has(x));
}

function main() {
  const errors = [];

  // --- The plugin writes only the new form of the marks ---
  for (const source of Object.values(SOURCES)) {
    const old = fs.readFileSync(source.file, 'utf8').match(OLD_MARK);
    if (old) errors.push(`${source.label}: old form of a mark, write it as rule/slot: ${old.join(', ')}.`);
  }

  const router = read(SOURCES.router);
  const routerRules = new Set(rules(router, SOURCES.router.label, errors));
  const routerTable = cycleTable(router);
  let templateRules = 0;

  // --- Router ↔ each contract template ---
  for (const lang of LANGS) {
    const source = SOURCES[lang];
    const text = read(source);
    const tRules = new Set(rules(text, source.label, errors));
    templateRules = tRules.size;
    for (const r of setDifference(routerRules, tRules)) {
      errors.push(`Rule "${r}" of the router is missing from ${source.label}.`);
    }

    const tTable = cycleTable(text);
    const steps = new Set([...routerTable.keys(), ...tTable.keys()]);
    for (const step of [...steps].sort((a, b) => a - b)) {
      const inRouter = routerTable.get(step);
      const inTemplate = tTable.get(step);
      if (inRouter === undefined) {
        errors.push(`Step ${step}: it is in ${source.label} and missing from the router.`);
      } else if (inTemplate === undefined) {
        errors.push(`Step ${step}: it is in the router and missing from ${source.label}.`);
      } else if (inRouter !== inTemplate) {
        errors.push(
          `Step ${step}: different producers.\n    router:   ${inRouter}\n    ${lang}: ${inTemplate}`,
        );
      }
    }
  }

  // --- The two contract templates carry the same marks, in the same order ---
  const [enMarks, esMarks] = LANGS.map((l) => marks(fs.readFileSync(SOURCES[l].file, 'utf8')));
  if (enMarks.join() !== esMarks.join()) {
    const onlyEn = enMarks.filter((m) => !esMarks.includes(m));
    const onlyEs = esMarks.filter((m) => !enMarks.includes(m));
    errors.push(
      'The marks of the contract templates differ' +
        (onlyEn.length || onlyEs.length
          ? ` (only in en: ${onlyEn.join(', ') || '—'}; only in es: ${onlyEs.join(', ') || '—'}).`
          : ': same marks, different order.'),
    );
  }

  // --- Every template has its twin, with the same skeleton ---
  const templates = templatesByLang();
  for (const [key, langs] of templates) {
    const missing = LANGS.filter((l) => !langs.has(l));
    if (missing.length) {
      errors.push(`${key}: it has no twin in ${missing.join(', ')}.`);
      continue;
    }
    const [skill, file] = key.split('/');
    const [en, es] = LANGS.map((l) => {
      const raw = fs.readFileSync(path.join(SKILLS, skill, 'assets', l, file), 'utf8');
      const split = (raw.match(UNFILLED_SPLIT) || []).filter((m) => m.includes('\n'));
      if (split.length) {
        errors.push(`${skill}/${l}/${file}: ${split.length} unfilled-slot phrase split across lines; the grep of harness-init doesn't see it.`);
      }
      return { ...skeleton(raw), marks: marks(raw).join(', ') || '—' };
    });
    for (const k of Object.keys(en)) {
      if (en[k] !== es[k]) errors.push(`${key}: different ${k} (en: ${en[k]} · es: ${es[k]}).`);
    }
  }

  if (errors.length > 0) {
    console.error('Drift between the templates and the router:\n');
    for (const e of errors) console.error(`  - ${e}`);
    console.error(
      '\nA rule fixed on one side and not the other is born old in the next project.',
    );
    process.exit(1);
  }

  console.log(
    `Parity: no drift (${templateRules} rules in each contract template, ${routerRules.size} tags in the router, ${routerTable.size} steps in the cycle, ${templates.size} templates in en and es).`,
  );
}

main();
