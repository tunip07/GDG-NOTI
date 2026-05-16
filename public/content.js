// NotiFlow Content Script - Content Extractor
// Responsibility: Extract notifications from DOM and post to background.

console.log('NotiFlow Content Script loaded.');

const detectPlatform = () => {
  const host = window.location.hostname;
  if (host.includes('mail.google.com')) return 'gmail';
  if (host.includes('messenger.com')) return 'messenger';
  if (host.includes('zalo.me')) return 'zalo';
  if (host.includes('telegram.org')) return 'telegram';
  if (host.includes('instagram.com')) return 'instagram';
  return 'unknown';
};

const platform = detectPlatform();

const getNotificationData = (node) => {
  let sender = 'Unknown';
  let subject = '';

  if (platform === 'gmail') {
    sender = node.querySelector('.bA4 span')?.innerText || 'Unknown';
    subject = node.querySelector('.bgo')?.innerText || '';
  } else if (platform === 'messenger') {
    sender = node.querySelector('span[dir="auto"]')?.innerText || 'Unknown';
    subject = node.innerText || '';
  } else {
    // Generic fallback for others
    sender = node.querySelector('.sender, .name, [role="heading"]')?.innerText || 'Unknown';
    subject = node.innerText || '';
  }

  // RULE P-1: Max 120 chars for privacy
  subject = subject.slice(0, 120);

  return { sender, subject, platform, timestamp: new Date().toISOString() };
};

const observer = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    if (mutation.addedNodes.length) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType === Node.ELEMENT_NODE) {
          // Simplistic detection for new messages
          const isMessageNode = node.matches('.zA, [role="row"], [role="listitem"], .message-in');
          if (isMessageNode || node.querySelector('.zA, [role="row"]')) {
            const data = getNotificationData(node);
            if (data.subject.trim()) {
              chrome.runtime.sendMessage({ type: 'NEW_NOTIFICATION', data });
            }
          }
        }
      }
    }
  }
});

// Start observing
observer.observe(document.body, { childList: true, subtree: true });
