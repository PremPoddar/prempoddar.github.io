import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const showcase = readFileSync('src/components/AppShowcase.astro', 'utf8');

describe('app cards', () => {
  it('opens the app site from the Open control', () => {
    expect(showcase).toMatch(/<a class="open" href=\{d\.links\.site\} \{\.\.\.externalLink\(d\.links\.site\)\}>Open \{d\.title\}/);
  });

  it('sends off-site links to a new tab, safely', () => {
    expect(showcase).toContain('externalLink(d.links.github)');
    expect(showcase).not.toMatch(/rel="noopener"/);
  });

  it('keeps the whole card clickable', () => {
    expect(showcase).toContain('<a class="card-hit"');
    expect(showcase).toContain('.card-hit { position: absolute; inset: 0; z-index: 1; }');
  });

  it('keeps the Open control in the accent colour', () => {
    expect(showcase).toMatch(/\.actions a\.open \{[^}]*background: var\(--accent\)/);
  });
});
