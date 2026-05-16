import React, { useState } from 'react';
import { Bot, Bell, Clock, ShieldAlert, Sparkles, Zap, Send, AlertTriangle } from 'lucide-react';
import { cn } from './AppLayout';

interface ClassificationResult {
  priority: 'URGENT' | 'NORMAL' | 'LATER' | 'SPAM';
  reason: string;
  suggested_action: string;
  ai_reply_hint: string | null;
}

interface NotificationHistoryItem {
  id: string;
  platform: string;
  sender: string;
  subject: string;
  timestamp: string;
  result: ClassificationResult;
}

const PRIORITY_COLORS: Record<string, string> = {
  URGENT: 'var(--urgent)',
  NORMAL: 'var(--normal)',
  LATER: 'var(--later)',
  SPAM: 'var(--spam)',
};

const PRIORITY_BG: Record<string, string> = {
  URGENT: 'rgba(231,76,60,0.12)',
  NORMAL: 'rgba(55,138,221,0.12)',
  LATER: 'rgba(239,159,39,0.12)',
  SPAM: 'rgba(74,74,106,0.12)',
};

const PRIORITY_ICONS: Record<string, React.ReactNode> = {
  URGENT: <AlertTriangle className="w-3.5 h-3.5" />,
  NORMAL: <Bell className="w-3.5 h-3.5" />,
  LATER: <Clock className="w-3.5 h-3.5" />,
  SPAM: <ShieldAlert className="w-3.5 h-3.5" />,
};

export default function NotificationsView({ onNotification }: { onNotification?: (n: any) => void }) {
  const [platform, setPlatform] = useState('gmail');
  const [sender, setSender] = useState('');
  const [subject, setSubject] = useState('');
  const [vipList, setVipList] = useState('boss, mom');
  
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ClassificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<NotificationHistoryItem[]>([]);

  const handleClassify = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setResult(null);

    const notification = {
      platform,
      sender,
      subject: subject.slice(0, 120), // RULE P-1: max 120 chars
      timestamp: new Date().toISOString(),
      vip_list: vipList.split(',').map(s => s.trim()).filter(Boolean)
    };

    try {
      let data: ClassificationResult;
      
      try {
        const response = await fetch('/api/classify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ notification })
        });

        if (!response.ok) throw new Error('API unavailable');
        data = await response.json();
      } catch {
        // Fallback: local mock classifier (works without API key)
        await new Promise(r => setTimeout(r, 800));
        data = localClassify(notification);
      }

      setResult(data);
      
      const historyItem: NotificationHistoryItem = {
        id: Date.now().toString(),
        platform,
        sender,
        subject,
        timestamp: notification.timestamp,
        result: data,
      };
      setHistory(prev => [historyItem, ...prev].slice(0, 10));

      // Trigger toast + rainbow + sound in parent
      if (onNotification) {
        onNotification({
          ...notification,
          priority: data.priority,
          reason: data.reason,
          aiReplyHint: data.ai_reply_hint,
        });
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 flex flex-col h-full gap-4">
      {/* Header */}
      <div className="mb-1">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" 
               style={{ background: 'linear-gradient(135deg, var(--accent), #FF8C00)' }}>
            <Zap className="w-3.5 h-3.5 text-white" />
          </div>
          <h2 className="text-base font-bold" style={{ fontFamily: 'Poppins, sans-serif', color: 'var(--text-primary)' }}>
            AI Classifier
          </h2>
        </div>
        <p className="text-[12px]" style={{ color: 'var(--text-hint)' }}>
          Simulate incoming notifications & classify with AI
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleClassify} className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold tracking-wider uppercase" style={{ color: 'var(--text-hint)' }}>Platform</label>
          <select 
            value={platform} 
            onChange={e => setPlatform(e.target.value)}
            className="w-full text-[13px] p-2.5 rounded-xl border"
            style={{ 
              background: 'var(--bg-card)', 
              color: 'var(--text-primary)', 
              borderColor: 'var(--border)' 
            }}
          >
            <option value="gmail">📧 Gmail</option>
            <option value="telegram">✈️ Telegram</option>
            <option value="zalo">💬 Zalo</option>
            <option value="messenger">💭 Messenger</option>
            <option value="instagram">📸 Instagram</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold tracking-wider uppercase" style={{ color: 'var(--text-hint)' }}>Sender</label>
          <input 
            type="text" 
            value={sender} 
            onChange={e => setSender(e.target.value)}
            placeholder="e.g. boss, Nguyễn Văn A"
            className="w-full text-[13px] p-2.5 rounded-xl border"
            style={{ 
              background: 'var(--bg-card)', 
              color: 'var(--text-primary)', 
              borderColor: 'var(--border)' 
            }}
            required
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold tracking-wider uppercase" style={{ color: 'var(--text-hint)' }}>Subject / Message</label>
          <input 
            type="text" 
            value={subject} 
            onChange={e => setSubject(e.target.value)}
            placeholder="e.g. Urgent: nộp báo cáo trước 5h chiều"
            className="w-full text-[13px] p-2.5 rounded-xl border"
            style={{ 
              background: 'var(--bg-card)', 
              color: 'var(--text-primary)', 
              borderColor: 'var(--border)' 
            }}
            required
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold tracking-wider uppercase" style={{ color: 'var(--text-hint)' }}>VIP List</label>
          <input 
            type="text" 
            value={vipList} 
            onChange={e => setVipList(e.target.value)}
            placeholder="boss, mom, Giám đốc"
            className="w-full text-[13px] p-2.5 rounded-xl border"
            style={{ 
              background: 'var(--bg-card)', 
              color: 'var(--text-primary)', 
              borderColor: 'var(--border)' 
            }}
          />
        </div>

        <button 
          type="submit" 
          disabled={isLoading}
          className="mt-1 w-full py-2.5 rounded-xl text-[13px] font-bold flex justify-center items-center gap-2 transition-all duration-200 hover:scale-[1.02] disabled:opacity-60 disabled:hover:scale-100"
          style={{ 
            background: 'linear-gradient(135deg, var(--accent), #FF8C00)',
            color: 'white',
            boxShadow: '0 4px 20px rgba(255,96,0,0.3)',
          }}
        >
          {isLoading ? <SpinIcon /> : <Sparkles className="w-4 h-4" />}
          {isLoading ? 'Classifying...' : 'Simulate Incoming'}
        </button>
      </form>

      {/* Loading Skeleton (RULE U-4) */}
      {isLoading && (
        <div className="rounded-xl p-4 border" style={{ borderColor: 'var(--border)', background: 'var(--bg-card)' }}>
          <div className="skeleton h-4 w-20 mb-3" />
          <div className="skeleton h-3 w-full mb-2" />
          <div className="skeleton h-3 w-3/4" />
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="text-[12px] p-3 rounded-xl border" 
             style={{ color: '#FF6B6B', background: 'rgba(231,76,60,0.1)', borderColor: 'rgba(231,76,60,0.2)' }}>
          ⚠️ {error}
        </div>
      )}

      {/* Result Card */}
      {result && (
        <div className="rounded-xl overflow-hidden border" style={{ borderColor: 'var(--border)' }}>
          <div className="p-3 flex items-center gap-2 text-[12px] font-bold" style={{
            background: PRIORITY_BG[result.priority],
            color: PRIORITY_COLORS[result.priority],
          }}>
            {PRIORITY_ICONS[result.priority]}
            {result.priority}
            <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full font-medium" 
                  style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)' }}>
              {result.suggested_action}
            </span>
          </div>
          
          <div className="p-3 text-[13px] flex flex-col gap-2" style={{ background: 'var(--bg-card)' }}>
            <div>
              <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>Reason: </span>
              <span style={{ color: 'var(--text-secondary)' }}>{result.reason}</span>
            </div>

            {result.ai_reply_hint && (
              <div className="text-[12px] p-2.5 rounded-lg flex gap-2 border"
                   style={{ background: 'var(--bg-primary)', borderColor: 'var(--border)' }}>
                <Bot className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
                <span className="italic" style={{ color: 'var(--text-secondary)', fontFamily: '"JetBrains Mono", monospace', fontSize: '11px' }}>
                  "{result.ai_reply_hint}"
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div className="mt-1">
          <h3 className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-hint)' }}>
            Recent Classifications
          </h3>
          <div className="flex flex-col gap-1.5">
            {history.map(item => (
              <div key={item.id} 
                   className={`rounded-lg p-2.5 border flex items-center gap-2.5 ${
                     item.result.priority === 'URGENT' ? 'priority-urgent' : 
                     item.result.priority === 'NORMAL' ? 'priority-normal' : 
                     item.result.priority === 'LATER' ? 'priority-later' : 'priority-spam'
                   }`}
                   style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                <span className="text-sm">{item.platform === 'gmail' ? '📧' : item.platform === 'telegram' ? '✈️' : item.platform === 'zalo' ? '💬' : item.platform === 'messenger' ? '💭' : '📸'}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{item.sender}</span>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{
                      color: PRIORITY_COLORS[item.result.priority],
                      background: PRIORITY_BG[item.result.priority],
                    }}>{item.result.priority}</span>
                  </div>
                  <p className="text-[11px] truncate" style={{ color: 'var(--text-hint)' }}>{item.subject}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SpinIcon() {
  return (
    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  );
}

// Local fallback classifier when Gemini API is unavailable
function localClassify(notification: any): ClassificationResult {
  const subject = (notification.subject || '').toLowerCase();
  const sender = (notification.sender || '').toLowerCase();
  const vips = (notification.vip_list || []).map((v: string) => v.toLowerCase());

  const urgentKeywords = ['urgent', 'gấp', 'khẩn', 'deadline', 'meeting', 'họp', 'nộp', 'asap', 'ngay', 'immediately', 'due', 'overdue'];
  const spamKeywords = ['unsubscribe', 'promo', 'offer', 'sale', 'quảng cáo', 'khuyến mãi', 'newsletter', 'flash sale', 'discount'];
  const laterKeywords = ['group', 'nhóm', 'likes', 'comment', 'followed', 'joined'];

  const isVip = vips.some((v: string) => sender.includes(v));
  const hasUrgent = urgentKeywords.some(k => subject.includes(k));
  const hasSpam = spamKeywords.some(k => subject.includes(k));
  const hasLater = laterKeywords.some(k => subject.includes(k));

  if (isVip || hasUrgent) {
    return {
      priority: 'URGENT',
      reason: isVip ? `${notification.sender} is in your VIP list` : 'Contains urgent keywords',
      suggested_action: 'Reply now',
      ai_reply_hint: 'I received your message and will handle it right away.',
    };
  }
  if (hasSpam) {
    return { priority: 'SPAM', reason: 'Promotional content detected', suggested_action: 'Hidden', ai_reply_hint: null };
  }
  if (hasLater) {
    return { priority: 'LATER', reason: 'Group or informational message', suggested_action: 'In digest', ai_reply_hint: null };
  }
  return {
    priority: 'NORMAL',
    reason: 'Direct message, may need a reply',
    suggested_action: 'Check later',
    ai_reply_hint: 'Thanks for your message, I\'ll get back to you shortly.',
  };
}

