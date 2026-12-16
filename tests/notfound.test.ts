import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const source = readFileSync('src/pages/404.astro', 'utf8');
const page = readFileSync('src/layouts/Page.astro', 'utf8');

describe('404 app redirects', () => {
  it('bounces wrong-cased and dashed app paths to the real app', () => {
    for (const app of ['Brewlight', 'CaffeinateCat', 'OAF', 'Duet', 'LibreChat', 'Loadstone', 'Campfire', 'Tune', 'fdroid']) {
      expect(source).toContain(app);
    }
    expect(source).toContain('location.replace');
  });

  it('redirects before the page paints, from the head slot', () => {
    expect(page).toContain('slot="head"');
    expect(source).toMatch(/<script is:inline slot="head">/);
  });

  it('normalises case and separators before matching', () => {
    expect(source).toContain('toLowerCase()');
    expect(source).toContain('[^a-z0-9]');
  });
});
