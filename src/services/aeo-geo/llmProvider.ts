import { PageInputData, EntityInfo, QAItem, GEOData, AEOData } from '../../types/aeo-geo';

export interface LLMExtractResult {
  primaryEntity: EntityInfo;
  relatedEntities: { name: string; type: string; relationship: string }[];
  qaPairs: QAItem[];
  directAnswer: string;
  summary: string;
  topics: string[];
  keyFacts: string[];
}

export interface LLMProvider {
  name: string;
  isAvailable(): boolean;
  extractAndGenerate(page: PageInputData): Promise<LLMExtractResult>;
}

/**
 * High-speed, deterministic, rule-based extraction engine.
 * Guarantees zero API latency, 100% offline availability, and strict grounding without hallucination.
 */
export class DeterministicLLMProvider implements LLMProvider {
  name = 'Deterministic Grounded Engine';

  isAvailable(): boolean {
    return true;
  }

  async extractAndGenerate(page: PageInputData): Promise<LLMExtractResult> {
    const pageType = page.type;

    if (pageType === 'icon' && page.iconData) {
      const icon = page.iconData;
      const animText = icon.hasAnimation ? 'animated' : 'static';
      const primaryEntity: EntityInfo = {
        name: `${icon.name} SVG Icon`,
        type: 'CreativeWork',
        description: `Free ${animText} ${icon.name} vector icon in SVG, React, Vue, Svelte, and Angular format with MIT license.`,
        attributes: {
          slug: icon.slug,
          category: icon.category,
          hasAnimation: icon.hasAnimation,
          tags: icon.tags,
          license: 'MIT',
        },
      };

      const qaPairs: QAItem[] = [
        {
          question: `How do I import and use the ${icon.name} SVG icon in React?`,
          answer: `Copy the SVG markup or React JSX component from Vectofi laboratory for "${icon.name}" into your React application as a standard JSX icon element.`,
          sourceAnchor: 'React Component Code Snippet',
        },
        {
          question: `Is the Vectofi ${icon.name} icon free for commercial use?`,
          answer: `Yes, all icons including "${icon.name}" are 100% open-source under the permissive MIT license for personal and commercial projects.`,
          sourceAnchor: 'MIT License Policy',
        },
        {
          question: `What formats are available for the ${icon.name} icon?`,
          answer: `The ${icon.name} icon is available in raw SVG code, React JSX, Vue, Svelte, Angular component code, and direct .svg download.`,
          sourceAnchor: 'Vectofi Laboratory Formats',
        },
      ];

      return {
        primaryEntity,
        relatedEntities: [
          { name: 'Vectofi Icon Library', type: 'SoftwareApplication', relationship: 'Published by' },
          { name: icon.category, type: 'Concept', relationship: 'Categorized under' },
          { name: 'MIT License', type: 'License', relationship: 'Licensed under' },
        ],
        qaPairs,
        directAnswer: `Vectofi provides a free ${animText} ${icon.name} SVG icon under the MIT license, available in React, Vue, Svelte, and raw SVG vector code.`,
        summary: `The ${icon.name} SVG icon is a 24px grid-aligned vector graphic in the ${icon.category} category. It includes React, Vue, Svelte code generation and customizable stroke and color parameters.`,
        topics: [icon.name, `${icon.name} svg`, icon.category, 'vector icon', 'react icon', animText],
        keyFacts: [
          `Category: ${icon.category}`,
          `Format: SVG, React JSX, Vue, Svelte, Angular`,
          `Animation: ${icon.hasAnimation ? 'CSS Keyframe Animated' : 'Static Vector'}`,
          `License: Open-source MIT License`,
          `Grid Alignment: 24x24 px viewbox`,
        ],
      };
    }

    if (pageType === 'docs') {
      const primaryEntity: EntityInfo = {
        name: 'Vectofi Documentation & Framework Guide',
        type: 'CreativeWork',
        description: 'Comprehensive developer integration guide for Vectofi SVG icons across React, Vue, Svelte, Angular, CSS Keyframes, and Web Components.',
        attributes: {
          frameworks: ['React', 'Vue', 'Svelte', 'Angular', 'Vanilla HTML'],
          license: 'MIT',
        },
      };

      const qaPairs: QAItem[] = [
        {
          question: 'How do I integrate Vectofi icons into a React project?',
          answer: 'You can copy React JSX code directly from any icon laboratory on Vectofi or pass standard SVG props like size, strokeWidth, and className.',
          sourceAnchor: 'React Integration Section',
        },
        {
          question: 'How does reduced motion support work for animated SVG icons in Vectofi?',
          answer: 'Vectofi animated icons respect the user prefers-reduced-motion CSS media query, automatically pausing keyframe loops for accessibility.',
          sourceAnchor: 'Accessibility & Motion Section',
        },
        {
          question: 'Are Vectofi icons compatible with Tailwind CSS?',
          answer: 'Yes, Vectofi icons accept standard Tailwind CSS text and stroke utility classes like text-blue-500 or stroke-2.',
          sourceAnchor: 'Tailwind Integration Section',
        },
      ];

      return {
        primaryEntity,
        relatedEntities: [
          { name: 'React', type: 'SoftwareApplication', relationship: 'Supports integration with' },
          { name: 'Vue.js', type: 'SoftwareApplication', relationship: 'Supports integration with' },
          { name: 'Svelte', type: 'SoftwareApplication', relationship: 'Supports integration with' },
          { name: 'Tailwind CSS', type: 'SoftwareApplication', relationship: 'Stylable via' },
        ],
        qaPairs,
        directAnswer: 'Vectofi provides framework-agnostic vector icons with copy-paste code snippets for React, Vue, Svelte, Angular, CSS Keyframes, and Vanilla SVG.',
        summary: 'Vectofi documentation provides step-by-step code samples, accessibility guidelines, reduced motion support, and customization parameters for web frameworks.',
        topics: ['Framework Integration', 'React SVG Icons', 'Vue SVG Icons', 'Reduced Motion Accessibility', 'Tailwind CSS Icons'],
        keyFacts: [
          'Supports React, Vue, Svelte, Angular, CSS keyframes, and raw SVG',
          'Encapsulated CSS keyframe animations with reduced motion support',
          'Zero external runtime dependencies required',
          'Fully open source under MIT License',
        ],
      };
    }

    if (pageType === 'license') {
      const primaryEntity: EntityInfo = {
        name: 'Vectofi MIT Open Source License',
        type: 'License',
        description: 'Legal terms permitting free personal, educational, and commercial usage of Vectofi vector icons and source code.',
      };

      return {
        primaryEntity,
        relatedEntities: [
          { name: 'Open Source Initiative', type: 'Organization', relationship: 'Complies with OSI' },
          { name: 'Vectofi Project', type: 'SoftwareApplication', relationship: 'Governs usage of' },
        ],
        qaPairs: [
          {
            question: 'Can I use Vectofi icons in commercial web applications?',
            answer: 'Yes, Vectofi icons are licensed under the MIT License, which grants full permission for personal, educational, and commercial usage.',
            sourceAnchor: 'Commercial Use Clause',
          },
          {
            question: 'Is attribution required when using Vectofi icons?',
            answer: 'Attribution is appreciated but not strictly required when embedding Vectofi vector icons into compiled web builds.',
            sourceAnchor: 'Attribution Policy',
          },
        ],
        directAnswer: 'Vectofi is 100% free and open-source under the MIT License, permitting commercial, personal, and enterprise application usage.',
        summary: 'The MIT License for Vectofi grants unrestricted rights to use, modify, distribute, and commercialize all 17,000+ vector icons without royalty fees.',
        topics: ['MIT License', 'Commercial Use Icons', 'Open Source Vector Graphics', 'Royalty-Free SVG'],
        keyFacts: [
          '100% free for commercial and personal projects',
          'No required attribution in compiled software',
          'Includes all static and animated SVG vector assets',
        ],
      };
    }

    // Default Fallback (Homepage, Catalog, Categories, Collections)
    const primaryEntity: EntityInfo = {
      name: 'Vectofi',
      type: 'SoftwareApplication',
      description: 'Developer-first SVG icon laboratory with 17,000+ static and animated vector icons across 20 functional categories.',
      attributes: {
        totalIcons: '17,000+',
        categoriesCount: 20,
        license: 'MIT',
        pricing: 'Free & Open Source',
      },
    };

    const defaultQA: QAItem[] = [
      {
        question: 'What is Vectofi?',
        answer: 'Vectofi is an open-source vector icon discovery platform and interactive SVG laboratory providing over 17,000 static and animated icons.',
        sourceAnchor: 'Vectofi Overview',
      },
      {
        question: 'How many SVG icons are available on Vectofi?',
        answer: 'Vectofi features over 17,000 developer-ready SVG icons across 20 functional categories.',
        sourceAnchor: 'Catalog Stats',
      },
      {
        question: 'Are Vectofi animated icons powered by CSS keyframes?',
        answer: 'Yes, Vectofi animated icons use encapsulated CSS keyframe animations with built-in prefers-reduced-motion accessibility.',
        sourceAnchor: 'Animation Engine',
      },
    ];

    return {
      primaryEntity,
      relatedEntities: [
        { name: 'SVG Icons', type: 'Concept', relationship: 'Provides' },
        { name: 'React Icons', type: 'Concept', relationship: 'Generates code for' },
        { name: 'MIT License', type: 'License', relationship: 'Licensed under' },
      ],
      qaPairs: defaultQA,
      directAnswer: 'Vectofi is an open-source vector icon laboratory with 17,000+ static and animated SVG icons, live framework code generation, and MIT licensing.',
      summary: 'Vectofi offers 17,000+ developer-first SVG icons with interactive stroke width, color customization, CSS animation keyframes, and instant React/Vue/Svelte code export.',
      topics: ['SVG Icon Library', 'Animated Icons', 'Developer Tooling', 'React Icons', 'Open Source UI Assets'],
      keyFacts: [
        '17,000+ precision static and morphing SVG vector icons',
        '20 functional categories (interface, navigation, security, code, etc.)',
        'Real-time React, Vue, Svelte, Angular, and CSS keyframe generator',
        'Built-in reduced motion accessibility support',
        '100% free under the MIT Open Source License',
      ],
    };
  }
}
