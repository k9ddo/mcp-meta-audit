const META_RE = /<meta\b([^>]*?)\/?>/gi;
const ATTR_RE = /([a-zA-Z_:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
const TITLE_RE = /<title\b[^>]*>([\s\S]*?)<\/title>/i;
const JSON_LD_RE = /<script\b[^>]*type\s*=\s*(?:"application\/ld\+json"|'application\/ld\+json')[^>]*>([\s\S]*?)<\/script>/gi;

function parseAttrs(raw) {
  const out = {};
  for (const m of raw.matchAll(ATTR_RE)) {
    out[m[1].toLowerCase()] = (m[2] ?? m[3] ?? m[4] ?? '').trim();
  }
  return out;
}

export function auditHtmlDocument(html) {
  const tags = {};
  for (const m of html.matchAll(META_RE)) {
    const attrs = parseAttrs(m[1]);
    const key = (attrs.property || attrs.name || '').toLowerCase();
    if (key && attrs.content !== undefined) tags[key] = attrs.content;
  }
  const titleMatch = html.match(TITLE_RE);
  const title = titleMatch ? titleMatch[1].trim() : '';

  const errors = [];
  const warnings = [];
  for (const req of ['og:title', 'og:description', 'og:image', 'og:url', 'og:type']) {
    if (!tags[req]) errors.push(`Missing ${req}`);
  }
  if (!title) errors.push('Missing <title>');
  if (!tags['twitter:card']) warnings.push('Missing twitter:card');
  if (!tags['theme-color']) warnings.push('Missing theme-color');

  const jsonLd = [];
  for (const m of html.matchAll(JSON_LD_RE)) {
    try {
      jsonLd.push(JSON.parse(m[1].trim()));
    } catch (err) {
      errors.push(`Invalid JSON-LD: ${err.message}`);
    }
  }

  return {
    ok: errors.length === 0,
    score: Math.max(0, 100 - errors.length * 15 - warnings.length * 5),
    title,
    tags,
    jsonLd,
    errors,
    warnings,
  };
}
