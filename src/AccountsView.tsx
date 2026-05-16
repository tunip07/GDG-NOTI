import React, { useState } from 'react';
import { Cpu, MessageSquare, Instagram, Send, Mail, Plus, Zap, MessageCircle } from 'lucide-react';
import { cn } from './AppLayout';

const ACCOUNTS = [
  { id: 'zalo', name: 'Zalo', status: 'Connected', connected: true, icon: MessageSquare, color: '#0068FF' },
  { id: 'messenger', name: 'Messenger', status: 'Connected', connected: true, icon: MessageCircle, color: '#0084ff' },
  { id: 'instagram', name: 'Instagram', status: 'Connected', connected: true, icon: Instagram, color: '#E4405F' },
  { id: 'telegram', name: 'Telegram', status: 'Connected', connected: true, icon: Send, color: '#0088cc' },
  { id: 'gmail', name: 'Gmail', status: 'Disconnected', connected: false, icon: Mail, color: '#EA4335' },
];

export default function AccountsView() {
  const [accounts, setAccounts] = useState(ACCOUNTS);

  const toggle = (id: string, val: boolean) => {
    setAccounts(accounts.map(a => a.id === id ? { ...a, connected: val, status: val ? 'Connected' : 'Disconnected' } : a));
  };

  return (
    <div className="p-4 flex flex-col h-full gap-4">
      <div className="mb-1">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--accent), #FF8C00)' }}>
            <Zap className="w-3.5 h-3.5 text-white" />
          </div>
          <h2 className="text-base font-bold" style={{ fontFamily: 'Poppins, sans-serif', color: 'var(--text-primary)' }}>Dashboard</h2>
        </div>
        <p className="text-[12px]" style={{ color: 'var(--text-hint)' }}>Manage your connected platforms</p>
      </div>

      {/* Stats Card */}
      <div className="rounded-xl p-4 border" style={{ background: 'linear-gradient(135deg, rgba(255,96,0,0.15), rgba(255,140,0,0.05))', borderColor: 'rgba(255,96,0,0.2)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'var(--accent)' }}>
            <Cpu className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-hint)' }}>Notifications Today</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold" style={{ fontFamily: 'Poppins, sans-serif', color: 'var(--text-primary)' }}>42</span>
              <span className="text-[11px]" style={{ color: 'var(--success)' }}>↓ 15% filtered</span>
            </div>
          </div>
        </div>
        <div className="flex gap-3 mt-3">
          {[{ label: 'Urgent', value: '3', color: 'var(--urgent)' }, { label: 'Normal', value: '12', color: 'var(--normal)' }, { label: 'Later', value: '18', color: 'var(--later)' }, { label: 'Spam', value: '9', color: 'var(--spam)' }].map(s => (
            <div key={s.label} className="flex-1 rounded-lg p-2 text-center border" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
              <div className="text-[14px] font-bold" style={{ color: s.color }}>{s.value}</div>
              <div className="text-[9px] font-medium uppercase tracking-wider" style={{ color: 'var(--text-hint)' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Account List */}
      <div className="flex flex-col gap-2">
        {accounts.map(acc => {
          const Icon = acc.icon;
          return (
            <div key={acc.id} className="flex items-center justify-between p-3 rounded-xl border transition-all" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${acc.color}15` }}>
                  <Icon className="w-4 h-4" style={{ color: acc.color }} />
                </div>
                <div>
                  <span className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>{acc.name}</span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ background: acc.connected ? 'var(--success)' : 'var(--spam)' }} />
                    <span className="text-[10px]" style={{ color: acc.connected ? 'var(--success)' : 'var(--text-hint)' }}>{acc.status}</span>
                  </div>
                </div>
              </div>
              <button onClick={() => toggle(acc.id, !acc.connected)}
                className="w-10 h-6 rounded-full flex items-center p-1 transition-colors"
                style={{ background: acc.connected ? 'var(--accent)' : 'var(--bg-hover)' }}>
                <div className="w-4 h-4 bg-white rounded-full shadow-sm transition-transform" style={{ transform: acc.connected ? 'translateX(16px)' : 'translateX(0)' }} />
              </button>
            </div>
          );
        })}
      </div>

      <button className="mt-1 w-full py-2.5 border border-dashed rounded-xl flex items-center justify-center gap-2 text-[13px] font-medium transition-colors"
              style={{ borderColor: 'var(--text-hint)', color: 'var(--accent)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
        <Plus className="w-4 h-4" /> Add Platform
      </button>
    </div>
  );
}
