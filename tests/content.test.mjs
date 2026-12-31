// Lightweight consistency checks (node --test tests/). No extra dependencies required.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(path.join(root, rel), 'utf8');
const locales = ['en', 'tr'];
const messages = Object.fromEntries(
  locales.map((l) => [l, JSON.parse(read(`messages/${l}.json`))]),
);

function flattenKeys(obj, prefix = '') {
  return Object.entries(obj).flatMap(([key, value]) =>
    value && typeof value === 'object'
      ? flattenKeys(value, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );
}

function get(obj, dotted) {
  return dotted.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
}

test('en and tr message files expose the same keys', () => {
  const en = flattenKeys(messages.en).sort();
  const tr = flattenKeys(messages.tr).sort();
  assert.deepEqual(tr, en);
});

test('no message value is empty', () => {
  for (const locale of locales) {
    for (const key of flattenKeys(messages[locale])) {
      const value = get(messages[locale], key);
      assert.ok(typeof value === 'string' && value.trim().length > 0, `${locale}:${key} is empty`);
    }
  }
});

test('every game status has a localized label', () => {
  const statuses = [
    ...read('src/types/game.ts').matchAll(
      /^export const GAME_STATUSES = \[([\s\S]*?)\] as const;/gm,
    ),
  ].flatMap((m) => [...m[1].matchAll(/'([a-z-]+)'/g)].map((s) => s[1]));
  assert.ok(statuses.length >= 6, 'status list should be parsed');
  for (const locale of locales) {
    for (const status of statuses) {
      assert.ok(messages[locale].games.status[status], `missing status label: ${locale}/${status}`);
    }
  }
});

test('every game in src/data/games.ts has a description and status message', () => {
  const source = read('src/data/games.ts');
  const entries = [...source.matchAll(/descriptionKey:\s*'([^']+)'[\s\S]*?status:\s*'([^']+)'/g)];
  assert.ok(entries.length >= 1, 'at least one game must be defined');
  for (const [, key, status] of entries) {
    for (const locale of locales) {
      assert.ok(
        messages[locale].games.items[key]?.description,
        `missing description: ${locale}/${key}`,
      );
      assert.ok(messages[locale].games.status[status], `missing status: ${locale}/${status}`);
    }
  }
});

test('no fabricated placeholder games from the reference are present', () => {
  const stripComments = (text) =>
    text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  const source = `${stripComments(read('src/data/games.ts'))}\n${read('messages/en.json')}\n${read('messages/tr.json')}`;
  for (const banned of ['Valoris', 'Echoes']) {
    assert.ok(!source.includes(banned), `${banned} must not appear as game content`);
  }
});

test('checked-in assets referenced by config exist', () => {
  const config = read('src/config/site.config.ts');
  const paths = [...config.matchAll(/src:\s*'(\/[^']+)'/g)].map((m) => m[1]);
  assert.ok(paths.length >= 4);
  for (const publicPath of paths) {
    assert.ok(
      readFileSync(path.join(root, 'public', publicPath.slice(1))).length > 0,
      `missing ${publicPath}`,
    );
  }
});

test('locales and default locale match the routing config', () => {
  assert.match(read('src/i18n/routing.ts'), /locales:\s*\['en',\s*'tr'\]/);
  assert.match(read('src/i18n/routing.ts'), /defaultLocale:\s*'en'/);
  for (const locale of locales) {
    assert.ok(messages[locale].metadata.title.includes('Zeno Interactive'));
  }
});
