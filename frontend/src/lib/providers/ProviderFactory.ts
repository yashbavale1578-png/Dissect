import type { ProviderId } from '../../hooks/useSettings';
import type { AIProvider } from './types';
import {
  AnthropicProvider,
  GeminiProvider,
  OllamaProvider,
  OpenAIProvider,
  OpenRouterProvider,
} from './implementations';

export class ProviderFactory {
  private static providers: Record<ProviderId, AIProvider> = {
    openrouter: new OpenRouterProvider(),
    openai: new OpenAIProvider(),
    gemini: new GeminiProvider(),
    anthropic: new AnthropicProvider(),
    ollama: new OllamaProvider(),
  };

  static getProvider(id: ProviderId): AIProvider {
    return this.providers[id];
  }

  static getAllProviders(): AIProvider[] {
    return Object.values(this.providers);
  }
}
