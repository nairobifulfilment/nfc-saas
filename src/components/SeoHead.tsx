import React, { useEffect } from 'react';
import {
  buildStructuredGraph,
  DEFAULT_SITE_ORIGIN,
  ROUTE_SEO_META,
  RouteFaqItem,
  SITE_NAME,
} from '../seo/routeMeta';

interface SeoHeadProps {
  routeKey: string;
  customFaqs?: RouteFaqItem[];
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export const SeoHead: React.FC<SeoHeadProps> = ({ routeKey, customFaqs }) => {
  useEffect(() => {
    const baseEntry = ROUTE_SEO_META[routeKey] || ROUTE_SEO_META['not-found'];
    const entry = customFaqs ? { ...baseEntry, faqs: customFaqs } : baseEntry;
    const origin =
      typeof window !== 'undefined' && window.location.origin ? window.location.origin : DEFAULT_SITE_ORIGIN;
    const canonicalUrl = `${origin}${entry.path}`;
    const ogImageUrl = `${origin}${entry.ogImage}`;

    document.title = entry.title;
    upsertMeta('name', 'description', entry.description);
    upsertMeta('name', 'keywords', entry.keywords.join(', '));
    upsertMeta(
      'name',
      'robots',
      entry.noindex
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );

    upsertLink('canonical', canonicalUrl);

    upsertMeta('property', 'og:type', entry.articleMeta ? 'article' : 'website');
    upsertMeta('property', 'og:locale', 'en_KE');
    upsertMeta('property', 'og:site_name', SITE_NAME);
    upsertMeta('property', 'og:title', entry.title);
    upsertMeta('property', 'og:description', entry.description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', ogImageUrl);
    upsertMeta('property', 'og:image:alt', entry.ogImageAlt);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', entry.title);
    upsertMeta('name', 'twitter:description', entry.description);
    upsertMeta('name', 'twitter:image', ogImageUrl);

    const scriptId = 'nfc-route-jsonld';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(buildStructuredGraph(entry, origin));
  }, [routeKey, customFaqs]);

  return null;
};
