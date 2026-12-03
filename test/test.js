import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { parseSourceRule, convertRule, SUPPORTED_FORMATS } from '../src/converter.js';

const sampleMdc = `---
description: "Next.js Security & Server Actions"
globs: "src/**/*.{ts,tsx}"
alwaysApply: false
---

# Next.js Security Rules

- Always validate Server Action inputs with Zod before touching the database.
- Never leak server environment variables into Client Components.
`;

const parsed = parseSourceRule(sampleMdc);
assert.equal(parsed.title, 'Next.js Security & Server Actions');
assert.equal(parsed.globs, 'src/**/*.{ts,tsx}');
assert.equal(parsed.alwaysApply, false);

for (const fmt of SUPPORTED_FORMATS) {
  const out = convertRule(sampleMdc, fmt);
  assert.ok(out.includes('Always validate Server Action inputs'), `Missing body in ${fmt}`);
}

const mdcOut = convertRule('# Plain Rule\n- No eval().', 'cursor-mdc');
assert.ok(mdcOut.startsWith('---\ndescription: "Plain Rule"'));
assert.ok(mdcOut.includes('alwaysApply: true'));

assert.throws(() => convertRule('x', 'invalid-fmt'), /Unsupported target format/);

// CLI smoke test from outside package root
const pkgRoot = new URL('..', import.meta.url);
const cliOut = execFileSync('node', ['src/cli.js', '--in', 'starters/01-nodejs-ssrf-security.md', '--to', 'cursor-mdc'], { cwd: pkgRoot, encoding: 'utf8' });
assert.ok(cliOut.includes('alwaysApply:'));
assert.ok(cliOut.includes('SSRF'));

console.log('ALL AI-AGENT-RULES-CONVERTER TESTS PASSED (100%)');
