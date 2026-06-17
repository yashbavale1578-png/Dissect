import { useState, useEffect } from 'react';

export type ProviderId = 'openrouter' | 'openai' | 'gemini' | 'anthropic' | 'ollama';

export interface Settings {
  activeProvider: ProviderId;
  apiKeys: Partial<Record<ProviderId, string>>;
  providerEndpoints: Partial<Record<ProviderId, string>>;
  connectionStatus: Partial<Record<ProviderId, 'success' | 'error' | 'untested'>>;
  lastValidationTime: Partial<Record<ProviderId, number>>;
  selectedModelId: string | null;
}

const DEFAULT_SETTINGS: Settings = {
  activeProvider: 'openrouter',
  apiKeys: {},
  providerEndpoints: {
    ollama: 'http://localhost:11434',
  },
  connectionStatus: {},
  lastValidationTime: {},
  selectedModelId: null,
};

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(() => {
    const saved = localStorage.getItem('dissect_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_SETTINGS, ...parsed };
      } catch (e) {
        console.error('Failed to parse settings', e);
      }
    }
    return DEFAULT_SETTINGS;
  });

  useEffect(() => {
    localStorage.setItem('dissect_settings', JSON.stringify(settings));
  }, [settings]);

  const setProvider = (providerId: ProviderId) => {
    setSettings((s) => ({ ...s, activeProvider: providerId }));
  };

  const setApiKey = (providerId: ProviderId, key: string) => {
    setSettings((s) => ({
      ...s,
      apiKeys: { ...s.apiKeys, [providerId]: key },
    }));
  };

  const setEndpoint = (providerId: ProviderId, url: string) => {
    setSettings((s) => ({
      ...s,
      providerEndpoints: { ...s.providerEndpoints, [providerId]: url },
    }));
  };

  const setConnectionStatus = (providerId: ProviderId, status: 'success' | 'error' | 'untested', time: number) => {
    setSettings((s) => ({
      ...s,
      connectionStatus: { ...s.connectionStatus, [providerId]: status },
      lastValidationTime: { ...s.lastValidationTime, [providerId]: time },
    }));
  };

  const setSelectedModelId = (modelId: string | null) => {
    setSettings((s) => ({ ...s, selectedModelId: modelId }));
  };

  return { settings, setProvider, setApiKey, setEndpoint, setConnectionStatus, setSelectedModelId };
}
