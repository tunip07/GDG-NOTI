import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API endpoints
  app.post('/api/classify', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: 'GEMINI_API_KEY is not set' });
      }

      const { notification } = req.body;
      if (!notification) {
        return res.status(400).json({ error: 'Missing notification data' });
      }

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are the AI core of NotiFlow, a smart notification filter for productivity. Your job is to classify incoming notifications.

Given a notification with these fields:
- platform: gmail | telegram | zalo | messenger | instagram
- sender: string (name or username)
- subject: string (email subject or message preview)
- timestamp: ISO string
- vip_list: array of sender names marked as important by user

Classify it into exactly one priority level:

URGENT — Show popup immediately:
- Sender is in vip_list
- Subject contains: deadline, urgent, asap, meeting, nộp, họp, gấp, khẩn, reminder, due, overdue
- Platform is gmail AND subject has a question or action word

NORMAL — Show in sidebar, no popup:
- Direct message from a real person (not a group)
- Requires a reply but not time-sensitive

LATER — Collect silently for digest:
- Group chats
- Informational messages, no action needed
- Social media comments/likes

SPAM — Hide completely:
- Promotional emails
- Bot messages
- Notification digests from other apps
- Contains: unsubscribe, promo, offer, sale, quảng cáo, khuyến mãi

Respond ONLY in this JSON format, no explanation:
{
  "priority": "URGENT" | "NORMAL" | "LATER" | "SPAM",
  "reason": "one short sentence why",
  "suggested_action": "Reply now" | "Check later" | "In digest" | "Hidden",
  "ai_reply_hint": "short suggested reply if urgent, else null"
}

Now classify this notification:
${JSON.stringify(notification, null, 2)}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.2,
        }
      });

      const text = response.text();
      let parsed = {};
      try {
        parsed = JSON.parse(text);
      } catch (parseErr) {
        console.error('Failed to parse Gemini output:', text);
        return res.status(500).json({ error: 'Invalid response from AI' });
      }

      res.json(parsed);
    } catch (error) {
      console.error('Classification error:', error);
      res.status(500).json({ error: 'Failed to classify notification' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
