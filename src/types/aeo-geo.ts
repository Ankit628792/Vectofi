/**
 * Types and Interfaces for Answer Engine Optimization (AEO)
 * and Generative Engine Optimization (GEO) System in Vectofi.
 */

export type PageType =
  | 'homepage'
  | 'icon'
  | 'catalog'
  | 'category'
  | 'collections'
  | 'favorites'
  | 'docs'
  | 'license'
  | 'other';

export interface PageInputData {
  url: string;
  route: string;
  title: string;
  description: string;
  type: PageType;
  keywords?: string[];
  rawTextContent?: string;
  iconData?: {
    slug: string;
    name: string;
    category: string;
    tags: string[];
    hasAnimation: boolean;
    style?: string;
    viewBox?: string;
    pathCount?: number;
  };
  categoryData?: {
    id: string;
    name: string;
    description: string;
    iconCount?: number;
  };
  query?: string;
}

export interface EntityInfo {
  name: string;
  type: 'SoftwareApplication' | 'Product' | 'Organization' | 'CreativeWork' | 'Concept' | 'Feature' | 'License';
  description: string;
  attributes?: Record<string, string | number | boolean | string[]>;
}

export interface RelatedEntity {
  name: string;
  type: string;
  relationship: string;
}

export interface QAItem {
  question: string;
  answer: string;
  sourceAnchor?: string;
}

export interface DefinitionItem {
  term: string;
  definition: string;
}

export interface RelationshipTriple {
  subject: string;
  relation: string;
  object: string;
}

export interface EvidenceReference {
  claim: string;
  source: string;
}

export interface AEOData {
  directAnswer: string;
  questions: QAItem[];
  keyFacts: string[];
  definitions: DefinitionItem[];
}

export interface GEOData {
  summary: string;
  entities: RelatedEntity[];
  topics: string[];
  attributes: Record<string, string | number | boolean | string[]>;
  relationships: RelationshipTriple[];
  keyFacts: string[];
  questions: QAItem[];
  evidenceReferences: EvidenceReference[];
}

export interface ValidationResult {
  isValid: boolean;
  groundedScore: number; // 0 to 100
  warnings: string[];
  errors: string[];
  duplicateSchemaCheck: boolean;
  jsonLdValid: boolean;
}

export interface OptimizationData {
  page: {
    url: string;
    route: string;
    title: string;
    description: string;
    type: PageType;
    lastGenerated: string;
  };
  entity: EntityInfo;
  aeo: AEOData;
  geo: GEOData;
  schema: Record<string, any>[];
  validation: ValidationResult;
  metaTags: Array<{ name?: string; property?: string; content: string }>;
}
