import { useEffect } from 'react';
import { IconItem } from '../types';
import { updateDocumentSEO, getSEOForRoute, getSEOForIcon } from '../utils/seo';
import { PageInputData, PageType } from '../types/aeo-geo';
import { generateOptimizationData, injectOptimizationData } from '../services/aeo-geo/engine';
import { ICON_CATEGORIES } from '../data/categories';
import { APP_DEFAULT_BASE_URL } from '../utils/common';

interface UseSEOOptions {
  route: string;
  selectedIcon?: IconItem | null;
  categoryId?: string;
  query?: string;
}

const BASE_URL = (typeof process !== 'undefined' && process.env?.APP_URL) || APP_DEFAULT_BASE_URL;

function determinePageType(cleanRoute: string, selectedIcon?: IconItem | null): PageType {
  if (selectedIcon || cleanRoute.startsWith('/icon/')) return 'icon';
  if (cleanRoute === '/' || cleanRoute === '') return 'homepage';
  if (cleanRoute === '/icons' || cleanRoute === '/animated') return 'catalog';
  if (cleanRoute === '/categories') return 'category';
  if (cleanRoute === '/collections') return 'collections';
  if (cleanRoute === '/favorites') return 'favorites';
  if (cleanRoute === '/docs') return 'docs';
  if (cleanRoute === '/license') return 'license';
  return 'other';
}

/**
 * React hook to synchronize document title, meta tags, Open Graph,
 * Twitter cards, and JSON-LD structured data alongside dynamic AEO & GEO signals.
 */
export function useSEO({ route, selectedIcon, categoryId, query }: UseSEOOptions) {
  useEffect(() => {
    let active = true;

    // 1. Standard SEO updates (synchronous title, meta description, OG, canonical)
    let seoConfig;
    if (selectedIcon) {
      seoConfig = getSEOForIcon(selectedIcon);
      updateDocumentSEO(seoConfig);
    } else {
      seoConfig = getSEOForRoute(route, categoryId, query);
      updateDocumentSEO(seoConfig);
    }

    // 2. Dynamic AEO / GEO Generation Layer
    const cleanRoute = route.split('?')[0];
    const pageType = determinePageType(cleanRoute, selectedIcon);

    const categoryObj = categoryId && categoryId !== 'all' 
      ? ICON_CATEGORIES.find(c => c.id === categoryId)
      : undefined;

    const pageInput: PageInputData = {
      url: seoConfig.canonicalUrl || `${BASE_URL}${cleanRoute}`,
      route: cleanRoute,
      title: seoConfig.title,
      description: seoConfig.description,
      type: pageType,
      keywords: seoConfig.keywords,
      query,
      iconData: selectedIcon ? {
        slug: selectedIcon.slug,
        name: selectedIcon.name,
        category: selectedIcon.category,
        tags: selectedIcon.tags,
        hasAnimation: selectedIcon.hasAnimation,
        style: selectedIcon.style,
        viewBox: selectedIcon.viewBox,
      } : undefined,
      categoryData: categoryObj ? {
        id: categoryObj.id,
        name: categoryObj.name,
        description: categoryObj.description,
      } : undefined,
    };

    generateOptimizationData(pageInput)
      .then(data => {
        if (!active) return;
        injectOptimizationData(data);
      })
      .catch(err => {
        console.warn('AEO/GEO generation error:', err);
      });

    return () => {
      active = false;
    };
  }, [route, selectedIcon, categoryId, query]);
}

