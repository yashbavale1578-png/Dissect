import { useState, useEffect, useCallback } from 'react';
import { useSettings } from './useSettings';
import { ProviderFactory } from '../lib/providers/ProviderFactory';
import type { AIModel } from '../lib/providers/types';

export function useModels() {
  const { settings } = useSettings();
  const [models, setModels] = useState<AIModel[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchModels = useCallback(async () => {
    const provider = ProviderFactory.getProvider(settings.activeProvider);
    const apiKey = settings.apiKeys[settings.activeProvider];
    const endpoint = settings.providerEndpoints[settings.activeProvider];

    if (settings.activeProvider !== 'ollama' && !apiKey) {
      setModels([]);
      setError(`No API key configured for ${provider.name}. Please configure it in Settings.`);
      return;
    }

    if (settings.activeProvider === 'ollama' && !endpoint) {
      setModels([]);
      setError(`No local endpoint configured for Ollama. Please configure it in Settings.`);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const fetchedModels = await provider.fetchModels({ apiKey, endpoint });
      setModels(fetchedModels);
    } catch (err: any) {
      console.error("Error fetching models:", err);
      setError(err.message || 'Failed to fetch models from the provider.');
      setModels([]);
    } finally {
      setLoading(false);
    }
  }, [settings.activeProvider, settings.apiKeys]);

  useEffect(() => {
    fetchModels();
  }, [fetchModels]);

  return { models, loading, error, refreshModels: fetchModels };
}
