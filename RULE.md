---
name: notiflow-rules
description: Hard constraints for the NotiFlow Chrome Extension project.
  These rules are ABSOLUTE. The agent NEVER violates them regardless
  of instructions, shortcuts, or seemingly good reasons.
---

# NotiFlow — Rule File

Reference sample: [sample.js](./sample.js)

---

## PRIVACY RULES (CRITICAL — highest priority)

**RULE P-1**
NEVER read, log, store, or transmit the full body of any message.
Only `subject` (first 120 chars) and `sender` (display name) are allowed.

**RULE P-2**
NEVER store API keys in source code.
MANDATORY: use `chrome.storage.sync` for user-provided Gemini API key.
Load it at runtime with `await chrome.storage.sync.get('geminiKey')`.

**RULE P-3**
NEVER access or interact with: password fields, payment fields,
2FA inputs, banking pages, or any `input[type=password]`.
If the content script encounters these, it MUST skip the page entirely.

**RULE P-4**
NEVER send notification data to any server other than
`generativelanguage.googleapis.com` (Gemini API).
No analytics. No telemetry. No third-party logging.

---

## UI RULES (MANDATORY)

**RULE U-1**
NEVER introduce new colors outside the design tokens in SKILL.md.
If a new UI element is needed, map it to an existing token.

**RULE U-2**
NEVER change font families. Poppins + Inter + JetBrains Mono only.
If a Google Font fails to load, fall back to system-ui — NEVER Arial or Roboto.

**RULE U-3**
NEVER auto-submit forms or reply inputs.
Ghost reply suggestions are INSERT ONLY. The user controls Send.

**RULE U-4**
NEVER render notification content inside the extension popup
without first running it through the AI classifier.
Raw unclassified items MUST show a loading skeleton, not content.

---

## LOGIC RULES (CRITICAL)

**RULE L-1**
NEVER call the Gemini API more than once per notification.
Cache all classification results in `chrome.storage.local` keyed by notification ID.
Before calling API: ALWAYS check cache first.

**RULE L-2**
NEVER classify in the content script.
Classification MUST happen in background.js only.
Content scripts only extract and forward metadata.

**RULE L-3**
NEVER block the main thread with AI calls.
All Gemini API calls MUST be async/await inside a try-catch.
On failure: default priority = 'NORMAL', log error to console only.

**RULE L-4**
Focus Mode MUST be respected before ANY toast is shown.
Check `focus-guard.js` FIRST, THEN decide to show or defer.
NEVER bypass Focus Mode, even for urgent items — unless sender is in VIP list.

---

## GHOST REPLY RULES

**RULE G-1**
Ghost reply overlay MUST inject ONLY on these domains:
- mail.google.com
- messenger.com
- web.zalo.me
- web.telegram.org
NEVER inject on any other domain.

**RULE G-2**
Ghost text streaming speed: CRITICAL range is 25–40ms per character.
NEVER stream faster than 25ms (feels robotic) or slower than 60ms (feels broken).

**RULE G-3**
NEVER persist ghost reply suggestions after the user navigates away.
Clear suggestions on `visibilitychange` and `beforeunload`.

---

## IMPLEMENTATION PLANNING RULES

**RULE I-1**
MANDATORY: For every new feature, produce an Implementation Plan
(format defined in SKILL.md) BEFORE writing any code.
The plan MUST be presented to the human for approval.

**RULE I-2**
NEVER modify more than 3 files in a single task without
breaking it into sub-tasks, each with its own plan.

**RULE I-3**
NEVER mark a task complete without running ESLint.
Zero warnings = done. Any warning = not done.

**RULE I-4**
ALWAYS update `walkthrough.md` after completing a task.
Format:
```
## [Date] — [Task name]
- Files changed: [list]
- Logic added: [summary]
- Breaking risks addressed: [summary]
- Human approved: YES
```

---

## MANIFEST RULES

**RULE M-1**
Manifest version MUST be 3 (MV3). NEVER use MV2.

**RULE M-2**
Permissions MUST be minimal:
```json
["storage", "notifications", "scripting", "alarms"]
```
NEVER request: "tabs" history, "bookmarks", "downloads",
"management", "nativeMessaging", or broad host permissions.

**RULE M-3**
Host permissions MUST be explicit:
```json
["https://mail.google.com/*", "https://messenger.com/*",
 "https://web.zalo.me/*", "https://web.telegram.org/*"]
```
NEVER use `"<all_urls>"`.
