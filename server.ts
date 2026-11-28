import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

const VALID_MODES = new Set(['summarise', 'quiz', 'explain']);
const VALID_GRADES = new Set(['A', 'B+', 'B', 'C+', 'C', 'D+', 'D', 'E']);

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server. Please set it in Settings > Secrets.');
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

function getFriendlyGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY')) {
    return { status: 503, message: raw };
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403') || raw.includes('400')) {
    return {
      status: 400,
      message: 'Unable to authenticate with Gemini. Please check your API key in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Gemini request quota reached. Please wait a moment and try again.',
    };
  }
  return {
    status: 500,
    message: 'Could not generate study materials right now. Please try again in a moment.',
  };
}

interface CourseInput {
  code: string;
  credits: number;
  grade: string;
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/study-buddy', async (req: Request, res: Response) => {
    try {
      const body = req.body as { notes?: unknown; mode?: unknown };
      const notes = typeof body?.notes === 'string' ? body.notes.trim() : '';
      const mode = typeof body?.mode === 'string' ? body.mode : 'summarise';

      if (!notes) {
        res.status(400).json({ error: 'Please paste your lecture notes or type a topic first.' });
        return;
      }
      if (notes.length > 15000) {
        res.status(400).json({ error: 'Notes are too long (maximum 15,000 characters).' });
        return;
      }
      if (!VALID_MODES.has(mode)) {
        res.status(400).json({ error: 'Invalid study mode selected.' });
        return;
      }

      const ai = getGeminiClient();

      const modeInstructions =
        mode === 'quiz'
          ? 'Prioritize writing 5 rigorous university-level multiple-choice questions (A-D) that test deep conceptual understanding, while also providing 5 crisp revision bullet takeaways.'
          : mode === 'explain'
            ? 'Prioritize a warm, crystal-clear simple explanation using relatable everyday Ghanaian campus or real-world analogies in simpleExplanation, alongside 5 easy-to-remember bullet takeaways and 5 comprehension quiz questions.'
            : 'Prioritize 5 sharp, high-yield exam revision bullet points capturing the core concepts, formulas, or definitions, plus a concise overview and 5 multiple-choice quiz questions.';

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Study mode: ${mode}\n\nStudent lecture notes / topic:\n${notes}`,
        config: {
          systemInstruction:
            'You are StudyMate UCC, a friendly, encouraging academic tutor helping undergraduate students at the University of Cape Coast (UCC), Ghana. ' +
            modeInstructions +
            ' Always produce exactly 5 summaryBullets and exactly 5 quiz questions with 4 answer options each (without letter prefixes like "A." inside option text). Keep language clear, accurate, and student-friendly.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'Short clear topic title (3 to 7 words).',
              },
              simpleExplanation: {
                type: Type.STRING,
                description: 'A friendly 2-4 sentence plain-language explanation of the topic.',
              },
              summaryBullets: {
                type: Type.ARRAY,
                description: 'Exactly 5 concise bullet point takeaways.',
                items: { type: Type.STRING },
              },
              questions: {
                type: Type.ARRAY,
                description: 'Exactly 5 multiple-choice questions.',
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: 'Exactly 4 answer choices.',
                    },
                    correctIndex: {
                      type: Type.INTEGER,
                      description: 'Zero-based index (0 to 3) of the correct option.',
                    },
                    explanation: {
                      type: Type.STRING,
                      description: 'One concise sentence explaining why the correct answer is right.',
                    },
                  },
                  required: ['question', 'options', 'correctIndex', 'explanation'],
                },
              },
            },
            required: ['title', 'simpleExplanation', 'summaryBullets', 'questions'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Gemini returned an empty response. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        title?: string;
        simpleExplanation?: string;
        summaryBullets?: string[];
        questions?: Array<{
          question: string;
          options: string[];
          correctIndex: number;
          explanation: string;
        }>;
      };

      const sanitizedQuestions = (parsed.questions ?? []).slice(0, 5).map((q) => ({
        question: String(q.question ?? ''),
        options: Array.isArray(q.options) ? q.options.slice(0, 4).map(String) : ['Option A', 'Option B', 'Option C', 'Option D'],
        correctIndex: Math.min(3, Math.max(0, Number(q.correctIndex) || 0)),
        explanation: String(q.explanation ?? ''),
      }));

      res.json({
        title: String(parsed.title || 'Study Notes Summary'),
        mode,
        simpleExplanation: String(parsed.simpleExplanation || ''),
        summaryBullets: (parsed.summaryBullets ?? []).slice(0, 5).map(String),
        questions: sanitizedQuestions,
      });
    } catch (err) {
      const friendly = getFriendlyGeminiError(err);
      res.status(friendly.status).json({ error: friendly.message });
    }
  });

  app.post('/api/gpa-tips', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        courses?: unknown;
        gpa?: unknown;
        classification?: unknown;
      };

      const rawCourses = Array.isArray(body?.courses) ? body.courses : [];
      if (rawCourses.length === 0 || rawCourses.length > 20) {
        res.status(400).json({ error: 'Please provide between 1 and 20 valid courses.' });
        return;
      }

      const courses: CourseInput[] = [];
      for (const item of rawCourses) {
        if (!item || typeof item !== 'object') continue;
        const c = item as Record<string, unknown>;
        const code = typeof c.code === 'string' && c.code.trim() ? c.code.trim().slice(0, 24) : 'COURSE';
        const credits = Number(c.credits);
        const grade = typeof c.grade === 'string' ? c.grade.trim() : '';
        if (!Number.isFinite(credits) || credits < 1 || credits > 10 || !VALID_GRADES.has(grade)) {
          res.status(400).json({ error: 'Each course must have valid credit hours (1-10) and a UCC grade (A to E).' });
          return;
        }
        courses.push({ code, credits, grade });
      }

      const gpa = Number(body?.gpa);
      const classification = typeof body?.classification === 'string' ? body.classification.slice(0, 60) : 'Second Class Upper';
      if (!Number.isFinite(gpa) || gpa < 0 || gpa > 4) {
        res.status(400).json({ error: 'Invalid GPA value provided.' });
        return;
      }

      const ai = getGeminiClient();
      const courseSummary = courses.map((c) => `${c.code} (${c.credits} credits, grade ${c.grade})`).join('; ');

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Student: Ama (UCC, Ghana)\nCurrent GPA: ${gpa.toFixed(2)} (${classification})\nCourses: ${courseSummary}`,
        config: {
          systemInstruction:
            'You are StudyMate UCC, an encouraging academic advisor at the University of Cape Coast, Ghana. ' +
            'Give practical, realistic, course-specific GPA improvement and exam prep advice referencing the student’s actual courses and credit weights. ' +
            'Keep the tone warm, concise, and actionable.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              encouragement: {
                type: Type.STRING,
                description: 'One warm encouraging opening sentence acknowledging their current GPA standing.',
              },
              targetNote: {
                type: Type.STRING,
                description: 'One specific credit-weighted observation about which course(s) have the biggest GPA leverage.',
              },
              tips: {
                type: Type.ARRAY,
                description: 'Exactly 3 practical study tips.',
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    detail: { type: Type.STRING },
                  },
                  required: ['title', 'detail'],
                },
              },
            },
            required: ['encouragement', 'targetNote', 'tips'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Gemini returned an empty response. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        encouragement?: string;
        targetNote?: string;
        tips?: Array<{ title: string; detail: string }>;
      };

      res.json({
        encouragement: String(parsed.encouragement || ''),
        targetNote: String(parsed.targetNote || ''),
        tips: (parsed.tips ?? []).slice(0, 3).map((t) => ({
          title: String(t.title ?? ''),
          detail: String(t.detail ?? ''),
        })),
      });
    } catch (err) {
      const friendly = getFriendlyGeminiError(err);
      res.status(friendly.status).json({ error: friendly.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StudyMate UCC server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
