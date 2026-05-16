import React, { useState } from 'react';
import { MessageSquare, MessageCircle, Instagram, Send, Mail, ExternalLink } from 'lucide-react';
import { cn } from './AppLayout';
import GhostReplyOverlay from './GhostReplyOverlay';

const PLATFORM_DETAILS: Record<string, any> = {
  zalo: { name: 'Zalo', icon: MessageSquare, color: '#0068FF', emoji: '💬' },
  messenger: { name: 'Messenger', icon: MessageCircle, color: '#0084ff', emoji: '💭' },
  instagram: { name: 'Instagram', icon: Instagram, color: '#E4405F', emoji: '📸' },
  telegram: { name: 'Telegram', icon: Send, color: '#0088cc', emoji: '✈️' },
  gmail: { name: 'Gmail', icon: Mail, color: '#EA4335', emoji: '📧' },
};

const CHAT_DATA = [
  { id: 1, name: 'Sarah Jenkins', avatar: null, initials: 'SJ', time: '10:42 AM', message: 'Hey, are we still on for the design review later?', unread: true, count: 0, priority: 'NORMAL' },
  { id: 2, name: 'Marketing Team', avatar: null, initials: 'MT', time: 'Yesterday', message: "Michael: I've updated the assets folder.", unread: true, count: 2, priority: 'LATER' },
  { id: 3, name: 'Boss — Urgent', avatar: null, initials: 'B', time: '9:15 AM', message: '🔴 Gấp: Nộp báo cáo trước 5h chiều!', unread: true, count: 1, priority: 'URGENT' },
  { id: 4, name: 'Jessica Chen', avatar: null, initials: 'JC', time: 'Tue', message: "Thanks! I'll get back to you.", unread: false, count: 0, priority: 'NORMAL' },
  { id: 5, name: 'Promo Newsletter', avatar: null, initials: 'P', time: 'Mon', message: "🎉 Flash sale 50% off!", unread: true, count: 0, priority: 'SPAM' },
];

const PRI_COLOR: Record<string, string> = { URGENT: 'var(--urgent)', NORMAL: 'var(--normal)', LATER: 'var(--later)', SPAM: 'var(--spam)' };

export default function PlatformChatView({ platform }: { platform: string }) {
  const details = PLATFORM_DETAILS[platform];
  const [filter, setFilter] = useState('All');
  const [showGhost, setShowGhost] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [selectedChat, setSelectedChat] = useState<number | null>(null);

  if (!details) return <div className="p-4 text-sm" style={{ color: 'var(--text-hint)' }}>Platform not found.</div>;
  const Icon = details.icon;

  const filtered = CHAT_DATA.filter(c => filter === 'Unread' ? c.unread : filter === 'Urgent' ? c.priority === 'URGENT' : true);

  return (
    <div className="flex flex-col h-full relative" style={{ background: 'var(--bg-primary)' }}>
      {/* Header */}
      <div className="px-4 py-3 border-b flex items-center gap-2.5 sticky top-0 z-10" style={{ borderColor: 'var(--border)', background: 'var(--bg-card)' }}>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${details.color}20` }}>
          <Icon className="w-[18px] h-[18px]" style={{ color: details.color }} />
        </div>
        <div>
          <h1 className="text-[15px] font-bold" style={{ fontFamily: 'Poppins, sans-serif', color: 'var(--text-primary)' }}>{details.name}</h1>
          <p className="text-[10px]" style={{ color: 'var(--text-hint)' }}>{CHAT_DATA.filter(c => c.unread).length} unread</p>
        </div>
      </div>

      {/* Filters */}
      <div className="px-3 py-2 flex gap-2 border-b" style={{ borderColor: 'var(--border)' }}>
        {['All', 'Unread', 'Urgent'].map(tf => (
          <button key={tf} onClick={() => setFilter(tf)} className="px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all"
            style={{ background: filter === tf ? 'var(--accent)' : 'var(--bg-card)', color: filter === tf ? 'white' : 'var(--text-secondary)', border: `1px solid ${filter === tf ? 'var(--accent)' : 'var(--border)'}` }}>
            {tf}
          </button>
        ))}
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto pb-24">
        {filtered.map(chat => (
          <div key={chat.id} onClick={() => { setSelectedChat(chat.id); setShowGhost(false); }}
            className="px-4 py-3 border-b cursor-pointer transition-all"
            style={{ borderColor: 'var(--border)', background: selectedChat === chat.id ? 'var(--bg-hover)' : chat.unread ? 'var(--bg-card)' : 'transparent', borderLeft: `3px solid ${PRI_COLOR[chat.priority]}` }}
            onMouseEnter={e => { if (selectedChat !== chat.id) e.currentTarget.style.background = 'var(--bg-hover)'; }}
            onMouseLeave={e => { if (selectedChat !== chat.id) e.currentTarget.style.background = chat.unread ? 'var(--bg-card)' : 'transparent'; }}>
            <div className="flex gap-3 items-center">
              <div className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center" style={{ background: 'var(--bg-hover)' }}>
                <span className="text-sm font-bold" style={{ color: details.color }}>{chat.initials}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-baseline mb-0.5">
                  <h3 className="text-[13px] truncate pr-2" style={{ color: chat.unread ? 'var(--text-primary)' : 'var(--text-secondary)', fontWeight: chat.unread ? 700 : 400 }}>{chat.name}</h3>
                  <span className="text-[10px] shrink-0" style={{ color: chat.unread ? PRI_COLOR[chat.priority] : 'var(--text-hint)' }}>{chat.time}</span>
                </div>
                <p className="text-[12px] truncate" style={{ color: 'var(--text-hint)' }}>{chat.message}</p>
              </div>
              {chat.count > 0 && <div className="h-5 min-w-[20px] px-1.5 rounded-full flex items-center justify-center" style={{ background: details.color }}><span className="text-[10px] font-bold text-white">{chat.count}</span></div>}
            </div>
          </div>
        ))}
      </div>

      {/* Reply with Ghost */}
      <div className="absolute bottom-0 left-0 w-full border-t p-3" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <GhostReplyOverlay visible={showGhost} originalMessage="" platform={platform} onClose={() => setShowGhost(false)} onInsert={t => setReplyText(t)} />
        <div className="flex gap-2 items-center">
          <input type="text" placeholder="Type a reply..." value={replyText} onChange={e => setReplyText(e.target.value)} onFocus={() => selectedChat && setShowGhost(true)}
            className="flex-1 text-[12px] px-3 py-2.5 rounded-xl border" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)', borderColor: showGhost ? 'var(--accent)' : 'var(--border)', fontFamily: '"JetBrains Mono", monospace' }} />
          <button className="p-2.5 rounded-xl" style={{ background: 'var(--accent)', color: 'white' }}><Send className="w-4 h-4" /></button>
        </div>
      </div>
    </div>
  );
}
