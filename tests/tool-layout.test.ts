import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(p, 'utf8');

describe('tool sheets use the full content width on desktop', () => {
  it('gives Page a tool width that matches the header and keeps side margins when narrower', () => {
    const page = read('src/layouts/Page.astro');
    expect(page).toContain('tool?: boolean');
    expect(page).toContain('{ wide, tool }');
    expect(page).toMatch(
      /\.sheet\.tool\s*{\s*max-width:\s*74rem;\s*width:\s*min\(74rem, calc\(100% - 1\.5rem\)\);\s*}/,
    );
    for (const f of [
      'src/pages/tools/chat.astro',
      'src/pages/tools/two-button-calculator.astro',
      'src/pages/tools/halftone-qr.astro',
    ]) {
      expect(read(f), f).toMatch(/<Page\b[^>]*\stool\b/);
    }
  });
});

describe('chat landing uses two columns on wide screens', () => {
  it('puts the landing form and the how-it-works list side by side', () => {
    const chat = read('src/pages/tools/chat.astro');
    expect(chat).toMatch(
      /@media \(min-width: 64rem\)\s*{\s*body:not\(\[data-chat-view='room'\]\) main\.sheet\s*{[^}]*display:\s*grid;[^}]*grid-template-columns:\s*minmax\(0, 26rem\) minmax\(0, 1fr\);/,
    );
    expect(chat).toMatch(/body:not\(\[data-chat-view='room'\]\) main\.sheet > \.intro\s*{\s*grid-column:\s*1 \/ -1;\s*}/);
    expect(chat).toMatch(/body:not\(\[data-chat-view='room'\]\) \.chatwrap\s*{\s*margin-top:\s*0;\s*}/);
    expect(chat).toMatch(/body:not\(\[data-chat-view='room'\]\) \.how\s*{\s*margin-top:\s*0;\s*max-width:\s*none;\s*}/);
  });

  it('keeps the room sheet full bleed below its max width', () => {
    const chat = read('src/pages/tools/chat.astro');
    expect(chat).toMatch(/body\[data-chat-view='room'\] main\.sheet\.tool\s*{[^}]*width:\s*auto;/);
  });
});

describe('calculator uses two columns on wide screens', () => {
  it('sets the machine beside the expression converter and lets the prose span both', () => {
    const calc = read('src/pages/tools/two-button-calculator.astro');
    expect(calc).toMatch(
      /@media \(min-width: 64rem\)\s*{\s*main\.sheet\s*{[^}]*display:\s*grid;[^}]*grid-template-columns:\s*minmax\(0, 26rem\) minmax\(0, 1fr\);/,
    );
    expect(calc).toMatch(/main\.sheet > \.intro, main\.sheet > \.note, main\.sheet > \.foot\s*{\s*grid-column:\s*1 \/ -1;\s*}/);
    expect(calc).toMatch(/\.calc\s*{\s*margin-top:\s*0;\s*}/);
    expect(calc).toMatch(/\.convert\s*{\s*margin-top:\s*0;\s*}/);
  });
});

describe('halftone QR uses the extra width on wide screens', () => {
  it('balances the controls in two columns beside the preview', () => {
    const qr = read('src/pages/tools/halftone-qr.astro');
    const wide = qr.slice(qr.indexOf('@media (min-width: 76rem)'));
    expect(wide).toContain('@media (min-width: 76rem)');
    expect(wide).toMatch(/\.studio\s*{[^}]*grid-template-columns:\s*minmax\(0, 1fr\) minmax\(0, 1\.7fr\);/);
    expect(wide).toMatch(/\.controls\s*{[^}]*columns:\s*2;/);
    expect(wide).toMatch(/\.group\s*{[^}]*break-inside:\s*avoid;/);
  });
});
