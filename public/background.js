import { classifyNotification } from './ai-classifier.js';
import { shouldInterrupt } from './focus-guard.js';
import { buildDailyDigest } from './digest-builder.js';

console.log('NotiFlow Background Service Worker started.');

// Setup Alarms for Digest
chrome.alarms.create('buildDigest', { periodInMinutes: 24 * 60 });

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'buildDigest') {
    buildDailyDigest();
  }
});

// Handle incoming notifications from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'NEW_NOTIFICATION') {
    handleIncomingNotification(message.data);
  }
});

async function handleIncomingNotification(data) {
  // 1. Classify
  const result = await classifyNotification(data);
  
  // 2. Check Focus Mode
  const allowInterrupt = await shouldInterrupt(data, result.priority);

  // 3. Save to storage for history/digest
  const stored = await chrome.storage.local.get('notifications');
  const notifications = stored.notifications || [];
  notifications.unshift({ ...data, ...result, id: Date.now() });
  if (notifications.length > 50) notifications.pop(); // Keep last 50
  await chrome.storage.local.set({ notifications });

  // Update ghost reply hint cache based on latest classification
  if (result.ai_reply_hint) {
    await chrome.storage.local.set({ lastHint: result.ai_reply_hint });
  }

  // 4. Trigger system notification if allowed
  if (allowInterrupt && (result.priority === 'URGENT' || result.priority === 'NORMAL')) {
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icon128.png', // Requires this file to exist in output
      title: `[${result.priority}] ${data.sender}`,
      message: data.subject,
      priority: result.priority === 'URGENT' ? 2 : 1
    });
  }

  // Update extension badge
  const unreadUrgent = notifications.filter(n => n.priority === 'URGENT').length;
  chrome.action.setBadgeText({ text: unreadUrgent > 0 ? String(unreadUrgent) : '' });
  chrome.action.setBadgeBackgroundColor({ color: '#FF6000' });
}
