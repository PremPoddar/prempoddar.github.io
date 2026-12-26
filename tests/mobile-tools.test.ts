import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(p, 'utf8');

describe('homepage phone navigation', () => {
  it('shows the shared menu on phones and hides the bottom pill there', () => {
    const home = read('src/pages/index.astro');
    expect(home).toContain("import Nav from '../components/Nav.astro'");
    expect(home).toContain('<Nav />');
    expect(home).toMatch(/\.home-nav\s*{\s*display:\s*none;\s*}/);
    expect(home).toMatch(/@media \(max-width: 40rem\)\s*{\s*\.home-nav\s*{\s*display:\s*block;\s*}/);

    const workbench = read('src/components/canvas/Workbench.astro');
    expect(workbench).toMatch(/@media \(max-width: 40rem\)\s*{\s*\.pill\s*{\s*display:\s*none;\s*}/);
    expect(workbench).not.toMatch(/@media \(max-width: 30rem\)/);
  });
});

describe('footer on phones', () => {
  it('breaks the sentence at a chosen point and aligns with the sheet text', () => {
    const footer = read('src/components/Footer.astro');
    expect(footer).toContain('class="ask"');
    expect(footer).toContain('class="write"');
    expect(footer).toMatch(/\.write\s*{\s*display:\s*block;\s*}/);
    expect(footer).toContain('footer.sheet-foot');

    const page = read('src/layouts/Page.astro');
    expect(page).toContain('<Footer sheet={!full} />');
  });
});

describe('mobile menu drawer', () => {
  it('keeps the drawer and close button above the backdrop', () => {
    const nav = read('src/components/Nav.astro');
    const phone = nav.slice(nav.indexOf('@media (max-width: 40rem)'));
    expect(phone).toMatch(/\.topbar\s*{[^}]*z-index:\s*30;/);
    expect(nav).toContain('z-index: 20;');
    expect(nav).toContain('z-index: 21;');
    expect(phone).toMatch(/padding:\s*3\.6rem 0\.8rem 1\.2rem;/);
  });
});

describe('pull chain on phones', () => {
  it('hides only the text label, keeping the chain and bead usable', () => {
    const chain = read('src/components/PullChain.astro');
    expect(chain).toMatch(
      /@media \(max-width: 40rem\)\s*{\s*\.pull\s*{\s*--len:\s*80px;\s*}\s*\.tag\s*{\s*display:\s*none;\s*}\s*}/,
    );
  });
});

describe('tools page art', () => {
  it('gives the calculator and chat devices their own colour classes', () => {
    const tools = read('src/pages/tools/index.astro');
    expect(tools).toContain('class="mini calc"');
    expect(tools).toContain('class="mini chat"');
    expect(tools).toMatch(/\.mini\.calc\s*{[^}]*background:/);
    expect(tools).toMatch(/\.mini\.chat\s*{[^}]*background:/);
  });

  it('colours the halftone QR dots by scene region instead of one ink', () => {
    const tools = read('src/pages/tools/index.astro');
    expect(tools).toContain('dotColors');
    expect(tools).toContain('dot.tone');
    expect(tools).toContain('fill={dotColors[dot.tone]}');
  });
});

describe('chat room code', () => {
  it('shows the room code as its own labelled output next to the link actions', () => {
    const page = read('src/pages/tools/chat.astro');
    const script = read('src/scripts/chat.ts');
    expect(page).toContain('class="codelabel"');
    expect(page).toContain('>Room code<');
    expect(page).toContain('data-code-out');
    expect(script).toContain("const codeOut = $<HTMLElement>('[data-code-out]')");
    expect(script).toContain('codeOut.textContent = code');
  });

  it('stacks the room bar on phones and drops the truncated link there', () => {
    const page = read('src/pages/tools/chat.astro');
    const phone = page.slice(page.indexOf('@media (max-width: 640px)'));
    expect(phone).toContain('flex-direction: column');
    expect(phone).toMatch(/\.room \.linkout\s*{\s*display:\s*none;\s*}/);
    expect(phone).toMatch(/\.room \.bar-actions\s*{[^}]*margin-left:\s*0;/);
  });
});
