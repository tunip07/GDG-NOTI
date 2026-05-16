// NotiFlow AI Classifier Engine

export async function classifyNotification(notification) {
  const { sender, subject, platform } = notification;

  // 1. Check Cache first
  const cacheKey = `cache_${sender}_${subject.substring(0, 20)}`;
  const cached = await chrome.storage.local.get(cacheKey);
  if (cached[cacheKey]) {
    return cached[cacheKey];
  }

  // 2. Fallback logic if API key isn't set
  const settings = await chrome.storage.sync.get(['geminiApiKey', 'vipList']);
  const vips = settings.vipList || [];
  
  const isVip = vips.some(v => sender.toLowerCase().includes(v.toLowerCase()));
  const isUrgentWord = ['urgent', 'gấp', 'khẩn', 'deadline', 'meeting'].some(w => subject.toLowerCase().includes(w));

  let result = {
    priority: 'NORMAL',
    reason: 'Standard message',
    suggested_action: 'Check later',
    ai_reply_hint: 'Got it, thanks!'
  };

  if (isVip || isUrgentWord) {
    result.priority = 'URGENT';
    result.reason = isVip ? 'VIP Sender' : 'Urgent content detected';
    result.suggested_action = 'Reply now';
  } else if (['promo', 'sale', 'quảng cáo'].some(w => subject.toLowerCase().includes(w))) {
    result.priority = 'SPAM';
    result.reason = 'Promotional content';
    result.suggested_action = 'Hidden';
  }

  // If Gemini is configured, use it (pseudo-code logic for demo)
  if (settings.geminiApiKey) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${settings.geminiApiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `Classify this notification: sender=${sender}, subject=${subject}. Output JSON format { priority: "URGENT|NORMAL|LATER|SPAM", reason: "...", ai_reply_hint: "..." }` }] }]
        })
      });
      const data = await response.json();
      const text = data.candidates[0].content.parts[0].text;
      result = JSON.parse(text.replace(/```json/g, '').replace(/```/g, ''));
    } catch (e) {
      console.warn("Gemini API failed, using fallback rules", e);
    }
  }

  // 3. Cache the result
  await chrome.storage.local.set({ [cacheKey]: result });
  
  return result;
}
