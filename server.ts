import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Server-side Gemini triage classification (category, urgency, plain-language summary)
  // Note: Safety and routing decisions are NEVER made by AI.
  app.post('/api/analyze', async (req, res) => {
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const source = typeof req.body?.source === 'string' ? req.body.source : 'form';

    if (!rawText) {
      res.status(400).json({ error: 'Concern text is required.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Student input (from ${source}):\n${rawText}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You classify university student support requests for a triage prototype. ' +
            'Return JSON with: ' +
            '1) category: one of "academic", "wellbeing", "financial", "accommodation", "other". ' +
            '2) urgency: one of "mild", "moderate", "high" based on functional impact on sleep, daily life, classes, or immediate distress. ' +
            '3) summary: a clear, respectful, plain-language 2-sentence summary written so the student can review and approve it before sharing with university staff. ' +
            'Do not diagnose medical conditions, do not mention internal department jargon, and do not declare a student safe.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              category: {
                type: Type.STRING,
                enum: ['academic', 'wellbeing', 'financial', 'accommodation', 'other'],
              },
              urgency: {
                type: Type.STRING,
                enum: ['mild', 'moderate', 'high'],
              },
              summary: {
                type: Type.STRING,
                description: 'A calm, plain-language 2-sentence summary of the student concern.',
              },
            },
            required: ['category', 'urgency', 'summary'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const validCategories = ['academic', 'wellbeing', 'financial', 'accommodation', 'other'];
      const validUrgencies = ['mild', 'moderate', 'high'];

      if (
        !validCategories.includes(parsed.category) ||
        !validUrgencies.includes(parsed.urgency) ||
        typeof parsed.summary !== 'string' ||
        !parsed.summary.trim()
      ) {
        res.status(502).json({ error: 'Invalid classification format returned.' });
        return;
      }

      res.json({
        category: parsed.category,
        urgency: parsed.urgency,
        summary: parsed.summary.trim(),
        engine: 'gemini',
      });
    } catch (err) {
      console.error('Gemini /api/analyze error:', err);
      res.status(502).json({ error: 'Unable to reach Gemini classification service.' });
    }
  });

  // Server-side Gemini conversational listener for the AI Assistant screen
  app.post('/api/chat', async (req, res) => {
    const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const studentName = typeof req.body?.studentName === 'string' ? req.body.studentName : 'there';

    if (messages.length === 0) {
      res.status(400).json({ error: 'Chat messages are required.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    const transcript = messages
      .slice(-8)
      .map((m: { role?: string; text?: string }) => {
        const speaker = m.role === 'student' ? studentName : 'Assistant';
        return `${speaker}: ${String(m.text ?? '')}`;
      })
      .join('\n');

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: transcript,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            `You are a calm, friendly university student support intake assistant speaking with ${studentName}. ` +
            'Keep your reply to 2 short, plain-language sentences. ' +
            'Acknowledge what they shared with warmth, then ask one gentle clarifying question (for example, how long it has been going on or how it affects daily life) OR let them know they can tap "Submit concern" whenever they feel ready. ' +
            'Never diagnose, never promise a specific department, never tell them they are safe, and never mention internal campus office names.',
        },
      });

      const reply = (response.text ?? '').trim();
      if (!reply) {
        res.status(502).json({ error: 'Empty reply from Gemini.' });
        return;
      }

      res.json({ reply, engine: 'gemini' });
    } catch (err) {
      console.error('Gemini /api/chat error:', err);
      res.status(502).json({ error: 'Unable to reach Gemini assistant.' });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OneDoor server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
