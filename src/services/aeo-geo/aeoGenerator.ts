import { PageInputData, AEOData, QAItem, DefinitionItem } from '../../types/aeo-geo';
import { LLMExtractResult } from './llmProvider';

/**
 * Generates Answer Engine Optimization (AEO) data focused on concise direct answers,
 * question/answer extraction, key facts, and entity definitions.
 */
export function generateAEO(
  page: PageInputData,
  llmResult: LLMExtractResult
): AEOData {
  const directAnswer = llmResult.directAnswer || page.description;
  const questions: QAItem[] = llmResult.qaPairs || [];
  const keyFacts: string[] = llmResult.keyFacts || [];

  const definitions: DefinitionItem[] = [];

  if (page.type === 'icon' && page.iconData) {
    definitions.push({
      term: `${page.iconData.name} Icon`,
      definition: `A 24px grid-aligned vector graphic component in the ${page.iconData.category} category, output in clean SVG or React component markup.`,
    });
    definitions.push({
      term: '24px Vector Grid',
      definition: 'The visual bounding box ensuring consistent alignment, optical balance, and crisp stroke rendering across display pixel densities.',
    });
  } else {
    definitions.push({
      term: 'Vectofi SVG Laboratory',
      definition: 'An interactive browser environment for customizing vector icon size, stroke width, color, and animation parameters in real-time.',
    });
    definitions.push({
      term: 'Encapsulated CSS Keyframes',
      definition: 'Self-contained CSS animation styles bundled within SVG markups to enable smooth vector motion without external JS runtime overhead.',
    });
  }

  return {
    directAnswer,
    questions,
    keyFacts,
    definitions,
  };
}
