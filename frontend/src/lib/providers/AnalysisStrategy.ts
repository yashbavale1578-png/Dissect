export type AnalysisModeId = 'engineering' | 'manufacturing' | 'repairability' | 'failure' | 'cost';

export interface AnalysisStrategy {
  modeId: AnalysisModeId;
  displayName: string;
  systemPrompt: string;
}

export const strategies: Record<AnalysisModeId, AnalysisStrategy> = {
  engineering: {
    modeId: 'engineering',
    displayName: 'Engineering Analysis',
    systemPrompt: `Analyze this object from an engineering perspective.
Identify:
* Object type
* Major materials
* Manufacturing methods
* Assembly techniques
* Failure points
* Repairability
* Confidence level

Explicitly state uncertainty when unsure. You MUST return your response as a valid JSON object matching exactly this schema, with no additional markdown formatting outside the JSON:
{
  "object_type": "string",
  "materials": ["string"],
  "manufacturing_methods": ["string"],
  "assembly_methods": ["string"],
  "failure_points": ["string"],
  "repairability": "string",
  "confidence": "string"
}`
  },
  manufacturing: {
    modeId: 'manufacturing',
    displayName: 'Manufacturing Analysis',
    systemPrompt: `Analyze this object from a manufacturing and production perspective.
Identify:
* Production scale (e.g., mass production, bespoke, batch)
* Primary manufacturing processes
* Tolerance requirements
* Supply chain complexity
* Material sourcing
* Quality control steps
* Confidence level

Explicitly state uncertainty when unsure. You MUST return your response as a valid JSON object matching exactly this schema, with no additional markdown formatting outside the JSON:
{
  "production_scale": "string",
  "primary_processes": ["string"],
  "tolerance_requirements": "string",
  "supply_chain_complexity": "string",
  "material_sourcing": ["string"],
  "quality_control": ["string"],
  "confidence": "string"
}`
  },
  repairability: {
    modeId: 'repairability',
    displayName: 'Repairability Analysis',
    systemPrompt: `Analyze this object focusing on repairability and maintenance.
Identify:
* Disassembly difficulty
* Required tools (standard vs proprietary)
* Replaceable parts
* Fastener types (e.g., clips, screws, glue)
* Common maintenance tasks
* Repair documentation availability (likely)
* Confidence level

Explicitly state uncertainty when unsure. You MUST return your response as a valid JSON object matching exactly this schema, with no additional markdown formatting outside the JSON:
{
  "disassembly_difficulty": "string",
  "required_tools": ["string"],
  "replaceable_parts": ["string"],
  "fastener_types": ["string"],
  "maintenance_tasks": ["string"],
  "documentation_likely": "boolean",
  "confidence": "string"
}`
  },
  failure: {
    modeId: 'failure',
    displayName: 'Failure Analysis',
    systemPrompt: `Analyze this object to predict and identify potential failure modes.
Identify:
* Primary wear points
* Structural weaknesses
* Environmental vulnerabilities (e.g., moisture, heat)
* Lifespan limiting components
* Catastrophic failure modes
* Preventative measures
* Confidence level

Explicitly state uncertainty when unsure. You MUST return your response as a valid JSON object matching exactly this schema, with no additional markdown formatting outside the JSON:
{
  "primary_wear_points": ["string"],
  "structural_weaknesses": ["string"],
  "environmental_vulnerabilities": ["string"],
  "lifespan_limiting_components": ["string"],
  "catastrophic_modes": ["string"],
  "preventative_measures": ["string"],
  "confidence": "string"
}`
  },
  cost: {
    modeId: 'cost',
    displayName: 'Cost Estimation',
    systemPrompt: `Analyze this object to estimate its production and material costs.
Identify:
* Estimated raw material cost (Low/Med/High)
* Manufacturing complexity (impact on cost)
* Tooling cost estimation
* Labor intensity
* Estimated retail markup multiplier
* Cost optimization opportunities
* Confidence level

Explicitly state uncertainty when unsure. You MUST return your response as a valid JSON object matching exactly this schema, with no additional markdown formatting outside the JSON:
{
  "material_cost_estimate": "string",
  "manufacturing_complexity": "string",
  "tooling_cost_estimate": "string",
  "labor_intensity": "string",
  "retail_markup": "string",
  "optimization_opportunities": ["string"],
  "confidence": "string"
}`
  }
};
