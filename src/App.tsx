import React, { useState, useCallback } from 'react';
import AppLayout from './AppLayout';
import AccountsView from './AccountsView';
import NotificationsView from './NotificationsView';
import PlatformChatView from './PlatformChatView';
import SettingsView from './SettingsView';
import FocusModeView from './FocusModeView';
import DigestView from './DigestView';
import OnboardingView from './OnboardingView';
import NotificationToast from './NotificationToast';
import { triggerRainbowGlow } from './rainbowGlow';
import { playNotificationSound } from './notificationSound';

interface ToastNotification {
  id: string;
  platform: string;
  sender: string;
  subject: string;
  timestamp: string;
  priority: 'URGENT' | 'NORMAL' | 'LATER' | 'SPAM';
  reason: string;
  aiReplyHint?: string | null;
}

export default function App() {
  const [activeTab, setActiveTab] = useState('accounts');
  const [showOnboarding, setShowOnboarding] = useState(() => !localStorage.getItem('onboardingDone'));
  const [toast, setToast] = useState<ToastNotification | null>(null);

  const handleNotification = useCallback((notification: any) => {
    // Only show toast for URGENT and NORMAL
    if (notification.priority === 'SPAM' || notification.priority === 'LATER') return;

    const toastData: ToastNotification = {
      id: Date.now().toString(),
      platform: notification.platform,
      sender: notification.sender,
      subject: notification.subject,
      timestamp: notification.timestamp,
      priority: notification.priority,
      reason: notification.reason,
      aiReplyHint: notification.aiReplyHint,
    };

    setToast(toastData);

    // 🌈 Rainbow glow effect!
    triggerRainbowGlow(notification.priority === 'URGENT' ? 5000 : 3000);

    // 🔊 Play notification sound!
    playNotificationSound(notification.priority);
  }, []);

  if (showOnboarding) {
    return <OnboardingView onComplete={() => {
      localStorage.setItem('onboardingDone', '1');
      setShowOnboarding(false);
    }} />;
  }

  return (
    <>
      <AppLayout activeTab={activeTab} onTabChange={setActiveTab}>
        {activeTab === 'accounts' && <AccountsView />}
        {activeTab === 'notifications' && <NotificationsView onNotification={handleNotification} />}
        {activeTab === 'settings' && <SettingsView />}
        {activeTab === 'focus' && <FocusModeView />}
        {activeTab === 'digest' && <DigestView />}
        {['zalo', 'messenger', 'instagram', 'telegram', 'gmail'].includes(activeTab) && (
          <PlatformChatView platform={activeTab} />
        )}
      </AppLayout>

      {/* Toast Notification */}
      {toast && (
        <NotificationToast
          notification={toast}
          onDismiss={() => setToast(null)}
          onReply={() => {
            setActiveTab('notifications');
            setToast(null);
          }}
          onSnooze={() => setToast(null)}
        />
      )}
    </>
  );
}
