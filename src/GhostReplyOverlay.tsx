import React, { useState, useEffect, useRef } from 'react';
import { X, Zap } from 'lucide-react';

interface GhostReplyProps {
  visible: boolean;
  originalMessage: string;
  platform: string;
  onClose: () => void;
  onInsert: (text: string) => void;
}

const MOCK_SUGGESTIONS = {
  formal: [
    "Thank you for your message. I'll review this and get back to you within the hour.",
    "I appreciate you reaching out. Let me look into this matter and follow up shortly.",
    "Understood. I will take care of this promptly and confirm once completed.",
  ],
  friendly: [
    "Hey! Got it, I'll take a look and get back to you soon 😊",
    "Thanks for the heads up! Let me check on this real quick.",
    "Sure thing! I'm on it, will update you shortly 👍",
  ],
  brief: [
    "Noted, will do.",
    "On it!",
    "Got it, thanks.",
  ],
};

export default function GhostReplyOverlay({ visible, originalMessage, platform, onClose, onInsert }: GhostReplyProps) {
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedText, setStreamedText] = useState('');
  const overlayRef = useRef<HTMLDivElement>(null);

  const suggestions = [
    MOCK_SUGGESTIONS.formal[Math.floor(Math.random() * 3)],
    MOCK_SUGGESTIONS.friendly[Math.floor(Math.random() * 3)],
    MOCK_SUGGESTIONS.brief[Math.floor(Math.random() * 3)],
  ];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!visible) return;
      if (e.key === 'Escape') {
        onClose();
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        handleStream(suggestions[0]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visible, onClose]);

  const handleStream = async (text: string) => {
    setIsStreaming(true);
    setStreamedText('');
    
    for (const char of text) {
      await new Promise(r => setTimeout(r, 30));
      setStreamedText(prev => prev + char);
    }
    
    setIsStreaming(false);
    onInsert(text);
    setTimeout(onClose, 500);
  };

  const handleChipClick = (text: string) => {
    if (isStreaming) return;
    handleStream(text);
  };

  if (!visible) return null;

  return (
    <div 
      ref={overlayRef}
      className="rounded-xl border p-3 mb-2 backdrop-blur-xl"
      style={{
        background: 'rgba(30, 29, 53, 0.98)',
        borderColor: 'var(--border)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        fontFamily: '"JetBrains Mono", monospace',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <Zap className="w-3 h-3" style={{ color: 'var(--accent)' }} />
          <span className="text-[10px] font-medium tracking-wider uppercase" style={{ color: 'var(--text-hint)' }}>
            NotiFlow suggests
          </span>
        </div>
        <button onClick={onClose} className="p-0.5 rounded hover:bg-white/10 transition-colors">
          <X className="w-3 h-3" style={{ color: 'var(--text-hint)' }} />
        </button>
      </div>

      {/* Streaming preview */}
      {isStreaming && (
        <div className="px-3 py-2 rounded-lg mb-2 text-[12px] border"
             style={{ 
               background: 'var(--bg-input)', 
               color: 'var(--accent)',
               borderColor: 'rgba(255,96,0,0.2)'
             }}>
          {streamedText}
          <span className="animate-pulse">▊</span>
        </div>
      )}

      {/* Suggestion chips */}
      {!isStreaming && (
        <div className="flex flex-col gap-1.5">
          {suggestions.map((text, i) => (
            <button
              key={i}
              onClick={() => handleChipClick(text)}
              className="text-left px-3 py-2 rounded-lg transition-all duration-200 text-[12px] leading-relaxed border"
              style={{
                color: i === 0 ? 'var(--text-primary)' : i === 1 ? 'var(--text-secondary)' : 'var(--text-hint)',
                fontStyle: i === 2 ? 'italic' : 'normal',
                background: 'transparent',
                borderColor: 'transparent',
                opacity: 1 - i * 0.15,
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = 'var(--bg-hover)';
                e.currentTarget.style.borderColor = 'var(--border)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.borderColor = 'transparent';
              }}
            >
              <span className="text-[9px] font-bold uppercase tracking-widest block mb-0.5" style={{ 
                color: i === 0 ? 'var(--accent)' : i === 1 ? 'var(--success)' : 'var(--text-hint)' 
              }}>
                {i === 0 ? '⌘ Formal' : i === 1 ? '😊 Friendly' : '⚡ Brief'}
              </span>
              {text}
            </button>
          ))}
        </div>
      )}

      {/* Hint */}
      <div className="mt-2 flex items-center gap-3 text-[9px]" style={{ color: 'var(--text-hint)' }}>
        <span><kbd className="px-1 py-0.5 rounded text-[8px] bg-white/5 border border-white/10">Tab</kbd> accept top</span>
        <span><kbd className="px-1 py-0.5 rounded text-[8px] bg-white/5 border border-white/10">Esc</kbd> dismiss</span>
      </div>
    </div>
  );
}
