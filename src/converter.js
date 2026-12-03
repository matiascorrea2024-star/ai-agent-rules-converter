/**
 * Zero-dependency converter between Cursor (.cursorrules / .mdc), Claude Code (CLAUDE.md),
 * Antigravity / OpenAI Codex (AGENTS.md), Windsurf (.windsurfrules), and GitHub Copilot
 * (.github/copilot-instructions.md).
 */

export const SUPPORTED_FORMATS = ['claude', 'cursor-mdc', 'cursorrules', 'agents', 'windsurf', 'copilot'];

export function parseSourceRule(rawText, fallbackName = 'project-rules') {
  const text = String(rawText || '').replace(/\r\n/g, '\n').trim();
  let frontmatter = {};
  let body = text;

  // Strip Cursor .mdc or YAML frontmatter cleanly
  const fmMatch = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (fmMatch) {
    const fmRaw = fmMatch[1];
    body = fmMatch[2].trim();
    for (const line of fmRaw.split('\n')) {
      const idx = line.indexOf(':');
      if (idx === -1) continue;
      const k = line.slice(0, idx).trim();
      const v = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
      if (k) frontmatter[k] = v;
    }
  }

  // Extract first H1 heading if present
  const h1Match = body.match(/^#\s+(.+)$/m);
  const title = frontmatter.description || (h1Match ? h1Match[1].trim() : fallbackName);
  const globs = frontmatter.globs || '**/*';
  const alwaysApply = frontmatter.alwaysApply !== undefined
    ? String(frontmatter.alwaysApply).toLowerCase() === 'true'
    : true;

  return { title, globs, alwaysApply, body };
}

export function renderFormat(parsed, targetFormat) {
  const { title, globs, alwaysApply, body } = parsed;
  const cleanBody = body.trim();
  const hasH1 = /^#\s+/m.test(cleanBody);
  const safeYaml = (s) => JSON.stringify(String(s || '').replace(/\r?\n/g, ' ').trim());

  switch (targetFormat) {
    case 'cursor-mdc': {
      return [
        '---',
        `description: ${safeYaml(title)}`,
        `globs: ${safeYaml(globs)}`,
        `alwaysApply: ${alwaysApply ? 'true' : 'false'}`,
        '---',
        '',
        hasH1 ? cleanBody : `# ${title}\n\n${cleanBody}`,
        '',
      ].join('\n');
    }
    case 'claude': {
      return [
        `<!-- Generated for Claude Code (CLAUDE.md) -->`,
        hasH1 ? cleanBody : `# CLAUDE.md — ${title}\n\n${cleanBody}`,
        '',
        '## Verification Gate',
        '- Before declaring any task complete, run the relevant build, typecheck, and unit tests and inspect real output.',
        '',
      ].join('\n');
    }
    case 'agents': {
      return [
        `<!-- Generated for AGENTS.md (Codex / Antigravity / Open Standard) -->`,
        hasH1 ? cleanBody : `# AGENTS.md — ${title}\n\n${cleanBody}`,
        '',
        '## Agent Execution Contract',
        '- Keep diffs minimal and surgical; never invent undocumented APIs or silence failing checks.',
        '',
      ].join('\n');
    }
    case 'windsurf': {
      return [
        `# Scope: ${globs}`,
        '',
        hasH1 ? cleanBody : `# Windsurf Rules — ${title}\n\n${cleanBody}`,
        '',
      ].join('\n');
    }
    case 'copilot': {
      return [
        `<!-- .github/copilot-instructions.md -->`,
        hasH1 ? cleanBody : `# GitHub Copilot Instructions — ${title}\n\n${cleanBody}`,
        '',
      ].join('\n');
    }
    case 'cursorrules': {
      return `${cleanBody}\n`;
    }
    default:
      throw new Error(`Unsupported target format "${targetFormat}". Supported: ${SUPPORTED_FORMATS.join(', ')}`);
  }
}

export function convertRule(rawText, targetFormat, fallbackName = 'project-rules') {
  const parsed = parseSourceRule(rawText, fallbackName);
  return renderFormat(parsed, targetFormat);
}
