import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync('src/pages/404.astro', 'utf8');
const page = readFileSync('src/layouts/Page.astro', 'utf8');
const headScript = source.match(/<script is:inline slot="head">([\s\S]*?)<\/script>/)?.[1] ?? '';

function bounce(pathname: string, search = '', hash = '') {
  let replaced: string | null = null;
  vm.runInNewContext(headScript, {
    location: { pathname, search, hash, replace: (url: string) => { replaced = url; } },
  });
  return replaced;
}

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

  it('keeps app paths bouncing to the real app when an alias is missing', () => {
    expect(bounce('/oaf/')).toBe('/OAF/');
    expect(bounce('/brew-light/shot')).toBe('/Brewlight/shot');
  });
});

describe('tool alias redirects', () => {
  it('sends /chat and /chat/ to the chat tool', () => {
    expect(bounce('/chat')).toBe('/tools/chat/');
    expect(bounce('/chat/')).toBe('/tools/chat/');
    expect(bounce('/Chat')).toBe('/tools/chat/');
  });

  it('sends every QR and rqcode misspelling to the halftone QR tool', () => {
    for (const alias of [
      '/tools/qr/',
      '/tools/qr',
      '/qr',
      '/qr/',
      '/rqcode',
      '/rqcode/',
      '/tools/rqcode',
      '/tools/rqcode/',
      '/tools/halftone',
      '/tools/halftone/',
      '/halftone',
      '/halftone/',
    ]) {
      expect(bounce(alias), alias).toBe('/tools/halftone-qr/');
    }
  });

  it('keeps the query string and hash on the way', () => {
    expect(bounce('/chat', '?x=1', '#abc')).toBe('/tools/chat/?x=1#abc');
    expect(bounce('/rqcode/', '', '#join')).toBe('/tools/halftone-qr/#join');
  });

  it('leaves the real tool pages and unrelated paths alone', () => {
    for (const path of ['/tools/chat/', '/tools/halftone-qr/', '/tools/', '/', '/apps/', '/constructor/']) {
      expect(bounce(path), path).toBeNull();
    }
  });
});
