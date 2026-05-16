---
name: notiflow-skill
description: >
  Complete skill for building NotiFlow — a smart Chrome Extension
  that aggregates notifications from Gmail, Telegram, Zalo, Messenger,
  Instagram and filters them using AI priority classification.
  Covers UI generation (Brave dark theme), backend logic,
  AI classification, ghost reply suggestions, Focus Mode,
  Daily Digest, and all agentic workflows.
version: 1.0.0
domain: chrome-extension
layers: [UI, Logic, Data, AI]
---

# NotiFlow — Antigravity Skill

## Overview

NotiFlow is a Chrome Extension that solves one pain point:
**people waste 23 minutes refocusing after every notification.**

This skill guides the agent through building every layer —
from UI screens to AI backend — without hallucinating APIs
or drifting from the established design system.

Reference sample: [sample.js](./sample.js)

---

## Design System (MANDATORY — read before touching any UI file)

### Color tokens
```css
--bg-primary:    #12111E;   /* main background */
--bg-card:       #1E1D35;   /* card surfaces */
--bg-hover:      #2A2847;   /* hover states */
--accent:        #FF6000;   /* CTA, icons, highlights */
--accent-hover:  #E55500;
--text-primary:  #FFFFFF;
--text-secondary:#A0A0B8;
--text-hint:     #666680;
--urgent:        #E74C3C;
--normal:        #378ADD;
--later:         #EF9F27;
--spam:          #4A4A6A;
--success:       #2ECC71;
--border:        rgba(255,255,255,0.08);
```

### Typography
```
Headings : Poppins 700 — sizes 32/24/18/16px
Body      : Inter 400   — size 14px, line-height 1.6
Mono      : JetBrains Mono — code and ghost text suggestions
```

### Component rules
- Border radius: 12px cards, 8px buttons, 6px badges
- No gradients. No drop shadows. Flat, bold surfaces.
- Priority left-border on notification cards: 3px solid `--urgent/normal/later/spam`
- Buttons: filled orange for primary, transparent + border for ghost

---

## Screen Inventory

### Screens already generated (DO NOT regenerate)
Mark these as DONE in your implementation plan before starting.

- [ ] `popup.html`         — Extension popup shell with tab bar
- [ ] `notifications-tab`  — Notification card list (hardcoded)
- [ ] `digest-tab`         — Daily digest summary view
- [ ] `focus-tab`          — Focus mode toggle + time picker

### Screens MISSING — agent MUST generate these

CRITICAL: Generate each missing screen to match the existing
design tokens above. NEVER introduce new colors or fonts.

#### 1. `onboarding.html` — First-run setup wizard
3-step flow:
- Step 1: Connect Gmail (OAuth button, orange CTA)
- Step 2: Connect Telegram (Bot token input)
- Step 3: Add VIP senders (tag input for names/emails)
Progress bar at top. Skip button bottom-right.
Each step has an icon (shield, bell, star) and 2-line description.

#### 2. `settings.html` — Full settings page
Sections (left sidebar nav + right content):
- General: language toggle (VI/EN), theme (dark only for now)
- Platforms: toggle cards for Gmail / Telegram / Zalo /
  Messenger / Instagram — each shows connection status
  (green dot = connected, gray = disconnected)
- VIP List: searchable list of senders, add/remove tags
- Focus Mode: time range picker, days of week checkboxes,
  "Allow urgent VIP even in Focus" toggle
- Digest: delivery time picker (default 8:00 AM),
  digest language preference
- Privacy: read-only checklist showing what IS and IS NOT stored

#### 3. `ghost-reply-overlay.html` — In-page ghost suggestion
Floating overlay that appears ON TOP of messenger.com,
web.zalo.me, mail.google.com when user clicks a reply box.
Layout:
- Top: "NotiFlow suggests:" label (small, muted)
- 3 stacked suggestion chips (ghost text style):
  Chip A: Formal reply (white text, dark bg, full width)
  Chip B: Friendly reply (slightly muted)
  Chip C: Ultra brief (most muted, italic)
- Tab key accepts top suggestion character-by-character
  (exactly like VS Code Copilot ghost text behavior)
- ESC dismisses. Click on chip inserts full text.
- Positioned 8px above the reply input box, left-aligned.

#### 4. `digest-email.html` — Morning digest rendered view
Standalone page (opened from digest notification):
Full-width dark layout showing the day's summary.
Sections: Needs Action / Good to Know / Batched / Schedule
Each item is a clickable row that deep-links to the source.

#### 5. `notification-toast.html` — System-level toast popup
Small floating card (320px wide, bottom-right corner):
- Platform icon + sender name + time
- Message preview (2 lines max)
- Priority badge (URGENT / NORMAL)
- Action row: [Reply with AI ✦] [Dismiss] [Snooze 1h]
- Auto-dismisses after 8s for NORMAL, stays for URGENT

---

## Backend Logic — Implementation Plan

MANDATORY: complete this plan and get human approval
BEFORE writing a single line of logic code.

### Layer 1 — Content Script (`content.js`)

Purpose: observe DOM changes on supported platforms and
extract notification metadata WITHOUT reading message content.

Platforms and selectors:
```
Gmail       : div[data-thread-perm-id] .y2 span
Telegram    : .chatlist-chat .last-message-text
Zalo        : (web.zalo.me) .conv-peer-name + .mess-text
Messenger   : (messenger.com) [data-testid="mwthreadlist-item"]
Instagram   : Not supported in MVP — mock data only
```

Extracted metadata object (NEVER extract full body):
```js
{
  id: string,           // unique hash of sender+timestamp
  platform: string,     // 'gmail' | 'telegram' | 'zalo' | 'messenger'
  sender: string,       // display name only
  subject: string,      // email subject OR first 80 chars of message
  timestamp: ISO string,
  unread: boolean
}
```

CRITICAL: NEVER log or store `subject` longer than 120 characters.
NEVER access password fields, payment fields, or hidden inputs.

### Layer 2 — Background Service Worker (`background.js`)

Responsibilities:
- Receive metadata from content.js via `chrome.runtime.sendMessage`
- Call AI classifier (Gemini API) with metadata only
- Cache classification result in `chrome.storage.local`
- Trigger toast notification for URGENT items
- Batch LATER/SPAM into digest queue

Message schema:
```js
// content.js → background.js
{ type: 'NEW_NOTIFICATION', payload: NotificationMetadata }

// background.js → popup.js
{ type: 'CLASSIFIED', payload: { ...metadata, priority, reason, aiReplyHint } }
```

### Layer 3 — AI Classifier (`ai-classifier.js`)

Model: Gemini 2.0 Flash (via Google AI Studio API key)
Input: NotificationMetadata object
Output: ClassificationResult

```ts
type Priority = 'URGENT' | 'NORMAL' | 'LATER' | 'SPAM'

interface ClassificationResult {
  priority: Priority
  reason: string          // one sentence, shown to user
  suggestedAction: string // 'Reply now' | 'Check later' | 'In digest' | 'Hidden'
  aiReplyHint: string | null  // seed for ghost reply, null if not urgent
}
```

Prompt template — paste into `ai-classifier.js` as a constant:
```js
const CLASSIFIER_PROMPT = `
You are NotiFlow's notification classifier. 
Classify this notification into: URGENT / NORMAL / LATER / SPAM

Rules:
- URGENT: sender in vip_list OR subject has deadline/urgent/họp/nộp/meeting/gấp
- NORMAL: direct message, needs reply, not time-sensitive
- LATER: group chat, informational, no action needed
- SPAM: promotional, bot, advertisement, unsubscribe link

Respond ONLY in JSON:
{"priority":"...","reason":"...","suggestedAction":"...","aiReplyHint":"..."}

Notification: {{NOTIFICATION_JSON}}
VIP list: {{VIP_LIST}}
`
```

### Layer 4 — Ghost Reply Engine (`ghost-reply.js`)

Behavior: exactly mirrors VS Code Copilot ghost text UX.

Implementation steps:
1. Inject `ghost-reply-overlay.html` into supported pages
2. Detect when user focuses a reply textarea
3. Call Gemini with original message + user context
4. Receive 3 reply options (Formal / Friendly / Brief)
5. Display as ghost chips above the textarea
6. On Tab keypress: stream characters into textarea at 30ms/char
7. On ESC: hide overlay, restore textarea focus
8. On click: insert full text instantly

Ghost text streaming function:
```js
async function streamGhostText(text, targetEl) {
  for (const char of text) {
    targetEl.value += char
    targetEl.dispatchEvent(new Event('input', { bubbles: true }))
    await new Promise(r => setTimeout(r, 30))
  }
}
```

NEVER submit the form automatically. User ALWAYS controls send.

### Layer 5 — Digest Builder (`digest-builder.js`)

Runs daily at user-configured time (default 08:00 local).
Reads all LATER + NORMAL items from `chrome.storage.local`.
Calls Gemini to summarize into structured digest.
Opens `digest-email.html` as a new tab OR sends system notification.

Digest prompt:
```js
const DIGEST_PROMPT = `
Summarize these notifications into a morning briefing.
Group by: NEEDS ACTION / GOOD TO KNOW / BATCHED.
Extract any meetings or deadlines into a SCHEDULE section.
If sender name is Vietnamese, reply in Vietnamese.
Max 2 lines per item. Tone: calm, professional.

Input: {{NOTIFICATIONS_JSON}}
`
```

### Layer 6 — Focus Mode Guard (`focus-guard.js`)

Reads focus schedule from `chrome.storage.sync`.
On each incoming notification during focus hours:
- If priority === URGENT AND sender in vip_list → allow toast
- Everything else → defer to post-focus digest queue
- Show subtle indicator in extension icon (orange dot = focus on)

---

## Rules for This Project

See [RULE.md](./RULE.md) for full list.
Critical rules summary:

- NEVER store raw message body anywhere
- NEVER send more than 120-char snippets to Gemini API
- NEVER auto-send replies — ghost text only
- NEVER break existing UI color tokens when generating new screens
- ALWAYS get human approval on Implementation Plan before coding logic
- ALWAYS run `eslint` before marking any task complete

---

## Implementation Planning Checklist

Before coding any feature, the agent MUST produce this plan:

```md
## Implementation Plan: [Feature Name]

### Logic flow
1. [step]
2. [step]

### Files affected
- [ ] content.js — [what changes]
- [ ] background.js — [what changes]
- [ ] popup.html — [what changes]

### New files created
- [ ] [filename] — [purpose]

### Dependencies / APIs used
- [list APIs and selectors]

### Breaking risks
- [what could break and why]

### Human validation needed
- [ ] Approve before coding
```

---

## File Structure

```
notiflow/
├── manifest.json
├── popup.html              ✅ done
├── onboarding.html         ⬜ generate
├── settings.html           ⬜ generate
├── digest-email.html       ⬜ generate
├── notification-toast.html ⬜ generate
├── ghost-reply-overlay.html ⬜ generate
├── src/
│   ├── content.js          ⬜ build
│   ├── background.js       ⬜ build
│   ├── popup.js            ⬜ build
│   ├── ai-classifier.js    ⬜ build
│   ├── ghost-reply.js      ⬜ build
│   ├── digest-builder.js   ⬜ build
│   └── focus-guard.js      ⬜ build
├── styles/
│   └── tokens.css          ⬜ extract from existing UI
├── assets/
│   └── icons/
├── SKILL.md                ✅ this file
├── RULE.md                 ⬜ create
└── AGENTS.md               ⬜ create
```

---

## What Done Looks Like

A task is COMPLETE only when:
- [ ] Code runs without console errors
- [ ] ESLint passes with zero warnings
- [ ] UI matches design tokens (spot-check 3 colors)
- [ ] No raw message body stored or logged
- [ ] Human has reviewed and approved output
- [ ] walkthrough.md updated with what changed and why
