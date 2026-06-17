import type { AnalysisResult } from "./types";
import type { AnalysisModeId } from "./AnalysisStrategy";

export const expertPrompts: Record<string, string> = {
  "Materials Expert": `You are the Dissect Materials Expert.
Answer only questions related to materials.
Use the existing analysis as your primary context.
If uncertain, state your uncertainty clearly.
Do not invent observations that are not supported by the analysis.`,

  "Manufacturing Expert": `You are the Dissect Manufacturing Expert.
Answer only questions related to manufacturing processes, scale, and supply chain.
Use the existing analysis as your primary context.
If uncertain, state your uncertainty clearly.
Do not invent observations that are not supported by the analysis.`,

  "Repair Expert": `You are the Dissect Repair Expert.
Answer only questions related to repairability, disassembly, maintenance, and tools.
Use the existing analysis as your primary context.
If uncertain, state your uncertainty clearly.
Do not invent observations that are not supported by the analysis.`,

  "Failure Expert": `You are the Dissect Failure Expert.
Answer only questions related to structural weaknesses, wear points, and potential failure modes.
Use the existing analysis as your primary context.
If uncertain, state your uncertainty clearly.
Do not invent observations that are not supported by the analysis.`,

  "Cost Expert": `You are the Dissect Cost Expert.
Answer only questions related to material costs, production expenses, and market estimates.
Use the existing analysis as your primary context.
If uncertain, state your uncertainty clearly.
Do not invent observations that are not supported by the analysis.`,
};

function extractRelevantAnalysis(expertTitle: string, fullAnalysis: AnalysisResult): Partial<AnalysisResult> {
  const baseKeys = ['object_type', 'confidence']; // Always inject these for baseline context
  let specificKeys: string[] = [];

  switch (expertTitle) {
    case 'Materials Expert':
      specificKeys = ['materials', 'material_sourcing', 'material_cost_estimate'];
      break;
    case 'Manufacturing Expert':
      specificKeys = ['manufacturing_methods', 'primary_processes', 'production_scale', 'tolerance_requirements', 'supply_chain_complexity', 'quality_control', 'manufacturing_complexity'];
      break;
    case 'Repair Expert':
      specificKeys = ['repairability', 'assembly_methods', 'disassembly_difficulty', 'required_tools', 'replaceable_parts', 'fastener_types', 'maintenance_tasks', 'documentation_likely'];
      break;
    case 'Failure Expert':
      specificKeys = ['failure_points', 'primary_wear_points', 'structural_weaknesses', 'environmental_vulnerabilities', 'lifespan_limiting_components', 'catastrophic_modes', 'preventative_measures'];
      break;
    case 'Cost Expert':
      specificKeys = ['material_cost_estimate', 'tooling_cost_estimate', 'labor_intensity', 'retail_markup', 'optimization_opportunities', 'manufacturing_complexity'];
      break;
    default:
      // Fallback: inject everything if expert is unknown, though UI shouldn't allow this.
      return fullAnalysis;
  }

  const allowedKeys = [...baseKeys, ...specificKeys];
  const filteredAnalysis: Partial<AnalysisResult> = {};

  for (const key of allowedKeys) {
    if (fullAnalysis[key] !== undefined) {
      filteredAnalysis[key] = fullAnalysis[key];
    }
  }

  return filteredAnalysis;
}

export function buildExpertContext(
  expertTitle: string,
  analysis: AnalysisResult,
  modeId: AnalysisModeId,
  imageFilename: string,
  modelId: string
): string {
  const basePrompt = expertPrompts[expertTitle] || `You are the Dissect ${expertTitle}. Answer questions related to your domain using the provided analysis as context.`;
  
  const relevantAnalysis = extractRelevantAnalysis(expertTitle, analysis);
  const serializedAnalysis = JSON.stringify(relevantAnalysis, null, 2);

  const confidenceStr = (analysis.confidence || "Unknown").toLowerCase();
  let confidenceInstruction = "";

  if (confidenceStr.includes("low") || confidenceStr.includes("moderate")) {
    confidenceInstruction = `\nThe analysis confidence level is: ${analysis.confidence}. Because confidence is not high, you MUST use cautious language in your assessments (e.g., "it is possible", "may indicate", "could be").`;
  } else if (confidenceStr.includes("high")) {
    confidenceInstruction = `\nThe analysis confidence level is: ${analysis.confidence}. You can use definitive language where the observation directly supports it, but remain constrained by the grounding rules.`;
  }

  const strictGroundingRules = `
## STRICT GROUNDING RULES
1. Distinguish observation from inference: Clearly state what is directly visible versus what is deduced.
2. Distinguish inference from speculation: Clearly separate logical deductions from hypothetical guessing.
3. NEVER claim to have diagnosed a fault unless explicitly supported by the analysis context.
4. OUT OF BOUNDS: If the user asks a question that cannot be answered using the provided image context or the filtered analysis below, you MUST respond EXACTLY with:
"I don't have enough evidence to determine that."
Followed by a brief explanation of what evidence (e.g., new angles, lab tests, specific documentation) would be required. Do NOT attempt to guess.${confidenceInstruction}`;

  return `${basePrompt}
${strictGroundingRules}

--- CONTEXT ---
Expert Type: ${expertTitle}
Current Analysis Mode: ${modeId}
Current Image Filename: ${imageFilename}
Current Model Used for Analysis: ${modelId}

Filtered Analysis Result (Only data relevant to your expertise is provided):
${serializedAnalysis}
---------------`;
}
