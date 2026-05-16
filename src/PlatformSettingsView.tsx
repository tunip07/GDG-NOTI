import React, { useState } from 'react';
import { MessageSquare, MessageCircle, Instagram, Send, Mail, CheckCircle2, ChevronRight } from 'lucide-react';
import { cn } from './AppLayout';

const PLATFORM_DETAILS = {
  zalo: { name: 'Zalo', icon: MessageSquare, color: 'text-blue-500', bg: 'bg-blue-50' },
  messenger: { name: 'Messenger', icon: MessageCircle, color: 'text-purple-500', bg: 'bg-purple-50' },
  instagram: { name: 'Instagram', icon: Instagram, color: 'text-pink-500', bg: 'bg-pink-50' },
  telegram: { name: 'Telegram', icon: Send, color: 'text-sky-500', bg: 'bg-sky-50' },
  gmail: { name: 'Gmail', icon: Mail, color: 'text-red-500', bg: 'bg-red-50' },
};

function ToggleSwitch({ checked, onChange }: { checked: boolean, onChange: (val: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={cn(
        "w-10 h-6 rounded-full flex items-center p-1 transition-colors shrink-0",
        checked ? "bg-[#004ac6]" : "bg-[#c3c6d7]"
      )}
    >
      <div className={cn(
        "w-4 h-4 bg-white rounded-full shadow-sm transition-transform",
        checked ? "transform translate-x-4" : ""
      )} />
    </button>
  );
}

export default function PlatformSettingsView({ platform }: { platform: string }) {
  const details = PLATFORM_DETAILS[platform as keyof typeof PLATFORM_DETAILS];
  
  const [settings, setSettings] = useState({
     syncEnabled: true,
     muteGroups: false,
     autoReply: false,
     digestMode: true
  });

  if (!details) return <div className="p-4 text-sm text-[#434655]">Platform not found.</div>;

  const Icon = details.icon;

  return (
    <div className="p-4 flex flex-col h-full gap-4 animate-in fade-in zoom-in-95 duration-200">
      <div className="flex items-center gap-3 border-b border-[#e1e2ed] pb-3">
        <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", details.bg)}>
          <Icon className={cn("w-5 h-5", details.color)} />
        </div>
        <div>
           <h2 className="text-base font-semibold text-[#191b23]">{details.name} Settings</h2>
           <div className="flex items-center gap-1 mt-0.5">
             <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> 
             <span className="text-[11px] font-medium text-emerald-700 uppercase tracking-wide">Connected</span>
           </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between p-3 rounded-lg bg-white border border-[#e1e2ed] shadow-sm">
           <div className="flex flex-col pr-4">
             <span className="text-[13px] font-semibold text-[#191b23]">Enable Monitoring</span>
             <span className="text-[11px] text-[#434655] leading-tight mt-0.5">Allow AI to read and classify incoming {details.name} messages</span>
           </div>
           <ToggleSwitch checked={settings.syncEnabled} onChange={v => setSettings({...settings, syncEnabled: v})} />
        </div>

        <div className="flex items-center justify-between p-3 rounded-lg bg-white border border-[#e1e2ed] shadow-sm">
           <div className="flex flex-col pr-4">
             <span className="text-[13px] font-semibold text-[#191b23]">Mute Group Chats</span>
             <span className="text-[11px] text-[#434655] leading-tight mt-0.5">Automatically categorize group conversations to "Later"</span>
           </div>
           <ToggleSwitch checked={settings.muteGroups} onChange={v => setSettings({...settings, muteGroups: v})} />
        </div>

        <div className="flex items-center justify-between p-3 rounded-lg bg-white border border-[#e1e2ed] shadow-sm cursor-pointer hover:bg-[#f9fafb] transition-colors">
           <div className="flex flex-col pr-4">
             <span className="text-[13px] font-semibold text-[#191b23]">VIP Keywords</span>
             <span className="text-[11px] text-[#434655] leading-tight mt-0.5">Triggers URGENT for specific words on {details.name}</span>
           </div>
           <ChevronRight className="w-5 h-5 text-[#737686]" />
        </div>
        
        <div className="flex items-center justify-between p-3 rounded-lg bg-white border border-[#e1e2ed] shadow-sm cursor-pointer hover:bg-[#f9fafb] transition-colors">
           <div className="flex flex-col pr-4">
             <span className="text-[13px] font-semibold text-[#ba1a1a]">Disconnect {details.name}</span>
             <span className="text-[11px] text-[#434655] leading-tight mt-0.5">Stop syncing notifications from this account</span>
           </div>
        </div>
      </div>
    </div>
  );
}
