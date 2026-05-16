import React, { useState } from 'react';
import { Shield, Bell, Star, ArrowRight, CheckCircle, ChevronLeft, Zap } from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
}

export default function OnboardingView({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [botToken, setBotToken] = useState('');
  const [vipInput, setVipInput] = useState('');
  const [vips, setVips] = useState<string[]>([]);

  const addVip = () => {
    if (vipInput.trim()) {
      setVips([...vips, vipInput.trim()]);
      setVipInput('');
    }
  };

  const steps = [
    {
      icon: <Bell className="w-8 h-8 text-white" />,
      iconBg: 'linear-gradient(135deg, #EA4335, #FF6B6B)',
      title: 'Connect Gmail',
      desc: 'Allow NotiFlow to read your email notifications',
      content: (
        <button className="w-full py-3 rounded-xl text-[14px] font-bold flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
          style={{ background: 'linear-gradient(135deg, var(--accent), #FF8C00)', color: 'white', boxShadow: '0 4px 20px rgba(255,96,0,0.3)' }}
          onClick={() => setStep(1)}>
          📧 Connect Gmail Account
          <ArrowRight className="w-4 h-4" />
        </button>
      ),
    },
    {
      icon: <Shield className="w-8 h-8 text-white" />,
      iconBg: 'linear-gradient(135deg, #0088cc, #00BFFF)',
      title: 'Connect Telegram',
      desc: 'Enter your Telegram Bot token to sync messages',
      content: (
        <div className="flex flex-col gap-3">
          <input type="text" value={botToken} onChange={e => setBotToken(e.target.value)} placeholder="Bot token from @BotFather"
            className="w-full text-[13px] p-3 rounded-xl border" style={{ background: 'var(--bg-card)', color: 'var(--text-primary)', borderColor: 'var(--border)', fontFamily: '"JetBrains Mono", monospace' }} />
          <button onClick={() => setStep(2)} className="w-full py-3 rounded-xl text-[14px] font-bold flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
            style={{ background: 'linear-gradient(135deg, #0088cc, #00BFFF)', color: 'white', boxShadow: '0 4px 20px rgba(0,136,204,0.3)' }}>
            ✈️ Connect Telegram
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ),
    },
    {
      icon: <Star className="w-8 h-8 text-white" />,
      iconBg: 'linear-gradient(135deg, var(--later), #FFD700)',
      title: 'Add VIP Senders',
      desc: 'These senders will always get URGENT priority',
      content: (
        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            <input type="text" value={vipInput} onChange={e => setVipInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && addVip()} placeholder="Name or email..."
              className="flex-1 text-[13px] p-2.5 rounded-xl border" style={{ background: 'var(--bg-card)', color: 'var(--text-primary)', borderColor: 'var(--border)' }} />
            <button onClick={addVip} className="px-4 rounded-xl text-[13px] font-bold" style={{ background: 'var(--accent)', color: 'white' }}>Add</button>
          </div>
          {vips.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {vips.map(v => (
                <span key={v} className="px-3 py-1.5 rounded-full text-[12px] font-medium border" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)', color: 'var(--text-primary)' }}>
                  ⭐ {v}
                </span>
              ))}
            </div>
          )}
          <button onClick={onComplete} className="w-full py-3 rounded-xl text-[14px] font-bold flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
            style={{ background: 'linear-gradient(135deg, var(--success), #27AE60)', color: 'white', boxShadow: '0 4px 20px rgba(46,204,113,0.3)' }}>
            <CheckCircle className="w-4 h-4" /> Complete Setup
          </button>
        </div>
      ),
    },
  ];

  const current = steps[step];

  return (
    <div className="flex flex-col items-center justify-center min-h-full p-6" style={{ background: 'var(--bg-primary)' }}>
      {/* Progress */}
      <div className="w-full max-w-[280px] mb-8">
        <div className="flex gap-2 mb-2">
          {steps.map((_, i) => (
            <div key={i} className="flex-1 h-1.5 rounded-full transition-all duration-500" style={{ background: i <= step ? 'var(--accent)' : 'var(--bg-hover)' }} />
          ))}
        </div>
        <div className="flex justify-between">
          <span className="text-[10px] font-bold" style={{ color: 'var(--text-hint)' }}>Step {step + 1} of 3</span>
          {step > 0 && (
            <button onClick={() => setStep(step - 1)} className="text-[10px] font-bold flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
              <ChevronLeft className="w-3 h-3" /> Back
            </button>
          )}
        </div>
      </div>

      {/* Icon */}
      <div className="w-20 h-20 rounded-2xl flex items-center justify-center mb-6 transition-all" style={{ background: current.iconBg, boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}>
        {current.icon}
      </div>

      {/* Title */}
      <h2 className="text-xl font-bold mb-2 text-center" style={{ fontFamily: 'Poppins, sans-serif', color: 'var(--text-primary)' }}>{current.title}</h2>
      <p className="text-[13px] mb-6 text-center max-w-[250px]" style={{ color: 'var(--text-hint)' }}>{current.desc}</p>

      {/* Content */}
      <div className="w-full max-w-[280px]">
        {current.content}
      </div>

      {/* Skip */}
      <button onClick={onComplete} className="mt-6 text-[12px] font-medium transition-colors" style={{ color: 'var(--text-hint)' }}
        onMouseEnter={e => e.currentTarget.style.color = 'var(--text-secondary)'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-hint)'}>
        Skip setup →
      </button>
    </div>
  );
}
