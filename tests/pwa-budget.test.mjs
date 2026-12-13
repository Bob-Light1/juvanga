import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { writePwa } from '../scripts/pwa.mjs';

// JUV-122 (ADR-017): only scripts that a prerendered page loads at first count towards the budget.
function site(files) {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'juvanga-pwa-'));
  for (const [name, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(out, name)), { recursive: true });
    fs.writeFileSync(path.join(out, name), content);
  }
  return out;
}

test('the budget counts page scripts and reports lazily loaded chunks apart', () => {
  const entry = 'console.log("entry");'.repeat(50);
  const shared = 'export const shared = 1;'.repeat(20);
  const lazy = 'export const runtime = "animation";'.repeat(400);
  const out = site({
    'index.html': '<script src="/theme.js"></script><link rel="modulepreload" href="/assets/shared.js"><script type="module" src="/assets/entry.js"></script>',
    'theme.js': 'document.documentElement.dataset.theme = "auto";',
    'favicon.ico': 'icon',
    'assets/entry.js': entry, 'assets/shared.js': shared, 'assets/lazy.js': lazy,
  });
  const logged = [];
  const log = console.log;
  console.log = line => logged.push(line);
  try {
    const { report } = writePwa(out, { pages: ['/'], media: [] });
    const size = file => gzipSync(fs.readFileSync(path.join(out, file))).length;
    assert.equal(report.javascriptGzipBytes, size('theme.js') + size('assets/entry.js') + size('assets/shared.js'));
    assert.equal(report.deferredJavascriptGzipBytes, size('assets/lazy.js'));
    assert.match(logged.join('\n'), /bytes gzip initial JS; \d+ bytes gzip deferred JS;/u);
  } finally {
    console.log = log;
    fs.rmSync(out, { recursive: true, force: true });
  }
});

test('a page script over the budget still fails the build', () => {
  const big = Array.from({ length: 120_000 }, (_, index) => `v${index * 7919 % 100003}`).join(';');
  const out = site({
    'index.html': '<script type="module" src="/assets/entry.js"></script>',
    'theme.js': '', 'favicon.ico': 'icon', 'assets/entry.js': big,
  });
  const log = console.log;
  console.log = () => {};
  try {
    assert.ok(gzipSync(big).length > 250 * 1024, 'fixture must exceed the budget');
    assert.throws(() => writePwa(out, { pages: ['/'], media: [] }), /exceeds the JavaScript or initial-image budget/u);
  } finally {
    console.log = log;
    fs.rmSync(out, { recursive: true, force: true });
  }
});
