/**
 * sample.js — NotiFlow reference implementation
 * Co-located with SKILL.md as required by Antigravity Rule Tip 2.
 *
 * This file shows the agent the EXACT code patterns to follow.
 * Do not ship this file — it is a specification, not production code.
 */

// ─── 1. METADATA EXTRACTION (content.js pattern) ──────────────────────────

const extractGmailNotification = () => {
  const threads = document.querySelectorAll('div[data-thread-perm-id]')
  return Array.from(threads)
    .filter(el => el.querySelector('.zE') !== null) // unread only
    .map(el => ({
      id: el.dataset.threadPermId,
      platform: 'gmail',
      sender: el.querySelector('.yX.xY span')?.textContent?.trim() ?? 'Unknown',
      subject: (el.querySelector('.y2 span')?.textContent ?? '').slice(0, 120),
      timestamp: new Date().toISOString(),
      unread: true
    }))
}

// ─── 2. BACKGROUND MESSAGE HANDLER (background.js pattern) ────────────────

chrome.runtime.onMessage.addListener(async (msg, _sender, sendResponse) => {
  if (msg.type !== 'NEW_NOTIFICATION') return

  const cached = await chrome.storage.local.get(msg.payload.id)
  if (cached[msg.payload.id]) {
    sendResponse({ classified: cached[msg.payload.id] })
    return
  }

  try {
    const result = await classifyNotification(msg.payload)
    await chrome.storage.local.set({ [msg.payload.id]: result })
    sendResponse({ classified: result })

    if (result.priority === 'URGENT') {
      showToast(msg.payload, result)
    }
  } catch (err) {
    console.error('[NotiFlow] Classifier error:', err)
    sendResponse({ classified: { priority: 'NORMAL', reason: 'fallback' } })
  }
  return true // keep channel open for async
})

// ─── 3. AI CLASSIFIER (ai-classifier.js pattern) ──────────────────────────

const CLASSIFIER_PROMPT = `
You are NotiFlow's notification classifier.
Classify this notification: URGENT / NORMAL / LATER / SPAM

URGENT: sender in vip_list OR subject has deadline/urgent/họp/nộp/meeting/gấp/khẩn
NORMAL: direct message, needs reply, not time-sensitive
LATER: group chat, informational, no action needed  
SPAM: promotional, bot, unsubscribe, advertisement

Respond ONLY in JSON — no markdown, no explanation:
{"priority":"...","reason":"...","suggestedAction":"...","aiReplyHint":"..."}
`

async function classifyNotification(metadata) {
  const { geminiKey, vipList = [] } = await chrome.storage.sync.get(['geminiKey', 'vipList'])
  
  const prompt = CLASSIFIER_PROMPT
    .replace('{{NOTIFICATION_JSON}}', JSON.stringify(metadata))
    .replace('{{VIP_LIST}}', JSON.stringify(vipList))

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.1, maxOutputTokens: 200 }
      })
    }
  )
  const data = await res.json()
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}'
  return JSON.parse(text.replace(/```json|```/g, '').trim())
}

// ─── 4. GHOST REPLY STREAMING (ghost-reply.js pattern) ────────────────────

async function streamGhostText(text, targetEl) {
  targetEl.focus()
  for (const char of text) {
    targetEl.value += char
    targetEl.dispatchEvent(new Event('input', { bubbles: true }))
    await new Promise(r => setTimeout(r, 30)) // 30ms per char — Copilot feel
  }
  // NEVER dispatch submit or click send button
}

function injectGhostOverlay(suggestions, anchorEl) {
  const existing = document.getElementById('notiflow-ghost')
  if (existing) existing.remove()

  const overlay = document.createElement('div')
  overlay.id = 'notiflow-ghost'
  overlay.style.cssText = `
    position: absolute;
    background: #1E1D35;
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 8px;
    padding: 8px;
    width: 100%;
    z-index: 999999;
    font-family: 'JetBrains Mono', monospace;
    font-size: 13px;
  `

  suggestions.forEach((text, i) => {
    const chip = document.createElement('div')
    chip.textContent = text
    chip.style.cssText = `
      padding: 6px 10px;
      border-radius: 6px;
      cursor: pointer;
      color: ${i === 0 ? '#FFFFFF' : i === 1 ? '#A0A0B8' : '#666680'};
      margin-bottom: 4px;
    `
    chip.addEventListener('click', () => {
      streamGhostText(text, anchorEl)
      overlay.remove()
    })
    overlay.appendChild(chip)
  })

  document.addEventListener('keydown', e => {
    if (e.key === 'Tab') { e.preventDefault(); streamGhostText(suggestions[0], anchorEl); overlay.remove() }
    if (e.key === 'Escape') overlay.remove()
  }, { once: true })

  anchorEl.parentElement.style.position = 'relative'
  anchorEl.parentElement.appendChild(overlay)
}

// ─── 5. FOCUS GUARD (focus-guard.js pattern) ──────────────────────────────

async function shouldInterrupt(notification) {
  const { focusSchedule, vipList = [] } = await chrome.storage.sync.get(['focusSchedule', 'vipList'])
  if (!focusSchedule?.enabled) return true

  const now = new Date()
  const [startH, startM] = focusSchedule.start.split(':').map(Number)
  const [endH, endM]   = focusSchedule.end.split(':').map(Number)
  const start = new Date(); start.setHours(startH, startM, 0)
  const end   = new Date(); end.setHours(endH, endM, 0)
  const inFocus = now >= start && now <= end

  if (!inFocus) return true

  // Only exception: VIP sender + URGENT priority
  const isVip = vipList.some(v => notification.sender.toLowerCase().includes(v.toLowerCase()))
  return isVip && notification.priority === 'URGENT'
}
