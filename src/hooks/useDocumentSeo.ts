import { useEffect } from 'react';
import { findSeoRoute, type AppTab, type RouteSeoEntry } from '../utils/seoRoutes';
import type { DesignToolId } from '../constants/designItems';
import type { ToolCategory } from '../constants/toolboxItems';

function upsertMeta(attrName: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attrName}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function useDocumentSeo(
  tab: AppTab,
  designTool: DesignToolId,
  toolboxTool: ToolCategory
): RouteSeoEntry {
  const route = findSeoRoute(tab, designTool, toolboxTool);

  useEffect(() => {
    document.title = route.title;
    upsertMeta('name', 'description', route.description);
    upsertMeta('name', 'keywords', route.keywords);
    upsertMeta('property', 'og:title', route.title);
    upsertMeta('property', 'og:description', route.description);
    upsertMeta('name', 'twitter:title', route.title);
    upsertMeta('name', 'twitter:description', route.description);

    const canonicalUrl = `${window.location.origin}${route.path}`;
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertCanonical(canonicalUrl);

    // Keep clean crawlable History URLs without breaking existing ?diff= share links
    const hasShareParams =
      window.location.search.includes('diff=') ||
      window.location.search.includes('sql=') ||
      window.location.hash.includes('diff=');

    if (!hasShareParams && window.location.pathname !== route.path) {
      window.history.replaceState(null, '', route.path);
    }
  }, [route]);

  return route;
}
