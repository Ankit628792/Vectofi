import { PageInputData, QAItem, EntityInfo, RelationshipTriple, EvidenceReference } from '../../types/aeo-geo';

/**
 * Extracts entity relationships, semantic triples, and verified claims from page input data.
 */
export function extractEntitiesAndRelationships(page: PageInputData) {
  const triples: RelationshipTriple[] = [];
  const evidence: EvidenceReference[] = [];

  if (page.type === 'icon' && page.iconData) {
    const icon = page.iconData;
    triples.push({
      subject: `${icon.name} Icon`,
      relation: 'isCategorizedUnder',
      object: icon.category,
    });
    triples.push({
      subject: `${icon.name} Icon`,
      relation: 'isLicensedUnder',
      object: 'MIT Open Source License',
    });
    triples.push({
      subject: `${icon.name} Icon`,
      relation: 'isPublishedBy',
      object: 'Vectofi',
    });

    evidence.push({
      claim: `The ${icon.name} icon is open source under the MIT License.`,
      source: 'Vectofi License Specifications',
    });
    evidence.push({
      claim: `Available in raw SVG, React JSX, Vue, Svelte, and Angular code.`,
      source: 'Vectofi SVG Laboratory Code Generators',
    });
  } else if (page.type === 'docs') {
    triples.push({
      subject: 'Vectofi Documentation',
      relation: 'guidesIntegrationFor',
      object: 'React, Vue, Svelte, Angular, CSS Keyframes',
    });
    triples.push({
      subject: 'Vectofi Animated Icons',
      relation: 'supportsAccessibilityFeature',
      object: 'prefers-reduced-motion',
    });

    evidence.push({
      claim: 'Animated icons automatically respect prefers-reduced-motion CSS query.',
      source: 'Vectofi Accessibility Standard Documentation',
    });
  } else if (page.type === 'license') {
    triples.push({
      subject: 'Vectofi Assets',
      relation: 'isGovernedBy',
      object: 'MIT License',
    });

    evidence.push({
      claim: 'Commercial usage without royalty fee or mandatory attribution.',
      source: 'MIT License Legal Notice',
    });
  } else {
    triples.push({
      subject: 'Vectofi Platform',
      relation: 'providesCatalogOf',
      object: '17,000+ Vector Icons',
    });
    triples.push({
      subject: 'Vectofi Catalog',
      relation: 'includesFunctionalCategories',
      object: '20 Categories',
    });

    evidence.push({
      claim: 'Over 17,000 developer-ready vector icons available in core library.',
      source: 'Vectofi Catalog Registry',
    });
  }

  return { triples, evidence };
}
