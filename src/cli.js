#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { convertRule, SUPPORTED_FORMATS } from './converter.js';

function printHelp() {
  console.log(`ai-agent-rules-converter (zero dependencies)

Usage:
  node cli.js --in <source-file> --to <format> [--out <output-file>]
  node cli.js --in <source-file> --all --out-dir <dir>

Formats: ${SUPPORTED_FORMATS.join(', ')}
`);
}

const args = process.argv.slice(2);
const getArg = (flag) => {
  const i = args.indexOf(flag);
  if (i < 0 || i + 1 >= args.length) return null;
  const val = args[i + 1];
  if (val.startsWith('--')) return null;
  return val;
};

if (args.includes('--help') || args.includes('-h') || !args.length) {
  printHelp();
  process.exit(0);
}

const inFile = getArg('--in');
let isFile = false;
try {
  isFile = Boolean(inFile && fs.statSync(inFile).isFile());
} catch {
  isFile = false;
}
if (!isFile) {
  console.error('Error: --in <existing-file> is required (must be a readable file, not a directory).');
  process.exit(1);
}
const raw = fs.readFileSync(inFile, 'utf8');
const baseName = path.basename(inFile, path.extname(inFile));

if (args.includes('--all')) {
  const outDir = path.resolve(getArg('--out-dir') || './converted-rules');
  fs.mkdirSync(outDir, { recursive: true });
  const map = {
    claude: 'CLAUDE.md',
    agents: 'AGENTS.md',
    'cursor-mdc': `${baseName}.mdc`,
    cursorrules: '.cursorrules',
    windsurf: '.windsurfrules',
    copilot: 'copilot-instructions.md',
  };
  for (const [fmt, fname] of Object.entries(map)) {
    fs.writeFileSync(path.join(outDir, fname), convertRule(raw, fmt, baseName), 'utf8');
  }
  console.log(`Converted ${inFile} -> all ${Object.keys(map).length} formats inside ${outDir}`);
  process.exit(0);
}

const target = getArg('--to');
if (!target || !SUPPORTED_FORMATS.includes(target)) {
  console.error(`Error: --to must be one of: ${SUPPORTED_FORMATS.join(', ')}`);
  process.exit(1);
}
const out = convertRule(raw, target, baseName);
const outFile = getArg('--out');
if (outFile) {
  fs.mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true });
  fs.writeFileSync(outFile, out, 'utf8');
  console.log(`Wrote ${outFile}`);
} else {
  process.stdout.write(out);
}
