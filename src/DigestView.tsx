import React, { useState } from 'react';
import { BookOpen, AlertTriangle, Info, Inbox, Calendar, Sparkles, ExternalLink } from 'lucide-react';

const DIGEST_DATA = {
  needsAction: [
    { id: 1, platform: 'gmail', sender: 'Boss', subject: 'Nộp báo cáo Q2 trước thứ 6', time: '9:15 AM', priority: 'URGENT' },
    { id: 2, platform: 'messenger', sender: 'Client ABC', subject: 'Confirm meeting at 3pm tomorrow', time: '11:30 AM', priority: 'URGENT' },
  ],
  goodToKnow: [
    { id: 3, platform: 'telegram', sender: 'Dev Team', subject: 'Sprint planning notes updated', time: '8:00 AM', priority: 'NORMAL' },
    { id: 4, platform: 'zalo', sender: 'HR Department', subject: 'Thông báo nghỉ lễ 2/9', time: '7:45 AM', priority: 'NORMAL' },
    { id: 5, platform: 'gmail', sender: 'GitHub', subject: 'PR #142 merged to main', time: '6:20 AM', priority: 'NORMAL' },
  ],
  batched: [
    { id: 6, platform: 'instagram', sender: 'Social Updates', subject: '5 new likes on your post', time: '—', priority: 'LATER' },
    { id: 7, platform: 'gmail', sender: 'Newsletter', subject: 'Weekly tech digest from HackerNews', time: '—', priority: 'LATER' },
    { id: 8, platform: 'telegram', sender: 'Group: Random', subject: '23 new messages in Random chat', time: '—', priority: 'LATER' },
  ],
  schedule: [
    { id: 9, time: '10:00 AM', event: 'Design Review — Figma link attached', source: 'gmail' },
    { id: 10, time: '2:00 PM', event: 'Sprint Planning — Zoom', source: 'telegram' },
    { id: 11, time: '5:00 PM', event: 'Deadline: Q2 Report submission', source: 'gmail' },
  ],
};

const EMOJI: Record<string, string> = { gmail: '📧', telegram: '✈️', zalo: '💬', messenger: '💭', instagram: '📸' };
const PRI_COLOR: Record<string, string> = { URGENT: 'var(--urgent)', NORMAL: 'var(--normal)', LATER: 'var(--later)' };

export default function DigestView() {
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const today = new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const generateSummary = async () => {
    setLoading(true);
    // Simulated AI summary
    await new Promise(r => setTimeout(r, 1500));
    setAiSummary("📋 Hôm nay bạn có 2 việc cần xử lý gấp: báo cáo Q2 (deadline 5h chiều) và xác nhận meeting với Client ABC. 5 thông báo thường có thể xem sau. Lịch: 3 cuộc họp từ 10h sáng.");
    setLoading(false);
  };

  const Section = ({ title, icon, items, color }: { title: string; icon: React.ReactNode; items: typeof DIGEST_DATA.needsAction; color: string }) => (
    <div className="mb-4">
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color }}>{title}</span>
        <span className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ background: `${color}20`, color }}>{items.length}</span>
      </div>
      {items.map(item => (
        <div key={item.id} className="flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 cursor-pointer transition-all border-l-[3px]"
          style={{ background: 'var(--bg-card)', borderLeftColor: PRI_COLOR[item.priority] || 'var(--border)' }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
          onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-card)'}>
          <span className="text-sm">{EMOJI[item.platform]}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-semibold" style={{ color: 'var(--text-primary)' }}>{item.sender}</span>
              <span className="text-[9px]" style={{ color: 'var(--text-hint)' }}>{item.time}</span>
            </div>
            <p className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>{item.subject}</p>
          </div>
          <ExternalLink className="w-3 h-3 shrink-0 opacity-0 group-hover:opacity-100" style={{ color: 'var(--text-hint)' }} />
        </div>
      ))}
    </div>
  );

  return (
    <div className="p-4 flex flex-col h-full gap-3">
      {/* Header */}
      <div className="mb-1">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--later), #FFB347)' }}>
            <BookOpen className="w-3.5 h-3.5 text-white" />
          </div>
          <h2 className="text-base font-bold" style={{ fontFamily: 'Poppins, sans-serif', color: 'var(--text-primary)' }}>Morning Digest</h2>
        </div>
        <p className="text-[11px]" style={{ color: 'var(--text-hint)' }}>{today}</p>
      </div>

      {/* AI Summary */}
      {aiSummary ? (
        <div className="rounded-xl p-3 border" style={{ background: 'rgba(255,96,0,0.08)', borderColor: 'rgba(255,96,0,0.2)' }}>
          <div className="flex items-center gap-1.5 mb-1.5">
            <Sparkles className="w-3 h-3" style={{ color: 'var(--accent)' }} />
            <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>AI Summary</span>
          </div>
          <p className="text-[12px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{aiSummary}</p>
        </div>
      ) : (
        <button onClick={generateSummary} disabled={loading}
          className="w-full py-2.5 rounded-xl text-[12px] font-bold flex items-center justify-center gap-2 transition-all hover:scale-[1.02] disabled:opacity-60"
          style={{ background: 'linear-gradient(135deg, var(--accent), #FF8C00)', color: 'white', boxShadow: '0 4px 15px rgba(255,96,0,0.3)' }}>
          {loading ? '⏳ Generating...' : <><Sparkles className="w-3.5 h-3.5" /> Generate AI Summary</>}
        </button>
      )}

      {/* Sections */}
      <div className="flex-1 overflow-y-auto">
        <Section title="Needs Action" icon={<AlertTriangle className="w-3.5 h-3.5" style={{ color: 'var(--urgent)' }} />} items={DIGEST_DATA.needsAction} color="var(--urgent)" />
        <Section title="Good to Know" icon={<Info className="w-3.5 h-3.5" style={{ color: 'var(--normal)' }} />} items={DIGEST_DATA.goodToKnow} color="var(--normal)" />
        <Section title="Batched" icon={<Inbox className="w-3.5 h-3.5" style={{ color: 'var(--later)' }} />} items={DIGEST_DATA.batched} color="var(--later)" />

        {/* Schedule */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-3.5 h-3.5" style={{ color: 'var(--success)' }} />
            <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--success)' }}>Schedule</span>
          </div>
          {DIGEST_DATA.schedule.map(item => (
            <div key={item.id} className="flex items-center gap-3 px-3 py-2 rounded-lg mb-1" style={{ background: 'var(--bg-card)' }}>
              <span className="text-[12px] font-bold tabular-nums w-16 shrink-0" style={{ color: 'var(--accent)', fontFamily: '"JetBrains Mono", monospace' }}>{item.time}</span>
              <div className="flex-1 min-w-0">
                <p className="text-[12px] truncate" style={{ color: 'var(--text-primary)' }}>{item.event}</p>
              </div>
              <span className="text-xs">{EMOJI[item.source]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
