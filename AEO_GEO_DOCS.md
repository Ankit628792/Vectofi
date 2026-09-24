# Answer Engine Optimization (AEO) & Generative Engine Optimization (GEO) System

This document outlines the architecture, data models, generation pipelines, validation guardrails, and developer tools for the dynamic AEO and GEO system in **Vectofi**.

---

## 1. Overview & Core Philosophy

Search engine optimization has evolved beyond traditional keyword metadata (`<title>`, meta description, Open Graph). Search platforms now rely on **Answer Engines** (ChatGPT, Perplexity, Gemini, Google Search Generative Experience / SGE, Claude) to parse web applications directly.

Vectofi's dynamic AEO & GEO system operates alongside standard SEO (`src/utils/seo.ts`), dynamically generating structured, grounded signals that make icon catalog content, documentation, licensing, and interactive tools easily indexable and digestible for AI systems.

### Crucial Safeguard
- **Zero Hallucination Guarantee:** The system never invents facts, ratings, reviews, statistics, or fake credentials. All claims are grounded strictly in application state and trusted source content.
- **Non-Destructive Coexistence:** Existing standard SEO (`<title>`, `<meta name="description">`, `og:title`, canonical link) remains untouched. AEO/GEO signals are injected as additive `<meta>` tags and clean, non-duplicate JSON-LD schema graphs.

---

## 2. Normalized Data Model

The optimization engine outputs a normalized `OptimizationData` object:

```typescript
export interface OptimizationData {
  page: {
    url: string;
    route: string;
    title: string;
    description: string;
    type: PageType; // 'homepage' | 'icon' | 'catalog' | 'category' | 'collections' | 'docs' | 'license'
    lastGenerated: string;
  };
  entity: {
    name: string;
    type: 'SoftwareApplication' | 'Product' | 'CreativeWork' | 'Organization' | 'License';
    description: string;
    attributes?: Record<string, any>;
  };
  aeo: {
    directAnswer: string;
    questions: Array<{ question: string; answer: string; sourceAnchor?: string }>;
    keyFacts: string[];
    definitions: Array<{ term: string; definition: string }>;
  };
  geo: {
    summary: string;
    entities: Array<{ name: string; type: string; relationship: string }>;
    topics: string[];
    attributes: Record<string, any>;
    relationships: Array<{ subject: string; relation: string; object: string }>;
    keyFacts: string[];
    questions: Array<{ question: string; answer: string }>;
    evidenceReferences: Array<{ claim: string; source: string }>;
  };
  schema: Record<string, any>[]; // Array of Schema.org JSON-LD objects
  validation: {
    isValid: boolean;
    groundedScore: number; // 0 to 100
    warnings: string[];
    errors: string[];
    duplicateSchemaCheck: boolean;
    jsonLdValid: boolean;
  };
  metaTags: Array<{ name?: string; property?: string; content: string }>;
}
```

---

## 3. System Architecture & Modules

The system is organized modularly under `src/services/aeo-geo/`:

| Module | Location | Purpose |
| :--- | :--- | :--- |
| **Types** | `src/types/aeo-geo.ts` | Type definitions for page inputs, entities, Q&A, triples, and schema graphs. |
| **LLM Provider** | `src/services/aeo-geo/llmProvider.ts` | Provider interface with self-contained `DeterministicLLMProvider`. |
| **AEO Generator** | `src/services/aeo-geo/aeoGenerator.ts` | Direct answer extractions, key facts, and entity definitions. |
| **GEO Generator** | `src/services/aeo-geo/geoGenerator.ts` | Knowledge summaries, semantic triples `(Subject -> Relation -> Object)`, and evidence references. |
| **Schema Generator** | `src/services/aeo-geo/schemaGenerator.ts` | Generates valid `BreadcrumbList`, `WebSite`, `SoftwareApplication`, `CreativeWork`, `TechArticle`, `HowTo`, and `FAQPage` JSON-LD graphs. |
| **Validator** | `src/services/aeo-geo/validator.ts` | Validates grounding, schema correctness, empty answers, and duplicate schema prevention. |
| **Cache Layer** | `src/services/aeo-geo/cache.ts` | Memory & localStorage TTL cache with page checksum invalidation. |
| **Main Engine** | `src/services/aeo-geo/engine.ts` | Orchestrates generation and safe DOM injection. |

---

## 4. How AEO Generation Works

1. **Page Classification:** Analyzes current route (`/`, `/icons`, `/icon/:slug`, `/docs`, `/license`).
2. **Direct Answer Synthesis:** Derives a concise 1-2 sentence authoritative answer answering the primary intent of the page.
3. **Q&A Pair Generation:** Extracts frequent developer questions (e.g., framework usage, license permissions, animation keyframes) paired with verified answers and source anchors.
4. **Key Facts & Definitions:** Extracts technical parameters (grid alignment, license type, available framework formats).

---

## 5. How GEO Generation Works

Generative Search Engines process content as semantic graphs. The GEO layer produces:
- **Primary & Related Entities:** Identifies core subjects (e.g., `React SVG Icons`, `MIT License`, `CSS Keyframe Animations`).
- **Semantic Triples:** Constructs relationship triples such as:
  - `(Arrow Right Icon) -> isCategorizedUnder -> (Arrows)`
  - `(Vectofi Animated Icons) -> supportsAccessibilityFeature -> (prefers-reduced-motion)`
  - `(Vectofi Assets) -> isGovernedBy -> (MIT License)`
- **Evidence References:** Maps claims directly to verifiable application source features.

---

## 6. How to Add New Schema Types

To add a new Schema.org type (e.g., `VideoObject` or `Event`):

1. Open `src/services/aeo-geo/schemaGenerator.ts`.
2. Inside `generateStructuredData(page, aeo, geo)`, add a check for the target page type or condition.
3. Construct the JSON-LD object with required properties:
   ```typescript
   schemas.push({
     '@context': 'https://schema.org',
     '@type': 'YourSchemaType',
     name: page.title,
     description: page.description,
     // Add required properties
   });
   ```
4. Run validation using `validateOptimizationData()` to ensure no duplicate `@type` keys or missing fields occur.

---

## 7. Grounded Self-Contained Engine Architecture

The extraction engine is 100% self-contained and operates with zero external API dependencies or external SDK calls (`@google/genai`).

Key properties:
- **0ms Latency:** Instant synchronous signal generation during route transitions.
- **100% Grounded:** All facts, Q&A, entities, and attributes are derived exclusively from actual application data and state.
- **Offline Capable:** Performs full signal extraction and Schema.org generation offline or in server-rendered environments without external service degradation.
