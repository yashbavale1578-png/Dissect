import { useState, type ChangeEvent } from "react";
import { useSettings } from "../hooks/useSettings";
import { ProviderFactory } from "../lib/providers/ProviderFactory";
import type { AnalysisResult } from "../lib/providers/types";
import { type AnalysisModeId, strategies } from '../lib/providers/AnalysisStrategy';
import { ExpertChatModal } from "../components/ExpertChatModal";
import { AlertTriangle, ChevronDown, ChevronUp, Package, Wrench, Factory, AlertCircle, Info, Activity } from "lucide-react";

export function AnalysisPage() {
  const { settings } = useSettings();
  const [image, setImage] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showRaw, setShowRaw] = useState(false);
  const [selectedMode, setSelectedMode] = useState<AnalysisModeId>('engineering');
  const [expertModalTitle, setExpertModalTitle] = useState<string | null>(null);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setFileName(file.name);
    setImage(URL.createObjectURL(file));
    setSelectedFile(file);
    setAnalysis(null);
    setErrorMsg(null);
  };

  const removeImage = () => {
    setImage(null);
    setFileName("");
    setSelectedFile(null);
    setAnalysis(null);
    setErrorMsg(null);
  };

  const uploadImage = async () => {
    if (!selectedFile) return;

    setErrorMsg(null);
    setAnalysis(null);

    const apiKey = settings.apiKeys[settings.activeProvider];
    const endpoint = settings.providerEndpoints[settings.activeProvider];
    
    if (settings.activeProvider !== 'ollama' && !apiKey) {
      setErrorMsg(`No API Key configured for ${settings.activeProvider}. Please configure it in Settings.`);
      return;
    }

    if (settings.activeProvider === 'ollama' && !endpoint) {
      setErrorMsg(`No Local Endpoint configured for Ollama. Please configure it in Settings.`);
      return;
    }

    if (!settings.selectedModelId) {
      setErrorMsg("No model selected. Please select a model in the Models tab.");
      return;
    }

    try {
      setUploading(true);
      
      const provider = ProviderFactory.getProvider(settings.activeProvider);
      
      const result = await provider.analyzeImage(selectedFile, settings.selectedModelId, { apiKey, endpoint }, selectedMode);
      setAnalysis(result);

    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.message || "An unknown error occurred during analysis.");
    } finally {
      setUploading(false);
    }
  };

  const renderCard = (title: string, icon: any, content: string | string[] | undefined, expertLabel: string, expertTitle: string) => {
    if (!content || (Array.isArray(content) && content.length === 0)) return null;

    return (
      <div style={{
        background: 'var(--bg)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        padding: '20px',
        boxShadow: 'var(--shadow)',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        height: '100%',
      }}>
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16px', color: 'var(--text-h)' }}>
          {icon}
          {title}
        </h3>
        {Array.isArray(content) ? (
          <ul style={{ margin: 0, paddingLeft: '20px', color: 'var(--text)', lineHeight: '1.5', flex: 1 }}>
            {content.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        ) : (
          <p style={{ margin: 0, color: 'var(--text)', lineHeight: '1.5', flex: 1 }}>{content}</p>
        )}
        
        <button 
          onClick={() => setExpertModalTitle(expertTitle)}
          style={{
            marginTop: '12px',
            padding: '8px 12px',
            background: 'var(--code-bg)',
            color: 'var(--text-h)',
            border: '1px solid var(--border)',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 500,
            transition: 'background 0.2s',
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = 'var(--border)'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'var(--code-bg)'}
        >
          {expertLabel}
        </button>
      </div>
    );
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingTop: "40px",
        paddingBottom: "80px",
      }}
    >
      <h1>Dissect Analysis</h1>
      
      <div style={{ display: 'flex', gap: '16px', marginBottom: "32px", color: "var(--text)", alignItems: 'center' }}>
        <span>Provider: <strong>{ProviderFactory.getProvider(settings.activeProvider)?.name || 'None'}</strong></span>
        <span>•</span>
        <span>Model: <strong>{settings.selectedModelId || 'None Selected'}</strong></span>
        <span>•</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <label htmlFor="mode-select" style={{ fontWeight: 500 }}>Mode:</label>
          <select 
            id="mode-select"
            value={selectedMode} 
            onChange={(e) => setSelectedMode(e.target.value as AnalysisModeId)}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              background: 'var(--code-bg)',
              color: 'var(--text)',
              border: '1px solid var(--border)',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            {Object.values(strategies).map(strategy => (
              <option key={strategy.modeId} value={strategy.modeId}>
                {strategy.displayName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {errorMsg && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          color: '#ef4444',
          padding: '16px 20px',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '24px',
          maxWidth: '500px',
          width: '100%',
        }}>
          <AlertTriangle size={24} />
          <div>{errorMsg}</div>
        </div>
      )}

      <input
        type="file"
        accept="image/*"
        onChange={handleImageChange}
        style={{ marginBottom: "24px" }}
      />

      {image && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
          <p>{fileName}</p>

          <img
            src={image}
            alt="preview"
            style={{
              maxWidth: "500px",
              maxHeight: "400px",
              objectFit: 'contain',
              borderRadius: "8px",
              boxShadow: "var(--shadow)",
              border: "1px solid var(--border)",
            }}
          />

          <div style={{ display: "flex", gap: "12px" }}>
            <button 
              onClick={uploadImage} 
              disabled={uploading}
              style={{
                padding: "12px 24px",
                background: "var(--accent)",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                cursor: uploading ? "not-allowed" : "pointer",
                fontWeight: "bold",
                fontSize: "16px",
              }}
            >
              {uploading ? "Analyzing..." : `Analyze (${strategies[selectedMode]?.displayName})`}
            </button>
            <button 
              onClick={removeImage}
              style={{
                padding: "12px 24px",
                background: "transparent",
                color: "var(--text)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "16px",
              }}
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {analysis && (
        <div style={{ width: '100%', maxWidth: '900px', marginTop: '48px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid var(--border)', paddingBottom: '16px' }}>
            <h2 style={{ margin: 0 }}>{strategies[selectedMode]?.displayName || 'Analysis'} Results</h2>
            {analysis.confidence && (
              <span style={{ 
                background: 'var(--code-bg)', 
                padding: '6px 12px', 
                borderRadius: '16px',
                fontSize: '14px',
                fontWeight: 600,
                color: 'var(--text-h)',
                border: '1px solid var(--border)'
              }}>
                Confidence: {analysis.confidence}
              </span>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
            {Object.entries(analysis).map(([key, value]) => {
              const standardKeys = ['status', 'filename', 'content_type', 'analysis_text', 'model_used', 'confidence', 'raw_response'];
              if (standardKeys.includes(key) || value === null || value === undefined) return null;
              
              const title = key.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
              
              // Try to pick a relevant icon based on the key
              let icon = <Info size={18} />;
              let expertLabel = `Ask ${title} Expert`;
              let expertTitle = `${title} Expert`;

              if (key.includes('failure') || key.includes('error') || key.includes('weakness') || key.includes('wear')) { 
                icon = <AlertCircle size={18} color="#ef4444" />; 
                expertLabel = "⚠️ Ask Failure Expert"; 
                expertTitle = "Failure Expert"; 
              } else if (key.includes('manufactur') || key.includes('product') || key.includes('process')) { 
                icon = <Factory size={18} />; 
                expertLabel = "🏭 Ask Manufacturing Expert"; 
                expertTitle = "Manufacturing Expert"; 
              } else if (key.includes('assembl') || key.includes('repair') || key.includes('tool') || key.includes('maintain') || key.includes('maintenance')) { 
                icon = <Wrench size={18} />; 
                expertLabel = "🔧 Ask Repair Expert"; 
                expertTitle = "Repair Expert"; 
              } else if (key.includes('material') || key.includes('type')) { 
                icon = <Package size={18} />; 
                expertLabel = "🔬 Ask Materials Expert"; 
                expertTitle = "Materials Expert"; 
              } else if (key.includes('cost') || key.includes('price')) { 
                icon = <Activity size={18} />; 
                expertLabel = "💰 Ask Cost Expert"; 
                expertTitle = "Cost Expert"; 
              } else {
                expertLabel = `🧠 Ask ${title} Expert`;
                expertTitle = `${title} Expert`;
              }
              
              return renderCard(title, icon, value as string | string[], expertLabel, expertTitle);
            })}
          </div>

          {/* Fallback for placeholder generic text if structured data failed or using a dummy provider */}
          {(Object.keys(analysis).length <= 7 && analysis.analysis_text) && (
            <div style={{ marginTop: '24px', padding: '20px', background: 'var(--code-bg)', borderRadius: '12px' }}>
              <p style={{ margin: 0, lineHeight: 1.6 }}>{analysis.analysis_text}</p>
            </div>
          )}

          {analysis.raw_response && (
            <div style={{ marginTop: '32px', border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden' }}>
              <button 
                onClick={() => setShowRaw(!showRaw)}
                style={{ 
                  width: '100%', 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '16px 20px',
                  background: 'var(--code-bg)',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-h)',
                  fontWeight: 600,
                  fontSize: '16px'
                }}
              >
                Raw Model Response
                {showRaw ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>
              
              {showRaw && (
                <div style={{ padding: '20px', background: 'var(--bg)', borderTop: '1px solid var(--border)' }}>
                  <pre style={{ 
                    margin: 0, 
                    whiteSpace: 'pre-wrap', 
                    wordWrap: 'break-word',
                    fontFamily: 'var(--mono)',
                    fontSize: '14px',
                    color: 'var(--text)',
                    maxHeight: '400px',
                    overflowY: 'auto'
                  }}>
                    {analysis.raw_response}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {expertModalTitle && analysis && (
        <ExpertChatModal
          expertTitle={expertModalTitle}
          analysis={analysis}
          modeId={selectedMode}
          imageFilename={fileName}
          settings={settings}
          onClose={() => setExpertModalTitle(null)}
        />
      )}
    </div>
  );
}
