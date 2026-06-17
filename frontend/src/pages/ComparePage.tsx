import { useState, type ChangeEvent } from "react";
import { AlertTriangle, ArrowRightLeft, Loader2, Package, Factory, Wrench, Activity, AlertCircle } from "lucide-react";
import { useSettings } from "../hooks/useSettings";
import { ProviderFactory } from "../lib/providers/ProviderFactory";
import type { CompareResult } from "../lib/providers/types";

export function ComparePage() {
  const [imageA, setImageA] = useState<string | null>(null);
  const [imageB, setImageB] = useState<string | null>(null);
  const [fileA, setFileA] = useState<File | null>(null);
  const [fileB, setFileB] = useState<File | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CompareResult | null>(null);
  
  const { settings } = useSettings();

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>, side: 'A' | 'B') => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMsg("Unsupported file type. Please upload an image.");
      return;
    }

    setErrorMsg(null);

    const imageUrl = URL.createObjectURL(file);

    if (side === 'A') {
      setImageA(imageUrl);
      setFileA(file);
    } else {
      setImageB(imageUrl);
      setFileB(file);
    }
  };

  const clearImage = (side: 'A' | 'B') => {
    if (side === 'A') {
      setImageA(null);
      setFileA(null);
    } else {
      setImageB(null);
      setFileB(null);
    }
    setErrorMsg(null);
  };

  const handleCompare = async () => {
    if (!fileA || !fileB) return;

    setLoading(true);
    setErrorMsg(null);
    setResult(null);

    try {
      const apiKey = settings.apiKeys[settings.activeProvider];
      const endpoint = settings.providerEndpoints[settings.activeProvider];
      const modelId = settings.selectedModelId;

      if (settings.activeProvider !== 'ollama' && !apiKey) {
        throw new Error(`No API Key configured for ${settings.activeProvider}.`);
      }
      if (!modelId) {
        throw new Error("No model selected in settings.");
      }

      const provider = ProviderFactory.getProvider(settings.activeProvider);
      const res = await provider.compareImages(fileA, fileB, modelId, { apiKey, endpoint });

      if (res.status === 'success') {
        setResult(res);
      } else {
        throw new Error("Comparison failed.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An unexpected error occurred during comparison.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      paddingTop: "40px",
      paddingBottom: "80px",
      width: "100%",
      maxWidth: "1200px",
      margin: "0 auto",
    }}>
      <h1>Compare Objects</h1>
      <p style={{ color: "var(--text)", marginBottom: "32px", textAlign: "center" }}>
        Upload two images to begin your comparison analysis.
      </p>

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

      {/* Main Comparison Container */}
      <div className="compare-container" style={{
        display: "flex",
        width: "100%",
        gap: "32px",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: "40px",
      }}>
        
        {/* Responsive CSS via inline style block */}
        <style>{`
          .compare-container {
            flex-direction: row;
          }
          @media (max-width: 768px) {
            .compare-container {
              flex-direction: column;
            }
          }
        `}</style>

        {/* Side A */}
        <div style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "16px",
          background: "var(--bg)",
          border: "1px dashed var(--border)",
          borderRadius: "16px",
          padding: "24px",
          minHeight: "400px",
          justifyContent: "center",
        }}>
          <h2>Image A</h2>
          {!imageA ? (
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleImageChange(e, 'A')}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', width: '100%' }}>
              <p style={{ margin: 0, wordBreak: 'break-all', textAlign: 'center' }}>{fileA?.name}</p>
              <img
                src={imageA}
                alt="preview A"
                style={{
                  maxWidth: "100%",
                  maxHeight: "300px",
                  objectFit: 'contain',
                  borderRadius: "8px",
                  boxShadow: "var(--shadow)",
                  border: "1px solid var(--border)",
                }}
              />
              <button 
                onClick={() => clearImage('A')}
                style={{
                  padding: "8px 16px",
                  background: "transparent",
                  color: "var(--text)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                Remove
              </button>
            </div>
          )}
        </div>

        {/* Center VS */}
        <div style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--accent)",
          color: "#fff",
          width: "60px",
          height: "60px",
          borderRadius: "50%",
          fontWeight: "bold",
          fontSize: "20px",
          flexShrink: 0,
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        }}>
          VS
        </div>

        {/* Side B */}
        <div style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "16px",
          background: "var(--bg)",
          border: "1px dashed var(--border)",
          borderRadius: "16px",
          padding: "24px",
          minHeight: "400px",
          justifyContent: "center",
        }}>
          <h2>Image B</h2>
          {!imageB ? (
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleImageChange(e, 'B')}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', width: '100%' }}>
              <p style={{ margin: 0, wordBreak: 'break-all', textAlign: 'center' }}>{fileB?.name}</p>
              <img
                src={imageB}
                alt="preview B"
                style={{
                  maxWidth: "100%",
                  maxHeight: "300px",
                  objectFit: 'contain',
                  borderRadius: "8px",
                  boxShadow: "var(--shadow)",
                  border: "1px solid var(--border)",
                }}
              />
              <button 
                onClick={() => clearImage('B')}
                style={{
                  padding: "8px 16px",
                  background: "transparent",
                  color: "var(--text)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                Remove
              </button>
            </div>
          )}
        </div>
      </div>

      <button 
        onClick={handleCompare}
        disabled={!imageA || !imageB || loading}
        style={{
          padding: "16px 32px",
          background: (!imageA || !imageB || loading) ? "var(--border)" : "var(--accent)",
          color: (!imageA || !imageB || loading) ? "var(--text)" : "#fff",
          border: "none",
          borderRadius: "8px",
          cursor: (!imageA || !imageB || loading) ? "not-allowed" : "pointer",
          fontWeight: "bold",
          fontSize: "18px",
          display: "flex",
          alignItems: "center",
          gap: "12px",
          opacity: (!imageA || !imageB || loading) ? 0.6 : 1,
          transition: "all 0.2s",
        }}
      >
        <ArrowRightLeft size={24} />
        {loading ? "Comparing..." : "Compare Objects"}
      </button>

      {/* Results Section */}
      {loading && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', marginTop: '40px' }}>
          <Loader2 size={48} color="var(--accent)" className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
          <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
          <p style={{ color: 'var(--text)', fontSize: '18px', fontWeight: 500 }}>Comparing Objects...</p>
        </div>
      )}

      {result && !loading && (
        <div style={{ width: '100%', marginTop: '40px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div style={{ 
            background: 'var(--accent-bg)', border: '1px solid var(--accent)', borderRadius: '12px', padding: '24px',
            color: 'var(--text-h)', display: 'flex', alignItems: 'center', justifyContent: 'space-between'
          }}>
            <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ArrowRightLeft size={24} />
              {result.is_identical ? "Identical Objects Detected" : "Comparison Summary"}
            </h2>
            <div style={{
              background: 'var(--accent)', color: '#fff', padding: '8px 16px', borderRadius: '20px', fontWeight: 'bold', fontSize: '18px'
            }}>
              {result.similarity_score}% Similar
            </div>
          </div>

          {result.is_identical ? (
            <div style={{ 
              display: 'flex', flexDirection: 'column', gap: '24px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '12px', padding: '24px', boxShadow: 'var(--shadow)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#10b981' }}>
                <AlertCircle size={24} />
                <h3 style={{ margin: 0 }}>No Significant Differences</h3>
              </div>
              <p style={{ margin: 0, color: 'var(--text)', lineHeight: 1.6 }}>{result.no_significant_differences}</p>
              
              <h4 style={{ margin: '16px 0 8px 0', color: 'var(--text-h)' }}>Key Similarities</h4>
              <p style={{ margin: 0, color: 'var(--text)', lineHeight: 1.6 }}>{result.key_similarities}</p>
            </div>
          ) : (
            <>
              <div style={{ 
                background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '12px', padding: '24px',
                boxShadow: 'var(--shadow)'
              }}>
                <p style={{ margin: 0, fontSize: '16px', lineHeight: 1.6, color: 'var(--text)' }}>{result.summary}</p>
              </div>

              <div style={{ 
                display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px'
              }}>
                {[
                  { title: "Material Differences", content: result.material_differences, icon: <Package size={20}/> },
                  { title: "Manufacturing Differences", content: result.manufacturing_differences, icon: <Factory size={20}/> },
                  { title: "Repairability Differences", content: result.repairability_differences, icon: <Wrench size={20}/> },
                  { title: "Cost Differences", content: result.cost_differences, icon: <Activity size={20}/> },
                  { title: "Failure Point Differences", content: result.failure_point_differences, icon: <AlertCircle size={20} color="#ef4444"/> }
                ].map((cat, i) => (
                  <div key={i} style={{
                    background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px',
                    boxShadow: 'var(--shadow)'
                  }}>
                    <h3 style={{ margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-h)' }}>
                      {cat.icon} {cat.title}
                    </h3>
                    <p style={{ margin: 0, color: 'var(--text)', lineHeight: 1.6 }}>{cat.content}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

    </div>
  );
}
