import { PageInputData, AEOData, GEOData, PageType } from '../../types/aeo-geo';
import { APP_DEFAULT_BASE_URL } from '../../utils/common';

const BASE_URL = (typeof process !== 'undefined' && process.env?.APP_URL) || APP_DEFAULT_BASE_URL;

/**
 * Dynamically generates schema.org structured data objects strictly supported by page content.
 */
export function generateStructuredData(
  page: PageInputData,
  aeo: AEOData,
  geo: GEOData
): Record<string, any>[] {
  const schemas: Record<string, any>[] = [];
  const pageUrl = page.url || `${BASE_URL}${page.route}`;

  // 1. Always generate BreadcrumbList
  const breadcrumbItems = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: `${BASE_URL}/`,
    },
  ];

  if (page.type === 'icon' && page.iconData) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: 'Icons Catalog',
      item: `${BASE_URL}/icons`,
    });
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: page.iconData.name,
      item: pageUrl,
    });
  } else if (page.route !== '/' && page.route !== '') {
    const routeName = page.route.replace('/', '').replace(/-/g, ' ');
    const capitalizedName = routeName.charAt(0).toUpperCase() + routeName.slice(1);
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: capitalizedName,
      item: pageUrl,
    });
  }

  schemas.push({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbItems,
  });

  // 2. Page-Specific Schema Types
  if (page.type === 'homepage') {
    // WebSite with SearchAction
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Vectofi',
      url: BASE_URL,
      description: page.description,
      publisher: {
        '@type': 'Organization',
        name: 'Vectofi',
        url: BASE_URL,
        logo: `${BASE_URL}/favicon.svg`,
      },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${BASE_URL}/icons?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    });

    // SoftwareApplication Schema for Vectofi
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Vectofi',
      operatingSystem: 'Any',
      applicationCategory: 'DeveloperApplication',
      offers: {
        '@type': 'Offer',
        price: '0.00',
        priceCurrency: 'USD',
      },
      description: 'Open-source SVG icon library and vector design system with 17,000+ static and animated vector assets.',
    });
  } else if (page.type === 'icon' && page.iconData) {
    const icon = page.iconData;
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: `${icon.name} SVG Icon`,
      headline: `${icon.name} — Free Vector SVG Icon`,
      description: page.description,
      encodingFormat: 'image/svg+xml',
      keywords: page.keywords ? page.keywords.join(', ') : `${icon.name}, svg, vector, react icon`,
      license: 'https://opensource.org/licenses/MIT',
      url: pageUrl,
      author: {
        '@type': 'Organization',
        name: 'Vectofi',
        url: BASE_URL,
      },
      publisher: {
        '@type': 'Organization',
        name: 'Vectofi',
        url: BASE_URL,
        logo: `${BASE_URL}/favicon.svg`,
      },
    });
  } else if (page.type === 'docs') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: page.title,
      description: page.description,
      url: pageUrl,
      author: {
        '@type': 'Organization',
        name: 'Vectofi',
        url: BASE_URL,
      },
      publisher: {
        '@type': 'Organization',
        name: 'Vectofi',
        url: BASE_URL,
      },
      about: [
        { '@type': 'Thing', name: 'SVG Icons Integration' },
        { '@type': 'Thing', name: 'React UI Development' },
        { '@type': 'Thing', name: 'Web Accessibility' },
      ],
    });

    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: 'How to Integrate Vectofi SVG Icons into Web Applications',
      description: 'Step-by-step guide to adding React, Vue, Svelte, and CSS keyframe animated SVG icons into web apps.',
      step: [
        {
          '@type': 'HowToStep',
          name: 'Search or Select Icon',
          text: 'Browse 17,000+ vector icons or search by keyword or category.',
        },
        {
          '@type': 'HowToStep',
          name: 'Customize Parameters',
          text: 'Adjust size, stroke width, color, and keyframe animation settings in the laboratory.',
        },
        {
          '@type': 'HowToStep',
          name: 'Copy Framework Code',
          text: 'Copy React JSX, Vue, Svelte, or raw SVG code directly into your component codebase.',
        },
      ],
    });
  } else if (page.type === 'catalog' || page.type === 'category' || page.type === 'collections') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: page.title,
      description: page.description,
      url: pageUrl,
      publisher: {
        '@type': 'Organization',
        name: 'Vectofi',
        url: BASE_URL,
      },
    });
  }

  // 3. FAQPage Schema (Genuinely generated ONLY if valid QA pairs exist)
  if (aeo.questions && aeo.questions.length > 0) {
    const mainEntity = aeo.questions.map(q => ({
      '@type': 'Question',
      name: q.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: q.answer,
      },
    }));

    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity,
    });
  }

  return schemas;
}
