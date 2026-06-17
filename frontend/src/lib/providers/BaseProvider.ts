import type { AIProvider, AnalysisResult, CompareResult, AIModel, ProviderConfig, ChatMessage } from './types';
import type { AnalysisModeId } from './AnalysisStrategy';

export abstract class BaseProvider implements AIProvider {
  id: string;
  name: string;

  constructor(id: string, name: string) {
    this.id = id;
    this.name = name;
  }

  abstract analyzeImage(image: File, modelId: string, config: ProviderConfig, modeId?: AnalysisModeId): Promise<AnalysisResult>;
  
  abstract compareImages(imageA: File, imageB: File, modelId: string, config: ProviderConfig): Promise<CompareResult>;

  abstract chat(messages: ChatMessage[], modelId: string, config: ProviderConfig): Promise<string>;

  abstract testConnection(config: ProviderConfig): Promise<boolean>;

  async fetchModels(_config: ProviderConfig): Promise<AIModel[]> {
    // Default implementation returns an empty array.
    // Override this in specific providers (e.g., OpenRouter)
    return [];
  }

  // Simulate a network delay for UI mock purposes
  protected delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
