// Digest Builder Engine

export async function buildDailyDigest() {
  const { notifications = [] } = await chrome.storage.local.get('notifications');
  
  const today = new Date().toDateString();
  const todaysNotifs = notifications.filter(n => new Date(n.timestamp).toDateString() === today);
  
  if (todaysNotifs.length === 0) return;

  const urgent = todaysNotifs.filter(n => n.priority === 'URGENT');
  const normal = todaysNotifs.filter(n => n.priority === 'NORMAL');
  const later = todaysNotifs.filter(n => n.priority === 'LATER');

  // Build simple HTML output
  const html = `
    <h2>NotiFlow Daily Digest</h2>
    <p>You have ${urgent.length} urgent matters, ${normal.length} normal updates, and ${later.length} batched items.</p>
    <ul>
      ${urgent.map(n => `<li>🔴 <b>${n.sender}</b>: ${n.subject}</li>`).join('')}
    </ul>
  `;

  // Store the compiled digest
  await chrome.storage.local.set({ 
    latestDigest: { html, date: new Date().toISOString() } 
  });
}
