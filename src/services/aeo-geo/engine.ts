import { PageInputData, OptimizationData } from '../../types/aeo-geo';
import { DeterministicLLMProvider, LLMProvider } from './llmProvider';
import { generateAEO } from './aeoGenerator';
import { generateGEO } from './geoGenerator';
import { generateStructuredData } from './schemaGenerator';
import { validateOptimizationData } from './validator';
import { aeoGeoCache } from './cache';

const deterministicProvider = new DeterministicLLMProvider();

/**
 * Main function to generate normalized, validated AEO & GEO data for a given page.
 */
export async function generateOptimizationData(
  page: PageInputData
): Promise<OptimizationData> {
  const cacheKey = `${page.type}_${page.route}_${page.iconData?.slug || ''}_${page.categoryData?.id || ''}_${page.query || ''}`;
  const contentForChecksum = `${page.title}|${page.description}|${page.rawTextContent || ''}`;

  // Check Cache
  const cached = aeoGeoCache.get(cacheKey, contentForChecksum);
  if (cached) {
    return cached;
  }

  const startTime = performance.now();

  // Self-contained grounded extraction provider
  const provider: LLMProvider = deterministicProvider;
  const llmResult = await provider.extractAndGenerate(page);

  // Generate AEO & GEO
  const aeo = generateAEO(page, llmResult);
  const geo = generateGEO(page, llmResult);

  // Generate Schema
  const schemas = generateStructuredData(page, aeo, geo);

  // Validate Output
  const validation = validateOptimizationData(page, aeo, geo, schemas);

  // Construct Meta Tags
  const metaTags = [
    { name: 'aeo:direct-answer', content: aeo.directAnswer },
    { name: 'geo:summary', content: geo.summary },
    { name: 'geo:primary-entity', content: llmResult.primaryEntity.name },
    { name: 'geo:topics', content: geo.topics.join(', ') },
  ];

  if (aeo.questions.length > 0) {
    metaTags.push({
      name: 'aeo:faq-count',
      content: String(aeo.questions.length),
    });
  }

  const result: OptimizationData = {
    page: {
      url: page.url,
      route: page.route,
      title: page.title,
      description: page.description,
      type: page.type,
      lastGenerated: new Date().toISOString(),
    },
    entity: llmResult.primaryEntity,
    aeo,
    geo,
    schema: schemas,
    validation,
    metaTags,
  };

  // Save to Cache
  aeoGeoCache.set(cacheKey, result, contentForChecksum);

  return result;
}

/**
 * Injects generated AEO/GEO signals and structured data into the DOM head
 * without replacing or interfering with existing standard SEO meta tags.
 */
export function injectOptimizationData(data: OptimizationData): void {
  if (typeof document === 'undefined') return;

  // 1. Inject or Update AEO/GEO meta tags
  data.metaTags.forEach(tag => {
    if (!tag.name || !tag.content) return;
    let elem = document.querySelector(`meta[name="${tag.name}"]`);
    if (!elem) {
      elem = document.createElement('meta');
      elem.setAttribute('name', tag.name);
      document.head.appendChild(elem);
    }
    elem.setAttribute('content', tag.content);
  });

  // 2. Inject or Update AEO/GEO JSON-LD script tag
  const SCRIPT_ID = 'vectofi-aeo-geo-jsonld';
  let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;

  if (!data.schema || data.schema.length === 0) {
    if (script) script.remove();
    return;
  }

  if (!script) {
    script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }

  script.textContent = JSON.stringify(data.schema);
}
