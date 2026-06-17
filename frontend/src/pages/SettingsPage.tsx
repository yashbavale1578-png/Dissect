import { useState } from 'react';
import { useSettings } from '../hooks/useSettings';
import type { ProviderId } from '../hooks/useSettings';
import { ProviderFactory } from '../lib/providers/ProviderFactory';
import { Eye, EyeOff, Save, ExternalLink, Activity, Clock, Cpu } from 'lucide-react';

export function SettingsPage() {
  const { settings, setProvider, setApiKey, setEndpoint, setConnectionStatus } = useSettings();
  const [showKey, setShowKey] = useState(false);
  const [keyInput, setKeyInput] = useState(settings.apiKeys[settings.activeProvider] || '');
  const [endpointInput, setEndpointInput] = useState(settings.providerEndpoints[settings.activeProvider] || 'http://localhost:11434');
  const [testStatus, setTestStatus] = useState<'idle' | 'testing'>('idle');

  const providers = ProviderFactory.getAllProviders();
  const activeProvider = ProviderFactory.getProvider(settings.activeProvider);
  const isOllama = settings.activeProvider === 'ollama';

  const handleProviderChange = (id: ProviderId) => {
    setProvider(id);
    setKeyInput(settings.apiKeys[id] || '');
    setEndpointInput(settings.providerEndpoints[id] || 'http://localhost:11434');
  };

  const handleSaveKey = () => {
    setApiKey(settings.activeProvider, keyInput);
    setConnectionStatus(settings.activeProvider, 'untested' as any, 0);
  };

  const handleTestConnection = async () => {
    setTestStatus('testing');
    try {
      // If Ollama, automatically save the endpoint before testing
      if (isOllama) {
        setEndpoint(settings.activeProvider, endpointInput);
      }
      
      const config = isOllama ? { endpoint: endpointInput } : { apiKey: keyInput };
      const success = await activeProvider.testConnection(config);
      setConnectionStatus(settings.activeProvider, success ? 'success' : 'error', Date.now());
    } catch (e) {
      setConnectionStatus(settings.activeProvider, 'error', Date.now());
    } finally {
      setTestStatus('idle');
    }
  };

  const currentStatus = settings.connectionStatus[settings.activeProvider];
  const lastValidation = settings.lastValidationTime[settings.activeProvider];

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 20px', textAlign: 'left' }}>
      <h1 style={{ marginBottom: '40px' }}>Settings</h1>

      <section style={{ marginBottom: '48px', display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 300px', padding: '20px', background: 'var(--code-bg)', borderRadius: '12px', border: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text)' }}>
            <Activity size={18} />
            <h3 style={{ margin: 0, fontSize: '16px' }}>Connection Status</h3>
          </div>
          <div style={{ marginTop: '12px', fontSize: '18px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            {currentStatus === 'success' && <span style={{ color: '#10b981' }}>Connected</span>}
            {currentStatus === 'error' && <span style={{ color: '#ef4444' }}>Error</span>}
            {(!currentStatus || currentStatus === 'untested') && <span style={{ color: '#f59e0b' }}>Untested</span>}
          </div>
          {lastValidation && (
             <div style={{ marginTop: '8px', fontSize: '14px', color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '4px' }}>
               <Clock size={14} /> Last tested: {new Date(lastValidation).toLocaleTimeString()}
             </div>
          )}
        </div>

        <div style={{ flex: '1 1 300px', padding: '20px', background: 'var(--code-bg)', borderRadius: '12px', border: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text)' }}>
            <Cpu size={18} />
            <h3 style={{ margin: 0, fontSize: '16px' }}>Current Model</h3>
          </div>
          <div style={{ marginTop: '12px', fontSize: '18px', fontWeight: 600 }}>
            {settings.selectedModelId || 'None Selected'}
          </div>
          <div style={{ marginTop: '8px', fontSize: '14px', color: 'var(--text)' }}>
            Provider: {activeProvider?.name}
          </div>
        </div>
      </section>

      <section style={{ marginBottom: '48px' }}>
        <h2 style={{ borderBottom: '1px solid var(--border)', paddingBottom: '12px', marginBottom: '24px' }}>
          AI Provider
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {providers.map((p) => (
            <label 
              key={p.id} 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '12px',
                padding: '16px',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                cursor: 'pointer',
                background: settings.activeProvider === p.id ? 'var(--accent-bg)' : 'transparent',
                borderColor: settings.activeProvider === p.id ? 'var(--accent-border)' : 'var(--border)'
              }}
            >
              <input
                type="radio"
                name="provider"
                value={p.id}
                checked={settings.activeProvider === p.id}
                onChange={() => handleProviderChange(p.id as ProviderId)}
                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
              />
              <span style={{ fontSize: '18px', fontWeight: 500 }}>{p.name}</span>
            </label>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: '48px' }}>
        <h2 style={{ borderBottom: '1px solid var(--border)', paddingBottom: '12px', marginBottom: '24px' }}>
          {isOllama ? 'Local Endpoint' : 'API Key'}
        </h2>
        <p style={{ color: 'var(--text)', marginBottom: '16px' }}>
          {isOllama 
            ? `Configure the local endpoint for your Ollama daemon. The default is http://localhost:11434.`
            : `Configure your API key for ${activeProvider?.name}. Keys are stored locally in your browser.`
          }
        </p>
        
        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            {isOllama ? (
              <input
                type="text"
                value={endpointInput}
                onChange={(e) => setEndpointInput(e.target.value)}
                placeholder="http://localhost:11434"
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  background: 'var(--bg)',
                  color: 'var(--text-h)',
                  fontSize: '16px',
                  boxSizing: 'border-box'
                }}
              />
            ) : (
              <>
                <input
                  type={showKey ? 'text' : 'password'}
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  placeholder={`Enter ${activeProvider?.name} API Key...`}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    paddingRight: '48px',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    background: 'var(--bg)',
                    color: 'var(--text-h)',
                    fontSize: '16px',
                    boxSizing: 'border-box'
                  }}
                />
                <button
                  onClick={() => setShowKey(!showKey)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  title={showKey ? "Hide key" : "Show key"}
                >
                  {showKey ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          {!isOllama && (
            <button
              onClick={handleSaveKey}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 24px',
                background: 'var(--text-h)',
                color: 'var(--bg)',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              <Save size={18} />
              Save Key
            </button>
          )}
          <button
            onClick={handleTestConnection}
            disabled={testStatus === 'testing' || (!isOllama && !keyInput) || (isOllama && !endpointInput)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 24px',
              background: 'transparent',
              color: 'var(--text-h)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              cursor: (testStatus === 'testing' || (!isOllama && !keyInput) || (isOllama && !endpointInput)) ? 'not-allowed' : 'pointer',
              fontWeight: 600,
              opacity: (testStatus === 'testing' || (!isOllama && !keyInput) || (isOllama && !endpointInput)) ? 0.5 : 1,
            }}
          >
            {testStatus === 'testing' ? 'Testing...' : 'Test Connection'}
          </button>
        </div>
      </section>

      {settings.activeProvider === 'openrouter' && (
        <section style={{ 
          background: 'var(--code-bg)', 
          padding: '32px', 
          borderRadius: '12px',
          border: '1px solid var(--border)' 
        }}>
          <h3 style={{ marginTop: 0, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            How to Get an OpenRouter API Key
          </h3>
          
          <ol style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
            <li>Create an OpenRouter account.</li>
            <li>Navigate to Keys.</li>
            <li>Create a new key.</li>
            <li>Copy the key.</li>
            <li>Paste it into Dissect (above).</li>
            <li>Test connection.</li>
          </ol>

          <a 
            href="https://openrouter.ai/keys" 
            target="_blank" 
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 24px',
              background: 'var(--accent)',
              color: '#fff',
              textDecoration: 'none',
              borderRadius: '8px',
              fontWeight: 600,
            }}
          >
            Open OpenRouter <ExternalLink size={18} />
          </a>
        </section>
      )}
    </div>
  );
}
