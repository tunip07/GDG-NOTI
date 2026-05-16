// Focus Mode Guard Engine

export async function shouldInterrupt(notification, priority) {
  const settings = await chrome.storage.sync.get(['focusModeEnabled', 'focusStartTime', 'focusEndTime', 'focusDays']);
  
  if (!settings.focusModeEnabled) return true;

  const now = new Date();
  const day = now.toLocaleString('en-US', { weekday: 'short' });
  const time = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });

  const activeDays = settings.focusDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  if (!activeDays.includes(day)) return true;

  const start = settings.focusStartTime || '09:00';
  const end = settings.focusEndTime || '17:00';

  if (time >= start && time <= end) {
    // Focus mode is active
    if (priority === 'URGENT') {
      return true; // Urgent bypasses focus
    }
    return false; // Block others
  }

  return true;
}
