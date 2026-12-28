export interface PageSeoInput {
  title: string;
  description: string;
  canonicalPath?: string;
  structuredData?: Record<string, unknown>;
}

function setMeta(selector: string, attribute: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attribute, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setLink(rel: string, href: string, extra?: Record<string, string>): void {
  const selector = extra?.hreflang
    ? `link[rel="${rel}"][hreflang="${extra.hreflang}"]`
    : `link[rel="${rel}"]`;
  let link = document.querySelector(selector) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', rel);
    if (extra) {
      Object.entries(extra).forEach(([k, v]) => link!.setAttribute(k, v));
    }
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function applyPageSeo({ title, description, canonicalPath, structuredData }: PageSeoInput): void {
  document.title = title;
  setMeta('meta[name="description"]', 'name', 'description', description);
  setMeta('meta[property="og:title"]', 'property', 'og:title', title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', description);
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const path = canonicalPath ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
  const canonicalUrl = `${origin}${path}`;
  const ogImageUrl = `${origin}/og-image.jpg`;

  setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMeta('meta[property="og:image"]', 'property', 'og:image', ogImageUrl);
  setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', ogImageUrl);

  setLink('canonical', canonicalUrl);
  setLink('alternate', canonicalUrl, { hreflang: 'en' });
  setLink('alternate', canonicalUrl, { hreflang: 'x-default' });

  const jsonLdScript = document.getElementById('kova-jsonld');
  if (jsonLdScript && structuredData) {
    jsonLdScript.textContent = JSON.stringify(structuredData);
  }
}
