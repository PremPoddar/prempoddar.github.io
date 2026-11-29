import { describe, it, expect } from 'vitest';
import { externalLink } from '../src/lib/external';

const self = { target: '_blank', rel: 'noopener noreferrer' };

describe('externalLink', () => {
  it('marks http and https links on other origins', () => {
    expect(externalLink('https://github.com/PremPoddar')).toEqual(self);
    expect(externalLink('http://example.com/x')).toEqual(self);
  });

  it('leaves links inside the site alone', () => {
    expect(externalLink('/apps/')).toEqual({});
    expect(externalLink('/work/ecg-engine/')).toEqual({});
    expect(externalLink('https://prempoddar.is-a.dev/resume/')).toEqual({});
    expect(externalLink('#card-name')).toEqual({});
  });

  it('leaves mailto and tel alone', () => {
    expect(externalLink('mailto:ppodar@gmx.com')).toEqual({});
    expect(externalLink('tel:+441234567890')).toEqual({});
  });

  it('ignores junk', () => {
    expect(externalLink('')).toEqual({});
    expect(externalLink(null)).toEqual({});
    expect(externalLink(undefined)).toEqual({});
    expect(externalLink('https://')).toEqual({});
    expect(externalLink('javascript:alert(1)')).toEqual({});
  });
});
