import React, { useState } from 'react';
import { Shield, Clock, Calendar, Bell, BellOff, Zap } from 'lucide-react';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function FocusModeView() {
  const [enabled, setEnabled] = useState(false);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [selectedDays, setSelectedDays] = useState(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const [allowVipUrgent, setAllowVipUrgent] = useState(true);

  const toggleDay = (day: string) => {
    setSelectedDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);
  };

  return (
    <div className="p-4 flex flex-col h-full gap-4">
      <div className="mb-1">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: enabled ? 'var(--accent)' : 'var(--bg-hover)' }}>
            <Shield className="w-3.5 h-3.5 text-white" />
          </div>
          <h2 className="text-base font-bold" style={{ fontFamily: 'Poppins, sans-serif', color: 'var(--text-primary)' }}>Focus Mode</h2>
        </div>
        <p className="text-[12px]" style={{ color: 'var(--text-hint)' }}>Block distractions during work hours</p>
      </div>

      {/* Big Toggle */}
      <div className="rounded-xl p-5 border text-center" style={{ 
        background: enabled ? 'linear-gradient(135deg, rgba(255,96,0,0.12), rgba(255,140,0,0.05))' : 'var(--bg-card)',
        borderColor: enabled ? 'rgba(255,96,0,0.3)' : 'var(--border)',
      }}>
        <button onClick={() => setEnabled(!enabled)} className="w-20 h-20 rounded-full mx-auto flex items-center justify-center transition-all duration-300 hover:scale-105"
          style={{ background: enabled ? 'var(--accent)' : 'var(--bg-hover)', boxShadow: enabled ? '0 0 40px rgba(255,96,0,0.3)' : 'none' }}>
          {enabled ? <BellOff className="w-8 h-8 text-white" /> : <Bell className="w-8 h-8" style={{ color: 'var(--text-hint)' }} />}
        </button>
        <p className="mt-3 text-[14px] font-bold" style={{ fontFamily: 'Poppins, sans-serif', color: 'var(--text-primary)' }}>
          {enabled ? '🔥 Focus Active' : 'Focus Off'}
        </p>
        <p className="text-[11px] mt-1" style={{ color: 'var(--text-hint)' }}>
          {enabled ? 'Only VIP + Urgent notifications allowed' : 'All notifications coming through'}
        </p>
      </div>

      {/* Schedule */}
      <div className="rounded-xl p-4 border" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <span className="text-[12px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Schedule</span>
        </div>
        <div className="flex gap-3 mb-4">
          <div className="flex-1">
            <label className="text-[10px] font-bold uppercase tracking-wider block mb-1" style={{ color: 'var(--text-hint)' }}>Start</label>
            <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)}
              className="w-full text-[13px] p-2.5 rounded-xl border" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)', borderColor: 'var(--border)' }} />
          </div>
          <div className="flex-1">
            <label className="text-[10px] font-bold uppercase tracking-wider block mb-1" style={{ color: 'var(--text-hint)' }}>End</label>
            <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)}
              className="w-full text-[13px] p-2.5 rounded-xl border" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)', borderColor: 'var(--border)' }} />
          </div>
        </div>

        <div className="flex items-center gap-2 mb-2">
          <Calendar className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-hint)' }}>Active Days</span>
        </div>
        <div className="flex gap-1.5">
          {DAYS.map(d => (
            <button key={d} onClick={() => toggleDay(d)} className="flex-1 py-2 rounded-lg text-[11px] font-bold transition-all"
              style={{ background: selectedDays.includes(d) ? 'var(--accent)' : 'var(--bg-primary)', color: selectedDays.includes(d) ? 'white' : 'var(--text-hint)', border: `1px solid ${selectedDays.includes(d) ? 'var(--accent)' : 'var(--border)'}` }}>
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* VIP Exception */}
      <div className="rounded-xl p-4 border flex items-center justify-between" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <div className="pr-4">
          <span className="text-[13px] font-semibold block" style={{ color: 'var(--text-primary)' }}>Allow VIP + Urgent</span>
          <span className="text-[11px]" style={{ color: 'var(--text-hint)' }}>Even during focus, VIP urgent gets through</span>
        </div>
        <button onClick={() => setAllowVipUrgent(!allowVipUrgent)}
          className="w-10 h-6 rounded-full flex items-center p-1 transition-colors shrink-0"
          style={{ background: allowVipUrgent ? 'var(--accent)' : 'var(--bg-hover)' }}>
          <div className="w-4 h-4 bg-white rounded-full shadow-sm transition-transform" style={{ transform: allowVipUrgent ? 'translateX(16px)' : 'translateX(0)' }} />
        </button>
      </div>
    </div>
  );
}
