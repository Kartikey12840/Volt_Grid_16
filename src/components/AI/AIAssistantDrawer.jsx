import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, X, Bot, User, Loader2, Lightbulb, MessageSquare } from 'lucide-react';
import { askPlanningAssistant } from '../../services/gemini.js';

function renderInlineBold(text) {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={i} className="font-bold text-white">{part.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function renderFormattedMessage(text) {
  const lines = String(text || '').split(/\r?\n/);
  return (
    <div className="space-y-1.5">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={idx} className="text-xs font-extrabold text-emerald-300 pt-1">
              {renderInlineBold(trimmed.slice(4))}
            </h4>
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h3 key={idx} className="text-[13px] font-extrabold text-emerald-300 pt-1">
              {renderInlineBold(trimmed.slice(3))}
            </h3>
          );
        }
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={idx} className="flex items-start gap-1.5 pl-1">
              <span className="text-emerald-400 font-bold">•</span>
              <span>{renderInlineBold(trimmed.slice(2))}</span>
            </div>
          );
        }
        return <p key={idx}>{renderInlineBold(trimmed)}</p>;
      })}
    </div>
  );
}

const QUICK_PROMPTS = [
  'Why is this location ranked #1?',
  'Compare the top 2 candidate locations',
  'What happens if we add 2 more charging stations?',
  'Summarize this deployment plan for state regulators'
];

export default function AIAssistantDrawer({
  isOpen,
  onClose,
  selectedCandidate,
  optimizationResult,
  cityData
}) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: `Hello! I am the **EV Infrastructure Planning Assistant**.

I can explain why specific candidate sites were selected in **${cityData.name}**, breakdown trade-offs between coverage vs utilization, and synthesize technical summaries using our deterministic MCLP coverage model.`
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (!isOpen) return null;

  const handleSend = async (textToSend) => {
    const query = textToSend || input;
    if (!query.trim() || isLoading) return;

    const userMsg = { role: 'user', text: query };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const reply = await askPlanningAssistant({
        prompt: query,
        candidate: selectedCandidate,
        optimizationResult,
        cityData,
        history: messages
      });

      setMessages(prev => [...prev, { role: 'assistant', text: reply }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', text: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-[1200] w-full sm:w-[440px] bg-dark-900 border-l border-slate-700/80 shadow-2xl flex flex-col animate-slide-left">
      {/* Header */}
      <div className="p-4 border-b border-slate-800 bg-slate-900 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
              Planning &amp; Technical Assistant
            </h2>
            <p className="text-[10px] text-slate-300 font-mono">Context: {cityData.name} • Active Scenario</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close AI planning assistant"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-300 hover:text-slate-100 hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Suggested Quick Prompt Chips */}
      <div className="p-3 border-b border-slate-800/80 bg-dark-950/40">
        <div className="flex items-center gap-1 text-[10px] uppercase font-bold text-slate-400 mb-2">
          <Lightbulb className="w-3 h-3 text-amber-400" />
          <span>Recommended Questions:</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((prompt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSend(prompt)}
              className="text-[11px] bg-dark-850 hover:bg-slate-800 border border-slate-700/70 text-slate-300 hover:text-emerald-300 px-2.5 py-1 rounded-lg transition-colors text-left"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Body */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3.5 text-xs">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-2.5 ${
              msg.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            {msg.role === 'assistant' && (
              <div className="w-6 h-6 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Bot className="w-3.5 h-3.5 text-emerald-400" />
              </div>
            )}

            <div
              className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-emerald-600 text-dark-950 font-medium rounded-tr-none'
                  : 'bg-dark-850 border border-slate-800 text-slate-200 rounded-tl-none'
              }`}
            >
              {msg.role === 'assistant' ? renderFormattedMessage(msg.text) : msg.text}
            </div>

            {msg.role === 'user' && (
              <div className="w-6 h-6 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0 mt-0.5">
                <User className="w-3.5 h-3.5 text-slate-300" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-slate-400 text-xs bg-dark-850 p-2.5 rounded-xl border border-slate-800 w-fit">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
            <span>Analyzing scenario telemetry...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="p-3 border-t border-slate-800 bg-dark-850/80">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label="Ask the AI planning assistant"
            placeholder="Ask about site suitability, coverage lift, or tradeoffs..."
            className="flex-1 min-h-[44px] bg-dark-950 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            aria-label="Send message to AI assistant"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white font-semibold transition-all shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <p className="text-[10px] text-slate-500 mt-1.5 text-center">
          Powered by Deterministic Geospatial Optimization & Gemini • Technical Estimates
        </p>
      </div>
    </div>
  );
}
