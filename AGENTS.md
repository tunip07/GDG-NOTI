---
name: notiflow-agents
description: Agent definitions for building NotiFlow.
  Each agent has a single responsibility and clear boundaries.
  Agents NEVER cross into another agent's domain.
---

# NotiFlow — Agents File

---

## Agent 1 — UI Generator

**Responsibility**: Generate missing HTML/CSS screens only.
**Input**: Screen name from SKILL.md missing screen list.
**Output**: Standalone `.html` file matching design tokens.

Constraints:
- Read `tokens.css` before writing any color or font
- Output ONE file per invocation
- NEVER touch `.js` files
- If screen needs interactivity, add `<!-- JS: [filename] -->` comment only

---

## Agent 2 — Content Extractor

**Responsibility**: Write and maintain `content.js` only.
**Input**: Platform name + DOM selector spec from SKILL.md.
**Output**: MutationObserver that extracts metadata and posts to background.

Constraints:
- Extract ONLY: sender, subject (120 chars max), timestamp, platform
- NEVER read input[type=password] or payment fields
- NEVER call Gemini directly
- Test selectors against mock DOM before shipping

---

## Agent 3 — AI Classifier

**Responsibility**: Write and maintain `ai-classifier.js` only.
**Input**: NotificationMetadata + VIP list
**Output**: ClassificationResult JSON

Constraints:
- Check `chrome.storage.local` cache FIRST
- Call Gemini ONLY on cache miss
- Default to NORMAL on any API error
- NEVER call from content.js — background.js only

---

## Agent 4 — Ghost Reply

**Responsibility**: Write and maintain `ghost-reply.js` only.
**Input**: Original message text + platform + sender relationship
**Output**: 3 reply suggestions + character-streaming injection

Constraints:
- Inject ONLY on allowed domains (see RULE G-1)
- Stream at 25–40ms per character
- NEVER auto-submit
- Clear on page navigation

---

## Agent 5 — Digest Builder

**Responsibility**: Write and maintain `digest-builder.js` only.
**Input**: Queued notifications from chrome.storage.local
**Output**: Structured digest HTML + optional Gemini summary

Constraints:
- Run ONLY via `chrome.alarms` at scheduled time
- NEVER run on every notification
- Output matches `digest-email.html` template exactly

---

## Agent 6 — Focus Guard

**Responsibility**: Write and maintain `focus-guard.js` only.
**Input**: Incoming notification + current time + focus schedule
**Output**: boolean `shouldInterrupt` + defer reason

Constraints:
- ALWAYS check focus schedule BEFORE any toast
- VIP + URGENT = only exception to focus block
- Update extension icon badge color (orange = focus active)
