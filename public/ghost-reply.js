// Ghost Reply Engine (Content Script)

console.log('NotiFlow Ghost Reply Engine loaded.');

document.addEventListener('focusin', async (e) => {
  const target = e.target;
  const isInput = target.matches('textarea, input[type="text"], [contenteditable="true"]');
  if (!isInput) return;

  // Extremely basic detection of the context
  let hint = 'Would you like AI assistance replying to this message?';
  const { lastHint } = await chrome.storage.local.get('lastHint');
  if (lastHint) hint = lastHint;

  showGhostOverlay(target, hint);
});

function showGhostOverlay(inputElement, hintText) {
  // Remove existing
  const existing = document.getElementById('notiflow-ghost-overlay');
  if (existing) existing.remove();

  const rect = inputElement.getBoundingClientRect();
  const overlay = document.createElement('div');
  overlay.id = 'notiflow-ghost-overlay';
  overlay.style.cssText = `
    position: absolute;
    top: ${rect.top - 40 + window.scrollY}px;
    left: ${rect.left + window.scrollX}px;
    background: #1e1d35;
    color: #ff6000;
    border: 1px solid rgba(255,96,0,0.3);
    border-radius: 8px;
    padding: 6px 12px;
    font-size: 12px;
    font-family: 'JetBrains Mono', monospace;
    z-index: 999999;
    pointer-events: none;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    display: flex;
    align-items: center;
    gap: 8px;
    opacity: 0.9;
  `;
  
  overlay.innerHTML = `✨ <span class="streaming-text"></span><span style="opacity:0.5; font-size:10px; margin-left:8px;">[Tab] to use</span>`;
  document.body.appendChild(overlay);

  // Typewriter effect
  const span = overlay.querySelector('.streaming-text');
  let i = 0;
  const stream = setInterval(() => {
    span.textContent += hintText[i];
    i++;
    if (i >= hintText.length) clearInterval(stream);
  }, 25);

  const cleanup = () => {
    overlay.remove();
    inputElement.removeEventListener('blur', cleanup);
    inputElement.removeEventListener('keydown', handleKey);
  };

  const handleKey = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      if (inputElement.isContentEditable) {
        inputElement.textContent = hintText;
      } else {
        inputElement.value = hintText;
      }
      cleanup();
    }
  };

  inputElement.addEventListener('blur', cleanup);
  inputElement.addEventListener('keydown', handleKey);
}
