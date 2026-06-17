import { BaseProvider } from '../BaseProvider';
import type { AnalysisResult, CompareResult, AIModel, ProviderConfig } from '../types';
import type { AnalysisModeId } from '../AnalysisStrategy';
import { strategies } from '../AnalysisStrategy';
import { compareSystemPrompt } from '../CompareStrategy';

import { fileToBase64 } from '../../utils/image';

export class OpenRouterProvider extends BaseProvider {
  constructor() {
    super('openrouter', 'OpenRouter');
  }

  async analyzeImage(image: File, modelId: string, config: ProviderConfig, modeId: AnalysisModeId = 'engineering'): Promise<AnalysisResult> {
    const apiKey = config.apiKey;
    if (!apiKey) throw new Error("API Key is required for analysis.");
    if (!modelId) throw new Error("A model must be selected for analysis.");

    const base64Image = await fileToBase64(image);

    const strategy = strategies[modeId];
    if (!strategy) throw new Error(`Invalid analysis mode: ${modeId}`);

    const systemPrompt = strategy.systemPrompt;

    const payload = {
      model: modelId,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: systemPrompt },
            { type: "image_url", image_url: { url: base64Image } }
          ]
        }
      ],
      response_format: { type: "json_object" }
    };

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:5173', // required by OpenRouter
        'X-Title': 'Dissect'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      if (response.status === 429) throw new Error("Rate limit exceeded. Please try again later.");
      if (response.status === 401) throw new Error("Invalid API Key.");
      throw new Error(`API Error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    const rawContent = data.choices?.[0]?.message?.content || "";
    
    // Attempt to parse JSON safely, handling potential markdown wrappers
    let parsedJson: any = {};
    const cleanedContent = rawContent.replace(/```json/g, '').replace(/```/g, '').trim();
    
    try {
      parsedJson = JSON.parse(cleanedContent);
    } catch (e) {
      console.warn("Failed to parse JSON from model response", e);
    }

    return {
      status: 'success',
      filename: image.name,
      content_type: image.type,
      model_used: modelId,
      raw_response: rawContent,
      ...parsedJson
    };
  }

  async compareImages(imageA: File, imageB: File, modelId: string, config: ProviderConfig): Promise<CompareResult> {
    const apiKey = config.apiKey;
    if (!apiKey) throw new Error("API Key is required for comparison.");
    if (!modelId) throw new Error("A model must be selected for comparison.");

    const base64ImageA = await fileToBase64(imageA);
    const base64ImageB = await fileToBase64(imageB);

    const payload = {
      model: modelId,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: compareSystemPrompt },
            { type: "image_url", image_url: { url: base64ImageA } },
            { type: "image_url", image_url: { url: base64ImageB } }
          ]
        }
      ],
      response_format: { type: "json_object" }
    };

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:5173',
        'X-Title': 'Dissect'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      if (response.status === 429) throw new Error("Rate limit exceeded. Please try again later.");
      if (response.status === 401) throw new Error("Invalid API Key.");
      throw new Error(`API Error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    const rawContent = data.choices?.[0]?.message?.content || "";
    
    let parsedJson: any = {};
    const cleanedContent = rawContent.replace(/```json/g, '').replace(/```/g, '').trim();
    
    try {
      parsedJson = JSON.parse(cleanedContent);
    } catch (e) {
      console.warn("Failed to parse JSON from model response", e);
    }

    return {
      status: 'success',
      similarity_score: parsedJson.similarity_score ?? 0,
      is_identical: parsedJson.is_identical ?? false,
      summary: parsedJson.summary || '',
      material_differences: parsedJson.material_differences || '',
      manufacturing_differences: parsedJson.manufacturing_differences || '',
      repairability_differences: parsedJson.repairability_differences || '',
      cost_differences: parsedJson.cost_differences || '',
      failure_point_differences: parsedJson.failure_point_differences || '',
      key_similarities: parsedJson.key_similarities || '',
      no_significant_differences: parsedJson.no_significant_differences || '',
      ...parsedJson
    };
  }

  async chat(messages: import('../types').ChatMessage[], modelId: string, config: ProviderConfig): Promise<string> {
    const apiKey = config.apiKey;
    if (!apiKey) throw new Error("API Key is required for chat.");
    if (!modelId) throw new Error("A model must be selected for chat.");

    const payload = {
      model: modelId,
      messages: messages
    };

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:5173',
        'X-Title': 'Dissect'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API Error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || "";
  }

  async testConnection(config: ProviderConfig): Promise<boolean> {
    const apiKey = config.apiKey;
    if (!apiKey) return false;
    try {
      const response = await fetch('https://openrouter.ai/api/v1/auth/key', {
        headers: { 'Authorization': `Bearer ${apiKey}` },
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  async fetchModels(config: ProviderConfig): Promise<AIModel[]> {
    const apiKey = config.apiKey;
    if (!apiKey) throw new Error("API Key is required to fetch models");

    const response = await fetch('https://openrouter.ai/api/v1/models', {
      headers: {
        'Authorization': `Bearer ${apiKey}`
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch models: ${response.statusText}`);
    }

    const json = await response.json();
    const modelsData = json.data || [];

    return modelsData.map((m: any) => {
      const isFree = m.pricing?.prompt === "0" && m.pricing?.completion === "0";
      const modalities = m.architecture?.input_modalities || [];
      const visionSupport = modalities.includes("image");
      
      let providerName = m.name.split(':')[0] || 'OpenRouter';
      if (providerName === m.name && m.id.includes('/')) {
        providerName = m.id.split('/')[0];
      }

      return {
        id: m.id,
        name: m.name,
        provider_name: providerName,
        is_free: isFree,
        vision_support: visionSupport,
        context_length: m.context_length || 0,
      };
    });
  }
}

export class OpenAIProvider extends BaseProvider {
  constructor() {
    super('openai', 'OpenAI Direct');
  }

  async analyzeImage(image: File, modelId: string, _config: ProviderConfig, modeId?: AnalysisModeId): Promise<AnalysisResult> {
    await this.delay(1000);
    return {
      status: 'success',
      filename: image.name,
      content_type: image.type,
      analysis_text: `Mock OpenAI analysis for ${modelId} using mode ${modeId}`,
      model_used: modelId,
    };
  }

  async compareImages(_imageA: File, _imageB: File, _modelId: string, _config: ProviderConfig): Promise<CompareResult> {
    await this.delay(1000);
    return {
      status: 'success',
      similarity_score: 50,
      is_identical: false,
      summary: 'Mock diff summary: The objects have distinct differences.',
      material_differences: 'Mock material differences',
      manufacturing_differences: 'Mock manufacturing differences',
      repairability_differences: 'Mock repairability differences',
      cost_differences: 'Mock cost differences',
      failure_point_differences: 'Mock failure differences',
    };
  }

  async chat(_messages: import('../types').ChatMessage[], modelId: string, _config: ProviderConfig): Promise<string> {
    await this.delay(1000);
    return `Mock chat response from OpenAI using ${modelId}`;
  }

  async testConnection(config: ProviderConfig): Promise<boolean> {
    await this.delay(800);
    return !!config.apiKey && config.apiKey.startsWith('sk-');
  }
}

export class GeminiProvider extends BaseProvider {
  constructor() {
    super('gemini', 'Gemini Direct');
  }

  async analyzeImage(image: File, modelId: string, _config: ProviderConfig, modeId?: AnalysisModeId): Promise<AnalysisResult> {
    await this.delay(1000);
    return {
      status: 'success',
      filename: image.name,
      content_type: image.type,
      analysis_text: `Mock Gemini analysis for ${modelId} using mode ${modeId}`,
      model_used: modelId,
    };
  }

  async compareImages(_imageA: File, _imageB: File, _modelId: string, _config: ProviderConfig): Promise<CompareResult> {
    await this.delay(1000);
    return {
      status: 'success',
      similarity_score: 50,
      is_identical: false,
      summary: 'Mock diff summary: The objects have distinct differences.',
      material_differences: 'Mock material differences',
      manufacturing_differences: 'Mock manufacturing differences',
      repairability_differences: 'Mock repairability differences',
      cost_differences: 'Mock cost differences',
      failure_point_differences: 'Mock failure differences',
    };
  }

  async chat(_messages: import('../types').ChatMessage[], modelId: string, _config: ProviderConfig): Promise<string> {
    await this.delay(1000);
    return `Mock chat response from Gemini using ${modelId}`;
  }

  async testConnection(config: ProviderConfig): Promise<boolean> {
    await this.delay(800);
    return !!config.apiKey;
  }
}

export class AnthropicProvider extends BaseProvider {
  constructor() {
    super('anthropic', 'Anthropic Direct');
  }

  async analyzeImage(image: File, modelId: string, _config: ProviderConfig, modeId?: AnalysisModeId): Promise<AnalysisResult> {
    await this.delay(1000);
    return {
      status: 'success',
      filename: image.name,
      content_type: image.type,
      analysis_text: `Mock Anthropic analysis for ${modelId} using mode ${modeId}`,
      model_used: modelId,
    };
  }

  async compareImages(_imageA: File, _imageB: File, _modelId: string, _config: ProviderConfig): Promise<CompareResult> {
    await this.delay(1000);
    return {
      status: 'success',
      similarity_score: 50,
      is_identical: false,
      summary: 'Mock diff summary: The objects have distinct differences.',
      material_differences: 'Mock material differences',
      manufacturing_differences: 'Mock manufacturing differences',
      repairability_differences: 'Mock repairability differences',
      cost_differences: 'Mock cost differences',
      failure_point_differences: 'Mock failure differences',
    };
  }

  async chat(_messages: import('../types').ChatMessage[], modelId: string, _config: ProviderConfig): Promise<string> {
    await this.delay(1000);
    return `Mock chat response from Anthropic using ${modelId}`;
  }

  async testConnection(config: ProviderConfig): Promise<boolean> {
    await this.delay(800);
    return !!config.apiKey;
  }
}

export class OllamaProvider extends BaseProvider {
  constructor() {
    super('ollama', 'Local Models (Ollama)');
  }

  async analyzeImage(image: File, modelId: string, _config: ProviderConfig, modeId?: AnalysisModeId): Promise<AnalysisResult> {
    await this.delay(1000);
    return {
      status: 'success',
      filename: image.name,
      content_type: image.type,
      analysis_text: `Mock Ollama analysis for ${modelId} using mode ${modeId}`,
      model_used: modelId,
    };
  }

  async compareImages(_imageA: File, _imageB: File, _modelId: string, _config: ProviderConfig): Promise<CompareResult> {
    await this.delay(1000);
    return {
      status: 'success',
      similarity_score: 50,
      is_identical: false,
      summary: 'Mock diff summary: The objects have distinct differences.',
      material_differences: 'Mock material differences',
      manufacturing_differences: 'Mock manufacturing differences',
      repairability_differences: 'Mock repairability differences',
      cost_differences: 'Mock cost differences',
      failure_point_differences: 'Mock failure differences',
    };
  }

  async chat(_messages: import('../types').ChatMessage[], modelId: string, _config: ProviderConfig): Promise<string> {
    await this.delay(1000);
    return `Mock chat response from Ollama using ${modelId}`;
  }

  async testConnection(config: ProviderConfig): Promise<boolean> {
    if (!config.endpoint) return false;
    try {
      const response = await fetch(`${config.endpoint}/api/version`);
      return response.ok;
    } catch {
      return false;
    }
  }

  async fetchModels(config: ProviderConfig): Promise<AIModel[]> {
    if (!config.endpoint) throw new Error("Local Endpoint is required for Ollama");
    
    const response = await fetch(`${config.endpoint}/api/tags`);
    if (!response.ok) {
      throw new Error(`Failed to fetch local models: ${response.statusText}`);
    }

    const json = await response.json();
    const modelsData = json.models || [];

    return modelsData.map((m: any) => {
      const name = m.name.toLowerCase();
      const visionSupport = name.includes('llava') || name.includes('vl');
      
      return {
        id: m.name,
        name: m.name,
        provider_name: 'Ollama',
        is_free: true,
        vision_support: visionSupport,
        context_length: 0,
      };
    });
  }
}
