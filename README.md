# NotiFlow — Smart Notification Filter

NotiFlow is an AI-powered Chrome Extension that acts as a smart filter for your notifications across Gmail, Telegram, Messenger, Zalo, and Instagram. It uses the Gemini API to classify incoming messages into URGENT, NORMAL, LATER, or SPAM, saving you from distractions while ensuring you never miss what's important.

## Features

- **🧠 AI Classification:** Automatically sorts notifications by priority.
- **🛡️ Focus Guard:** Blocks non-urgent notifications during your work hours.
- **✨ Ghost Reply:** Injects smart AI reply suggestions directly into chat inputs using a VS Code Copilot-style streaming overlay.
- **🌈 Smart Alerts:** Urgent notifications trigger an Antigravity-style rainbow screen glow and ascending audio chime.
- **☕ Morning Digest:** Compiles low-priority and informational messages into a daily digest.

## 🚀 MVP Deployment (How to run locally)

Since this MVP is built as a Chrome Extension, follow these steps to deploy and test it:

### Step 1: Build the Extension

The React application acts as the extension's popup UI, while the background and content scripts handle the logic.

```bash
# Install dependencies
npm install

# Build the extension to the /dist folder
npm run build
```

### Step 2: Load into Chrome

1. Open Google Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode** (toggle switch in the top right corner).
3. Click the **Load unpacked** button.
4. Select the `dist` folder located inside this project directory.

The NotiFlow extension is now installed! You should see its icon in your extensions toolbar.

### Step 3: Test the UI / Web Demo

If you just want to run the UI as a web app simulator without installing the Chrome extension:

```bash
npm run dev
```

Then open `http://localhost:3000` in your browser. 
**Pro tip:** Use the "AI Classifier" tab (Bell icon) to simulate an incoming message. Type "Urgent meeting!" as the subject to trigger the Rainbow Glow and Audio Alert!

## ⚙️ Project Structure

- `src/` — React components for the Popup UI Simulator (Dashboard, Classifier, Focus Mode).
- `public/` — Chrome extension core files (Manifest V3):
  - `manifest.json` — Extension configuration.
  - `background.js` — Service worker for background classification.
  - `content.js` — DOM observer to extract messages from chat web apps.
  - `ghost-reply.js` — Injector for the AI autocomplete overlay.
  - `ai-classifier.js` — Gemini API integration layer.

## 🔒 Privacy First
NotiFlow processes metadata (sender, subject) and never stores full conversation bodies or sensitive fields. You can review the privacy settings within the extension Dashboard.
