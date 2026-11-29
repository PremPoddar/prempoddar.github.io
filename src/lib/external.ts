import { site } from '../data/site';

// Attributes for links that leave the site. A new tab only makes sense for an
// absolute http(s) address on another origin; internal, mailto and tel links
// keep the current tab.
export function externalLink(href: string | null | undefined): { target?: string; rel?: string } {
  if (!href) return {};
  let url: URL;
  try {
    url = new URL(href, site.origin);
  } catch {
    return {};
  }
  if (!/^https?:$/.test(url.protocol)) return {};
  if (url.origin === new URL(site.origin).origin) return {};
  return { target: '_blank', rel: 'noopener noreferrer' };
}

// Astro wants the attributes spread, so components use `<a href={x} {...externalLink(x)}>`.
