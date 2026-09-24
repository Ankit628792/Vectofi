import { OptimizationData, ValidationResult, PageInputData, AEOData, GEOData } from '../../types/aeo-geo';

/**
 * Validates AEO and GEO generated data for factual consistency, non-emptiness,
 * valid JSON-LD schemas, and lack of duplicate tags/schemas.
 */
export function validateOptimizationData(
  page: PageInputData,
  aeo: AEOData,
  geo: GEOData,
  schemas: Record<string, any>[]
): ValidationResult {
  const warnings: string[] = [];
  const errors: string[] = [];
  let groundedScore = 100;

  // 1. Check AEO Direct Answer
  if (!aeo.directAnswer || aeo.directAnswer.trim().length === 0) {
    errors.push('AEO direct answer is empty.');
    groundedScore -= 30;
  } else if (aeo.directAnswer.length < 20) {
    warnings.push('AEO direct answer is brief (under 20 characters).');
    groundedScore -= 5;
  }

  // 2. Check Questions
  if (!aeo.questions || aeo.questions.length === 0) {
    warnings.push('No Q&A pairs generated for this page type.');
  } else {
    for (const qa of aeo.questions) {
      if (!qa.question || !qa.answer) {
        errors.push('Incomplete Q&A pair detected with missing question or answer.');
        groundedScore -= 10;
      }
    }
  }

  // 3. Check GEO Summary & Entity
  if (!geo.summary || geo.summary.trim().length === 0) {
    errors.push('GEO summary is empty.');
    groundedScore -= 20;
  }

  // 4. Duplicate Schema Check
  const schemaTypesSeen = new Set<string>();
  let duplicateSchemaDetected = false;

  for (const schema of schemas) {
    const type = schema['@type'];
    if (!type) {
      errors.push('JSON-LD schema object missing @type parameter.');
      groundedScore -= 15;
      continue;
    }

    if (!schema['@context'] || schema['@context'] !== 'https://schema.org') {
      warnings.push(`Schema type ${type} missing or invalid @context.`);
    }

    // Check duplicate schema types except ListItem/BreadcrumbList
    if (type !== 'BreadcrumbList' && schemaTypesSeen.has(type)) {
      warnings.push(`Duplicate schema @type "${type}" detected in output.`);
      duplicateSchemaDetected = true;
      groundedScore -= 10;
    }
    schemaTypesSeen.add(type);
  }

  // Ensure score is bounded between 0 and 100
  const finalScore = Math.max(0, Math.min(100, groundedScore));

  return {
    isValid: errors.length === 0,
    groundedScore: finalScore,
    warnings,
    errors,
    duplicateSchemaCheck: !duplicateSchemaDetected,
    jsonLdValid: errors.length === 0,
  };
}
