import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(p, 'utf8');

describe('theme switching', () => {
  it('falls back to the OS theme when storage is blocked', () => {
    const base = read('src/layouts/Base.astro');
    expect(base).toContain("try { stored = localStorage.getItem('theme'); } catch {}");
    expect(base).toContain("matchMedia('(prefers-color-scheme: dark)').matches");
  });

  it('toggles on any click of the switch, not only the bead', () => {
    const chain = read('src/components/PullChain.astro');
    const click = chain.slice(chain.indexOf("pull.addEventListener('click'"), chain.indexOf("media.addEventListener('change'"));
    expect(click).not.toContain('closest');
    expect(click).toContain('toggle()');
  });

  it('does not pin the theme when the system appearance changes', () => {
    const chain = read('src/components/PullChain.astro');
    expect(chain).toContain("apply(media.matches ? 'dark' : 'light', false)");
  });

  it('paints the bead and hint from the theme attribute before JS runs', () => {
    const chain = read('src/components/PullChain.astro');
    expect(chain).toContain(':global([data-theme="dark"]) .bead');
    expect(chain).toContain('class="for-light"');
    expect(chain).toContain('class="for-dark"');
  });

  it('keeps Safari Adaptive Dark Mode out of the light theme', () => {
    const tokens = read('src/styles/tokens.css');
    expect(tokens).toContain('color-scheme: light;\n  color-scheme: light only;');
    const dark = tokens.slice(tokens.indexOf("[data-theme='dark']"));
    expect(dark).toContain('color-scheme: dark;');
  });
});

describe('desk rulers', () => {
  const canvas = read('src/scripts/canvas.ts');

  it('reads the ruler ink token on every draw', () => {
    const draw = canvas.slice(canvas.indexOf('function drawRuler'), canvas.indexOf('function drawStrings'));
    expect(draw).toContain("cssVar('--ruler-ink'");
  });

  it('redraws whenever the theme attribute changes', () => {
    expect(canvas).toContain('new MutationObserver(onTheme)');
    expect(canvas).toContain("attributeFilter: ['data-theme']");
    expect(canvas).not.toContain("document.addEventListener('themechange'");
  });
});
