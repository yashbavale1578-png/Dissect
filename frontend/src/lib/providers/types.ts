import type { AnalysisModeId } from './AnalysisStrategy';

export interface AnalysisResult {
  status: string;
  filename: string;
  content_type: string;
  analysis_text?: string;
  model_used?: string;
  confidence?: string;
  raw_response?: string;
  [key: string]: any;
}

export interface AIModel {
  id: string;
  name: string;
  provider_name: string;
  is_free: boolean;
  vision_support: boolean;
  context_length: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface CompareResult {
  status: string;
  similarity_score: number;
  is_identical: boolean;
  
  key_similarities?: string;
  no_significant_differences?: string;

  summary?: string;
  material_differences?: string;
  manufacturing_differences?: string;
  repairability_differences?: string;
  cost_differences?: string;
  failure_point_differences?: string;

  [key: string]: any;
}

export interface ProviderConfig {
  apiKey?: string;
  endpoint?: string;
}

export interface AIProvider {
  id: string;
  name: string;
  analyzeImage(image: File, modelId: string, config: ProviderConfig, modeId?: AnalysisModeId): Promise<AnalysisResult>;
  compareImages(imageA: File, imageB: File, modelId: string, config: ProviderConfig): Promise<CompareResult>;
  chat(messages: ChatMessage[], modelId: string, config: ProviderConfig): Promise<string>;
  testConnection(config: ProviderConfig): Promise<boolean>;
  fetchModels(config: ProviderConfig): Promise<AIModel[]>;
}
