import React, { useState, useEffect, useCallback } from 'react';
import { Bell, X, Clock, Sparkles, MessageSquare, Volume2 } from 'lucide-react';

interface ToastProps {
  notification: {
    platform: string;
    sender: string;
    subject: string;
    timestamp: string;
    priority: 'URGENT' | 'NORMAL' | 'LATER' | 'SPAM';
    reason: string;
    aiReplyHint?: string | null;
  };
  onDismiss: () => void;
  onReply?: () => void;
  onSnooze?: () => void;
}

const PLATFORM_ICONS: Record<string, string> = {
  gmail: '📧',
  telegram: '✈️',
  zalo: '💬',
  messenger: '💭',
  instagram: '📸',
};

export default function NotificationToast({ notification, onDismiss, onReply, onSnooze }: ToastProps) {
  const [isExiting, setIsExiting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(notification.priority === 'URGENT' ? null : 8);

  const handleDismiss = useCallback(() => {
    setIsExiting(true);
    setTimeout(onDismiss, 300);
  }, [onDismiss]);

  // Auto-dismiss for NORMAL after 8s
  useEffect(() => {
    if (notification.priority === 'URGENT') return;

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev === null) return null;
        if (prev <= 1) {
          handleDismiss();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [notification.priority, handleDismiss]);

  const isUrgent = notification.priority === 'URGENT';

  return (
    <div 
      className={`fixed bottom-6 right-6 z-[100000] w-[340px] ${isExiting ? 'toast-exit' : 'toast-enter'} ${isUrgent ? 'toast-shake' : ''}`}
    >
      <div 
        className="rounded-2xl overflow-hidden backdrop-blur-xl border"
        style={{
          background: isUrgent 
            ? 'linear-gradient(135deg, rgba(231,76,60,0.15), rgba(30,29,53,0.98))'
            : 'rgba(30,29,53,0.98)',
          borderColor: isUrgent ? 'rgba(231,76,60,0.4)' : 'var(--border)',
          boxShadow: isUrgent 
            ? '0 20px 60px rgba(231,76,60,0.3), 0 0 30px rgba(231,76,60,0.1)'
            : '0 20px 60px rgba(0,0,0,0.5)',
        }}
      >
        {/* Priority bar */}
        <div className="h-[3px]" style={{ 
          background: isUrgent 
            ? 'linear-gradient(90deg, #E74C3C, #FF6B6B, #E74C3C)' 
            : 'linear-gradient(90deg, var(--normal), #5BA3E6, var(--normal))' 
        }} />

        {/* Header */}
        <div className="flex items-center justify-between px-4 pt-3 pb-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">{PLATFORM_ICONS[notification.platform] || '🔔'}</span>
            <span className="text-sm font-bold" style={{ 
              color: 'var(--text-primary)', 
              fontFamily: 'Poppins, sans-serif' 
            }}>
              {notification.sender}
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full font-bold tracking-wider" style={{
              background: isUrgent ? 'rgba(231,76,60,0.2)' : 'rgba(55,138,221,0.2)',
              color: isUrgent ? '#FF6B6B' : '#5BA3E6',
            }}>
              {notification.priority}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {timeLeft !== null && (
              <span className="text-[10px] tabular-nums" style={{ color: 'var(--text-hint)' }}>
                {timeLeft}s
              </span>
            )}
            <button 
              onClick={handleDismiss}
              className="p-1 rounded-lg transition-colors hover:bg-white/10"
              style={{ color: 'var(--text-hint)' }}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-4 pb-3">
          <p className="text-[13px] leading-relaxed line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
            {notification.subject}
          </p>
          <span className="text-[10px] mt-1 block" style={{ color: 'var(--text-hint)' }}>
            {new Date(notification.timestamp).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        {/* Action row */}
        <div className="flex items-center gap-2 px-4 pb-3">
          <button 
            onClick={onReply}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[12px] font-semibold transition-all duration-200 hover:scale-[1.02]"
            style={{ 
              background: 'linear-gradient(135deg, var(--accent), #FF8C00)', 
              color: 'white',
              boxShadow: '0 4px 15px rgba(255,96,0,0.3)'
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Reply with AI ✦
          </button>
          <button 
            onClick={handleDismiss}
            className="px-3 py-2 rounded-xl text-[12px] font-medium transition-colors border"
            style={{ 
              color: 'var(--text-secondary)', 
              borderColor: 'var(--border)',
              background: 'transparent'
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            Dismiss
          </button>
          <button 
            onClick={onSnooze}
            className="px-3 py-2 rounded-xl text-[12px] font-medium transition-colors border flex items-center gap-1"
            style={{ 
              color: 'var(--text-secondary)', 
              borderColor: 'var(--border)',
              background: 'transparent'
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <Clock className="w-3 h-3" />
            1h
          </button>
        </div>
      </div>
    </div>
  );
}
