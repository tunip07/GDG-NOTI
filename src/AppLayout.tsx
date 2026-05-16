import React from 'react';
import { Settings, Bell, MessageSquare, MessageCircle, Instagram, Send, Mail, LayoutGrid, Shield, Clock, BookOpen, Zap } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const SIDEBAR_ITEMS = [
  { id: 'accounts', icon: LayoutGrid, label: 'Dashboard' },
  { id: 'notifications', icon: Bell, label: 'Classify' },
  { id: 'zalo', icon: MessageSquare, label: 'Zalo' },
  { id: 'messenger', icon: MessageCircle, label: 'Messenger' },
  { id: 'instagram', icon: Instagram, label: 'Instagram' },
  { id: 'telegram', icon: Send, label: 'Telegram' },
  { id: 'gmail', icon: Mail, label: 'Gmail' },
  { id: 'divider', icon: null, label: '' },
  { id: 'focus', icon: Shield, label: 'Focus' },
  { id: 'digest', icon: BookOpen, label: 'Digest' },
  { id: 'settings', icon: Settings, label: 'Settings' },
];

export default function AppLayout({ children, activeTab, onTabChange }: { children: React.ReactNode, activeTab: string, onTabChange: (tab: string) => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center p-4 font-sans" style={{ background: 'var(--bg-primary)' }}>
      {/* NotiFlow Popup Container */}
      <div className="w-full max-w-[420px] rounded-2xl overflow-hidden flex flex-col border" 
           style={{ 
             background: 'var(--bg-card)', 
             borderColor: 'var(--border)',
             boxShadow: '0 25px 60px rgba(0,0,0,0.5)'
           }}>
        
        {/* Header */}
        <header className="flex items-center justify-between px-4 py-3 border-b" 
                style={{ borderColor: 'var(--border)', background: 'var(--bg-sidebar)' }}>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" 
                 style={{ background: 'linear-gradient(135deg, var(--accent), #FF8C00)' }}>
              <Zap className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold" style={{ fontFamily: 'Poppins, sans-serif', color: 'var(--text-primary)' }}>NotiFlow</h1>
              <p className="text-[10px] font-medium" style={{ color: 'var(--text-hint)' }}>Smart Notification Filter</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => onTabChange('settings')}
              className="p-2 rounded-lg transition-all duration-200 hover:scale-105"
              style={{ color: activeTab === 'settings' ? 'var(--accent)' : 'var(--text-secondary)', background: activeTab === 'settings' ? 'rgba(255,96,0,0.1)' : 'transparent' }}
            >
              <Settings className="w-4.5 h-4.5" />
            </button>
          </div>
        </header>

        {/* Main Content Area with Sidebar */}
        <div className="flex h-[540px]">
          {/* Sidebar */}
          <div className="w-[54px] border-r flex flex-col items-center py-2 shrink-0 gap-0.5"
               style={{ background: 'var(--bg-sidebar)', borderColor: 'var(--border)' }}>
            {SIDEBAR_ITEMS.map((item) => {
              if (item.id === 'divider') {
                return <div key="divider" className="w-6 my-2 border-t" style={{ borderColor: 'var(--border)' }} />;
              }
              const Icon = item.icon!;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  title={item.label}
                  className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 relative group"
                  )}
                  style={{
                    color: isActive ? 'var(--accent)' : 'var(--text-hint)',
                    background: isActive ? 'rgba(255,96,0,0.12)' : 'transparent',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'var(--bg-hover)';
                      e.currentTarget.style.color = 'var(--text-primary)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = 'var(--text-hint)';
                    }
                  }}
                >
                  <Icon className="w-[18px] h-[18px]" />
                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full"
                         style={{ background: 'var(--accent)' }} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto" style={{ background: 'var(--bg-primary)' }}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
