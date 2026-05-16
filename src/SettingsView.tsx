import React, { useState } from 'react';
import { Globe, MessageSquare, Instagram, Send, Mail, MessageCircle, ChevronRight, Shield, Eye, EyeOff, User, Clock, BookOpen, Lock, Search, X, Plus } from 'lucide-react';

type SettingsSection = 'general' | 'platforms' | 'vip' | 'focus' | 'digest' | 'privacy';

const SECTIONS: { id: SettingsSection; label: string; icon: React.ElementType }[] = [
  { id: 'general', label: 'General', icon: Globe },
  { id: 'platforms', label: 'Platforms', icon: MessageSquare },
  { id: 'vip', label: 'VIP List', icon: User },
  { id: 'focus', label: 'Focus', icon: Shield },
  { id: 'digest', label: 'Digest', icon: BookOpen },
  { id: 'privacy', label: 'Privacy', icon: Lock },
];

const PLATFORMS = [
  { id: 'gmail', name: 'Gmail', icon: Mail, color: '#EA4335', connected: true },
  { id: 'telegram', name: 'Telegram', icon: Send, color: '#0088cc', connected: true },
  { id: 'zalo', name: 'Zalo', icon: MessageSquare, color: '#0068FF', connected: true },
  { id: 'messenger', name: 'Messenger', icon: MessageCircle, color: '#0084ff', connected: false },
  { id: 'instagram', name: 'Instagram', icon: Instagram, color: '#E4405F', connected: true },
];

export default function SettingsView() {
  const [section, setSection] = useState<SettingsSection>('general');
  const [lang, setLang] = useState('en');
  const [vipSearch, setVipSearch] = useState('');
  const [vips, setVips] = useState(['Boss', 'Mom', 'Nguyễn Văn A', 'Client ABC']);
  const [newVip, setNewVip] = useState('');
  const [digestTime, setDigestTime] = useState('08:00');
  const [digestLang, setDigestLang] = useState('vi');

  const addVip = () => { if (newVip.trim()) { setVips([...vips, newVip.trim()]); setNewVip(''); } };
  const removeVip = (v: string) => setVips(vips.filter(x => x !== v));

  return (
    <div className="flex h-full" style={{ background: 'var(--bg-primary)' }}>
      {/* Left Nav */}
      <div className="w-[100px] border-r shrink-0 py-3 px-1" style={{ borderColor: 'var(--border)', background: 'var(--bg-card)' }}>
        {SECTIONS.map(s => {
          const Icon = s.icon;
          return (
            <button key={s.id} onClick={() => setSection(s.id)}
              className="w-full flex flex-col items-center gap-1 py-2 px-1 rounded-xl mb-1 transition-all text-center"
              style={{ background: section === s.id ? 'rgba(255,96,0,0.12)' : 'transparent', color: section === s.id ? 'var(--accent)' : 'var(--text-hint)' }}>
              <Icon className="w-4 h-4" />
              <span className="text-[9px] font-bold uppercase tracking-wider">{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* Right Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {section === 'general' && (
          <div className="flex flex-col gap-3">
            <h3 className="text-[14px] font-bold" style={{ fontFamily: 'Poppins', color: 'var(--text-primary)' }}>General</h3>
            <div className="rounded-xl p-3 border flex items-center justify-between" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
              <div>
                <span className="text-[13px] font-semibold block" style={{ color: 'var(--text-primary)' }}>Language</span>
                <span className="text-[10px]" style={{ color: 'var(--text-hint)' }}>Interface language</span>
              </div>
              <div className="flex gap-1">
                {['en', 'vi'].map(l => (
                  <button key={l} onClick={() => setLang(l)} className="px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all"
                    style={{ background: lang === l ? 'var(--accent)' : 'var(--bg-primary)', color: lang === l ? 'white' : 'var(--text-secondary)', border: `1px solid ${lang === l ? 'var(--accent)' : 'var(--border)'}` }}>
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <div className="rounded-xl p-3 border flex items-center justify-between" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
              <div><span className="text-[13px] font-semibold block" style={{ color: 'var(--text-primary)' }}>Theme</span><span className="text-[10px]" style={{ color: 'var(--text-hint)' }}>Dark mode only</span></div>
              <span className="text-[11px] px-2 py-1 rounded-lg" style={{ background: 'var(--bg-primary)', color: 'var(--text-secondary)' }}>🌙 Dark</span>
            </div>
          </div>
        )}

        {section === 'platforms' && (
          <div className="flex flex-col gap-3">
            <h3 className="text-[14px] font-bold" style={{ fontFamily: 'Poppins', color: 'var(--text-primary)' }}>Platforms</h3>
            {PLATFORMS.map(p => {
              const Icon = p.icon;
              return (
                <div key={p.id} className="rounded-xl p-3 border flex items-center justify-between" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${p.color}15` }}><Icon className="w-4 h-4" style={{ color: p.color }} /></div>
                    <div>
                      <span className="text-[13px] font-semibold block" style={{ color: 'var(--text-primary)' }}>{p.name}</span>
                      <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full" style={{ background: p.connected ? 'var(--success)' : 'var(--spam)' }} /><span className="text-[10px]" style={{ color: p.connected ? 'var(--success)' : 'var(--text-hint)' }}>{p.connected ? 'Connected' : 'Disconnected'}</span></div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4" style={{ color: 'var(--text-hint)' }} />
                </div>
              );
            })}
          </div>
        )}

        {section === 'vip' && (
          <div className="flex flex-col gap-3">
            <h3 className="text-[14px] font-bold" style={{ fontFamily: 'Poppins', color: 'var(--text-primary)' }}>VIP Senders</h3>
            <div className="flex gap-2">
              <input type="text" value={newVip} onChange={e => setNewVip(e.target.value)} onKeyDown={e => e.key === 'Enter' && addVip()} placeholder="Add VIP sender..."
                className="flex-1 text-[12px] px-3 py-2 rounded-xl border" style={{ background: 'var(--bg-card)', color: 'var(--text-primary)', borderColor: 'var(--border)' }} />
              <button onClick={addVip} className="px-3 rounded-xl" style={{ background: 'var(--accent)', color: 'white' }}><Plus className="w-4 h-4" /></button>
            </div>
            <input type="text" value={vipSearch} onChange={e => setVipSearch(e.target.value)} placeholder="🔍 Search VIPs..."
              className="text-[12px] px-3 py-2 rounded-xl border" style={{ background: 'var(--bg-card)', color: 'var(--text-primary)', borderColor: 'var(--border)' }} />
            <div className="flex flex-wrap gap-2">
              {vips.filter(v => v.toLowerCase().includes(vipSearch.toLowerCase())).map(v => (
                <div key={v} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
                  <span className="text-[12px] font-medium" style={{ color: 'var(--text-primary)' }}>{v}</span>
                  <button onClick={() => removeVip(v)} className="p-0.5 rounded-full hover:bg-white/10"><X className="w-3 h-3" style={{ color: 'var(--text-hint)' }} /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === 'focus' && (
          <div className="flex flex-col gap-3">
            <h3 className="text-[14px] font-bold" style={{ fontFamily: 'Poppins', color: 'var(--text-primary)' }}>Focus Mode</h3>
            <p className="text-[11px]" style={{ color: 'var(--text-hint)' }}>Configure via Focus tab in sidebar</p>
          </div>
        )}

        {section === 'digest' && (
          <div className="flex flex-col gap-3">
            <h3 className="text-[14px] font-bold" style={{ fontFamily: 'Poppins', color: 'var(--text-primary)' }}>Digest Settings</h3>
            <div className="rounded-xl p-3 border" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
              <span className="text-[13px] font-semibold block mb-2" style={{ color: 'var(--text-primary)' }}>Delivery Time</span>
              <input type="time" value={digestTime} onChange={e => setDigestTime(e.target.value)}
                className="w-full text-[13px] p-2.5 rounded-xl border" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)', borderColor: 'var(--border)' }} />
            </div>
            <div className="rounded-xl p-3 border flex items-center justify-between" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
              <span className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>Digest Language</span>
              <div className="flex gap-1">
                {['vi', 'en'].map(l => (
                  <button key={l} onClick={() => setDigestLang(l)} className="px-3 py-1.5 rounded-lg text-[11px] font-bold"
                    style={{ background: digestLang === l ? 'var(--accent)' : 'var(--bg-primary)', color: digestLang === l ? 'white' : 'var(--text-secondary)' }}>{l.toUpperCase()}</button>
                ))}
              </div>
            </div>
          </div>
        )}

        {section === 'privacy' && (
          <div className="flex flex-col gap-3">
            <h3 className="text-[14px] font-bold" style={{ fontFamily: 'Poppins', color: 'var(--text-primary)' }}>Privacy</h3>
            {[
              { text: 'Sender name (display only)', stored: true },
              { text: 'Subject preview (max 120 chars)', stored: true },
              { text: 'Classification result & reason', stored: true },
              { text: 'Timestamp of notification', stored: true },
              { text: 'Full message body', stored: false },
              { text: 'Passwords or payment data', stored: false },
              { text: 'Browsing history', stored: false },
              { text: 'Third-party analytics', stored: false },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: 'var(--bg-card)' }}>
                {item.stored ? <Eye className="w-3.5 h-3.5" style={{ color: 'var(--success)' }} /> : <EyeOff className="w-3.5 h-3.5" style={{ color: 'var(--urgent)' }} />}
                <span className="text-[12px]" style={{ color: item.stored ? 'var(--text-secondary)' : 'var(--text-hint)' }}>{item.text}</span>
                <span className="ml-auto text-[9px] font-bold uppercase" style={{ color: item.stored ? 'var(--success)' : 'var(--urgent)' }}>{item.stored ? 'Stored' : 'Never'}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
