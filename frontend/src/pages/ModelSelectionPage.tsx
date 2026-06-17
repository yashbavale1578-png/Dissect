import { useState } from 'react';
import { Search, Image as ImageIcon, AlignLeft, RefreshCw, Cpu, AlertTriangle } from 'lucide-react';
import { useModels } from '../hooks/useModels';
import { useSettings } from '../hooks/useSettings';
import type { AIModel } from '../lib/providers/types';

type FilterCategory = 'all' | 'free' | 'paid' | 'vision' | 'text';

export function ModelSelectionPage() {
  const { models, loading, error, refreshModels } = useModels();
  const { settings, setSelectedModelId } = useSettings();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('all');

  const filteredModels = models.filter((model) => {
    // Search filter
    const matchesSearch = model.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          model.id.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    // Category filter
    switch (activeFilter) {
      case 'free': return model.is_free;
      case 'paid': return !model.is_free;
      case 'vision': return model.vision_support;
      case 'text': return !model.vision_support;
      default: return true;
    }
  });

  const handleSelectModel = (modelId: string) => {
    setSelectedModelId(modelId);
  };

  const renderModelCard = (model: AIModel) => {
    const isSelected = settings.selectedModelId === model.id;

    return (
      <div key={model.id} style={{
        border: `1px solid ${isSelected ? 'var(--accent)' : 'var(--border)'}`,
        borderRadius: '12px',
        padding: '20px',
        background: isSelected ? 'var(--accent-bg)' : 'var(--bg)',
        boxShadow: isSelected ? '0 0 0 2px var(--accent)' : 'var(--shadow)',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        transition: 'all 0.2s',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ paddingRight: '12px' }}>
            <h3 style={{ margin: '0 0 6px 0', fontSize: '18px', lineHeight: 1.3 }}>{model.name}</h3>
            <span style={{ color: 'var(--text)', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Cpu size={14} /> {model.provider_name}
            </span>
          </div>
          <span style={{
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '12px',
            fontWeight: 'bold',
            background: model.is_free ? 'rgba(16, 185, 129, 0.1)' : 'rgba(139, 92, 246, 0.1)',
            color: model.is_free ? '#10b981' : '#8b5cf6',
            border: `1px solid ${model.is_free ? 'rgba(16, 185, 129, 0.2)' : 'rgba(139, 92, 246, 0.2)'}`,
            flexShrink: 0,
          }}>
            {model.is_free ? 'FREE' : 'PAID'}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {model.vision_support && (
            <span style={{ background: 'var(--code-bg)', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-h)' }}>
              <ImageIcon size={14} /> Vision
            </span>
          )}
          {!model.vision_support && (
            <span style={{ background: 'var(--code-bg)', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-h)' }}>
              <AlignLeft size={14} /> Text Only
            </span>
          )}
          {model.context_length > 0 && (
            <span style={{ background: 'var(--code-bg)', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', color: 'var(--text-h)' }}>
              {Math.round(model.context_length / 1000)}k Context
            </span>
          )}
        </div>

        <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
          <p style={{ margin: '0 0 12px 0', fontSize: '12px', color: 'var(--text)', fontFamily: 'var(--mono)', wordBreak: 'break-all' }}>
            {model.id}
          </p>
          <button
            onClick={() => handleSelectModel(model.id)}
            style={{
              width: '100%',
              padding: '10px',
              background: isSelected ? 'var(--accent)' : 'transparent',
              color: isSelected ? '#fff' : 'var(--text-h)',
              border: `1px solid ${isSelected ? 'var(--accent)' : 'var(--border)'}`,
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 600,
              transition: 'all 0.2s',
            }}
          >
            {isSelected ? 'Selected' : 'Select Model'}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px', textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ margin: 0 }}>Model Discovery</h1>
        <button
          onClick={refreshModels}
          disabled={loading}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 16px',
            background: 'var(--code-bg)',
            color: 'var(--text-h)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1,
          }}
        >
          <RefreshCw size={16} className={loading ? "spin" : ""} />
          {loading ? 'Fetching...' : 'Refresh Models'}
        </button>
      </div>

      <style>
        {`
          .spin { animation: spin 1s linear infinite; }
          @keyframes spin { 100% { transform: rotate(360deg); } }
        `}
      </style>

      {error ? (
        <div style={{
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          color: '#ef4444',
          padding: '20px',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}>
          <AlertTriangle size={24} />
          <div>
            <h3 style={{ margin: '0 0 4px 0' }}>Error Fetching Models</h3>
            <p style={{ margin: 0 }}>{error}</p>
          </div>
        </div>
      ) : loading && models.length === 0 ? (
        <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text)' }}>
          <RefreshCw size={32} className="spin" style={{ marginBottom: '16px' }} />
          <h2>Discovering Models...</h2>
          <p>Connecting to provider to fetch available AI models.</p>
        </div>
      ) : (
        <>
          <div style={{ 
            display: 'flex', 
            gap: '16px', 
            marginBottom: '32px',
            flexWrap: 'wrap',
            alignItems: 'center'
          }}>
            <div style={{ position: 'relative', flex: '1 1 300px' }}>
              <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text)' }} />
              <input
                type="text"
                placeholder="Search models by name or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px 12px 40px',
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  background: 'var(--bg)',
                  color: 'var(--text-h)',
                  fontSize: '16px',
                  boxSizing: 'border-box'
                }}
              />
            </div>
            
            <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
              {(['all', 'free', 'paid', 'vision', 'text'] as FilterCategory[]).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '20px',
                    border: `1px solid ${activeFilter === filter ? 'var(--text-h)' : 'var(--border)'}`,
                    background: activeFilter === filter ? 'var(--text-h)' : 'transparent',
                    color: activeFilter === filter ? 'var(--bg)' : 'var(--text)',
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                    whiteSpace: 'nowrap',
                    fontWeight: 500,
                  }}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {filteredModels.length === 0 ? (
            <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text)' }}>
              <h3>No models found</h3>
              <p>Try adjusting your search or filters.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
              {filteredModels.map(renderModelCard)}
            </div>
          )}
        </>
      )}
    </div>
  );
}
