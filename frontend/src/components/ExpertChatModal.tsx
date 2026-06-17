import { useState, useEffect, useRef } from "react";
import { X, Send, Trash2, Loader2 } from "lucide-react";
import type { AnalysisResult, ChatMessage } from "../lib/providers/types";
import type { AnalysisModeId } from "../lib/providers/AnalysisStrategy";
import { ProviderFactory } from "../lib/providers/ProviderFactory";
import { buildExpertContext } from "../lib/providers/ExpertPrompts";

interface ExpertChatModalProps {
  expertTitle: string;
  analysis: AnalysisResult;
  modeId: AnalysisModeId;
  imageFilename: string;
  settings: any;
  onClose: () => void;
}

export function ExpertChatModal({
  expertTitle,
  analysis,
  modeId,
  imageFilename,
  settings,
  onClose
}: ExpertChatModalProps) {
  const storageKey = `dissect_${expertTitle.toLowerCase().replace(/\s+/g, '_')}_chat`;
  
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Persist messages
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(messages));
  }, [messages, storageKey]);

  const clearChat = () => {
    setMessages([]);
    localStorage.removeItem(storageKey);
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: ChatMessage = { role: "user", content: input.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setErrorMsg(null);
    setLoading(true);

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

      // Construct system context message
      const systemContextMessage: ChatMessage = {
        role: "system",
        content: buildExpertContext(expertTitle, analysis, modeId, imageFilename, modelId)
      };

      // Payload to send to provider
      const payload = [systemContextMessage, ...newMessages];

      const responseText = await provider.chat(payload, modelId, { apiKey, endpoint });

      setMessages((prev) => [...prev, { role: "assistant", content: responseText }]);

    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.message || "Failed to get a response from the expert.");
      // Rollback user message on error
      setMessages((prev) => prev.slice(0, -1));
      setInput(userMessage.content);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
      backdropFilter: 'blur(4px)'
    }}>
      <div style={{
        background: 'var(--bg)', borderRadius: '16px', width: '90%', maxWidth: '600px', height: '80vh',
        boxShadow: 'var(--shadow)', border: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column', overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          padding: '20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          background: 'var(--code-bg)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <h2 style={{ margin: 0, fontSize: '18px', color: 'var(--text-h)' }}>{expertTitle}</h2>
            {messages.length > 0 && (
              <button 
                onClick={clearChat}
                title="Clear Chat"
                style={{
                  background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text)', padding: '4px', display: 'flex', alignItems: 'center'
                }}
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
          <button 
            onClick={onClose}
            style={{
              background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text)', padding: '4px', display: 'flex', alignItems: 'center'
            }}
          >
            <X size={24} />
          </button>
        </div>

        {/* Chat History */}
        <div style={{
          flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px'
        }}>
          {messages.length === 0 ? (
            <div style={{ margin: 'auto', color: 'var(--text)', textAlign: 'center', opacity: 0.7 }}>
              <p>Ask the {expertTitle} a question about the analysis.</p>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div key={idx} style={{
                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                background: msg.role === 'user' ? 'var(--accent)' : 'var(--code-bg)',
                color: msg.role === 'user' ? '#fff' : 'var(--text)',
                padding: '12px 16px',
                borderRadius: '12px',
                maxWidth: '80%',
                border: msg.role === 'user' ? 'none' : '1px solid var(--border)',
                lineHeight: 1.5,
                whiteSpace: 'pre-wrap'
              }}>
                {msg.content}
              </div>
            ))
          )}
          {loading && (
            <div style={{ alignSelf: 'flex-start', color: 'var(--text)', opacity: 0.7, padding: '12px' }}>
              <Loader2 size={20} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
              <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div style={{
          padding: '20px', borderTop: '1px solid var(--border)', background: 'var(--bg)'
        }}>
          {errorMsg && (
            <div style={{ color: '#ef4444', marginBottom: '8px', fontSize: '14px' }}>
              {errorMsg}
            </div>
          )}
          <div style={{ display: 'flex', gap: '12px' }}>
            <input 
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a follow-up question..."
              disabled={loading}
              style={{
                flex: 1, padding: '12px 16px', borderRadius: '8px', border: '1px solid var(--border)',
                background: 'var(--code-bg)', color: 'var(--text)', outline: 'none', fontSize: '15px'
              }}
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || loading}
              style={{
                padding: '12px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: '8px',
                cursor: (!input.trim() || loading) ? 'not-allowed' : 'pointer', opacity: (!input.trim() || loading) ? 0.7 : 1,
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
