import { PageInputData, GEOData } from '../../types/aeo-geo';
import { LLMExtractResult } from './llmProvider';
import { extractEntitiesAndRelationships } from './extractors';

/**
 * Generates Generative Engine Optimization (GEO) data optimized for AI search engines,
 * LLM summaries, entity graphs, relationship triples, and evidence-backed claims.
 */
export function generateGEO(
  page: PageInputData,
  llmResult: LLMExtractResult
): GEOData {
  const { triples, evidence } = extractEntitiesAndRelationships(page);

  const attributes: Record<string, any> = {
    pageType: page.type,
    route: page.route,
    primaryEntityName: llmResult.primaryEntity.name,
    primaryEntityType: llmResult.primaryEntity.type,
    ...llmResult.primaryEntity.attributes,
  };

  return {
    summary: llmResult.summary || page.description,
    entities: llmResult.relatedEntities || [],
    topics: llmResult.topics || page.keywords || [],
    attributes,
    relationships: triples,
    keyFacts: llmResult.keyFacts || [],
    questions: llmResult.qaPairs || [],
    evidenceReferences: evidence,
  };
}
