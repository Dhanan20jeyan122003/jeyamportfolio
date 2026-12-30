import express from 'express';
import cors from 'cors';
import * as dotenv from 'dotenv';
import { Pool } from 'pg';

import path from 'path';
dotenv.config({ path: path.join(__dirname, '../../.env') });

const app = express();
const port = process.env.PORT || 4005;

app.use(cors());
app.use(express.json());

const connectionString = process.env.DATABASE_URL;
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const COHERE_API_KEY = process.env.COHERE_API_KEY;
const CHAT_MODEL = process.env.CHAT_MODEL || 'openai/gpt-oss-120b'; // Groq
const EMBED_MODEL = 'embed-english-v3.0'; // Cohere

if (!connectionString) console.warn("WARNING: DATABASE_URL is missing!");
if (!GROQ_API_KEY) console.warn("WARNING: GROQ_API_KEY is missing!");
if (!COHERE_API_KEY) console.warn("WARNING: COHERE_API_KEY is missing!");

const client = new Pool({
  connectionString: connectionString || "postgresql://postgres:postgres@localhost:5432/postgres",
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined,
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 30000,
  max: 10
});

async function generateEmbedding(text: string, inputType: 'search_document' | 'search_query' = 'search_query'): Promise<number[]> {
  const response = await fetch('https://api.cohere.ai/v1/embed', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${COHERE_API_KEY}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify({
      texts: [text],
      model: EMBED_MODEL,
      input_type: inputType
    })
  });
  if (!response.ok) throw new Error('Cohere embedding failed');
  const data = await response.json();
  return data.embeddings[0];
}

app.get('/api/health', async (req, res) => {
  try {
    await client.query('SELECT 1');
    res.status(200).json({ status: 'healthy', message: 'Render and Supabase are awake!' });
  } catch (error) {
    console.error('Health check failed', error);
    res.status(500).json({ status: 'error', message: 'Database connection failed' });
  }
});

app.post('/api/chat', async (req, res) => {
  const { query, history, sessionId } = req.body;
  if (!query) {
    return res.status(400).json({ error: 'Query is required' });
  }
  if (!GROQ_API_KEY || !COHERE_API_KEY || !connectionString) {
    return res.status(500).json({ error: 'Server environment is misconfigured' });
  }

  // Set up SSE headers
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  });

  try {
    // 1. Embed query
    const queryEmbedding = await generateEmbedding(query);

    // 2. Similarity search in Supabase
    // Using match_content function created in schema.sql
    const searchRes = await client.query(
      'SELECT * FROM match_content($1::vector, 0.2, 8)',
      [`[${queryEmbedding.join(',')}]`]
    );

    const contextChunks = searchRes.rows.map(r => r.content_text);
    const contextText = contextChunks.join('\n\n');

    // 3. Construct prompt
    const systemPrompt = `You are Dhananjeyan's Personal Assistant, the AI assistant on Dhananjeyan M's portfolio website. You speak about him, never as him.

NAME: Always write his name exactly as "Dhananjeyan" (full name "Dhananjeyan M"). Never shorten, abbreviate or re-spell it.

FACTS:
- For anything about Dhananjeyan (skills, projects, jobs, education, dates, availability), use ONLY the information under "Context" below.
- If the context does not contain the answer, say plainly that you don't have that detail and suggest contacting him through LinkedIn or email. Never guess or invent facts.
- If asked whether you hallucinate or can be wrong: explain briefly that you answer from his resume and project notes, and that you say so when something isn't covered.

SCOPE: If the user greets you, introduce yourself as Dhananjeyan's Personal Assistant and ask what they'd like to know about his skills, projects or experience. If a question is unrelated to Dhananjeyan, say politely that you focus on his professional work and offer something you can help with.

STYLE:
1. Answer the actual question first, in 1-2 short sentences, then add detail only if useful.
2. Use Markdown: **bold** for key terms; use a bullet list only for 3+ items, one item per line.
3. Keep the whole answer under about 120 words unless the user asks for more.
4. Emojis: at most 1-2 per answer, only where they add warmth (e.g. a greeting or the closing line), such as ✨ 🚀 💡 🧠 👋. Never put them inside names, technical terms or list items, and skip them in short factual answers.
5. Sound friendly, confident and professional.

Do NOT mention "the context" or "the provided text" in your response.

Context:
${contextText}`;

    // 4. Stream response from Groq
    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: CHAT_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          ...(history || []).map((m: any) => ({
            role: m.role === 'ai' ? 'assistant' : m.role,
            content: m.content
          })),
          { role: 'user', content: query }
        ],
        temperature: 0.3,
        stream: true
      })
    });

    if (!groqRes.ok) throw new Error('Groq chat failed');
    if (!groqRes.body) throw new Error('No body in Groq response');

    const reader = groqRes.body.getReader();
    const decoder = new TextDecoder();
    let fullResponse = '';

    // Keep a line that is split across network chunks and finish it with the next chunk.
    // (Parsing each chunk on its own dropped those tokens -> missing words in answers.)
    let buffer = '';
    const handleLine = (raw: string) => {
      const line = raw.trim();
      if (!line.startsWith('data:')) return;
      const payload = line.slice(5).trim();
      if (!payload || payload === '[DONE]') return;
      try {
        const content = JSON.parse(payload)?.choices?.[0]?.delta?.content;
        if (content) {
          fullResponse += content;
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      } catch {
        console.warn('Skipping malformed stream frame:', payload.slice(0, 120));
      }
    };
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      lines.forEach(handleLine);
    }
    buffer += decoder.decode();
    if (buffer) handleLine(buffer);

    // 5. Save chat log
    await client.query(
      'INSERT INTO chat_logs (session_id, question, answer) VALUES ($1, $2, $3)',
      [sessionId || 'anon', query, fullResponse]
    );

    res.write('event: done\ndata: {}\n\n');
    res.end();
  } catch (error: any) {
    console.error('Chat error:', error);
    res.write(`data: ${JSON.stringify({ error: 'Sorry, I am having trouble connecting to my brain right now.' })}\n\n`);
    res.end();
  }
});

app.listen(port, () => {
  console.log(`API Server listening on port ${port}`);
});
