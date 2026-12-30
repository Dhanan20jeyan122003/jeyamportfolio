import { NextRequest, NextResponse } from 'next/server';
import { Pool } from 'pg';
import { createSSEParser, deltaText } from '@/lib/sse';

let pool: Pool | null = null;

function getPool(): Pool | null {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      console.warn('DATABASE_URL is not set, skipping DB connection');
      return null;
    }
    pool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 30000,
      max: 10
    });
  }
  return pool;
}

const CHAT_MODEL = process.env.CHAT_MODEL || 'openai/gpt-oss-120b';
const EMBED_MODEL = 'embed-english-v3.0';

async function generateEmbedding(text: string): Promise<number[]> {
  const COHERE_API_KEY = process.env.COHERE_API_KEY;
  if (!COHERE_API_KEY) throw new Error('COHERE_API_KEY is not set');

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
      input_type: 'search_query'
    }),
    signal: AbortSignal.timeout(5000)
  });
  
  if (!response.ok) throw new Error('Cohere embedding failed');
  const data = await response.json();
  return data.embeddings[0];
}

export async function POST(req: NextRequest) {
  try {
    const { query, history, sessionId } = await req.json();
    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    const GROQ_API_KEY = process.env.GROQ_API_KEY;
    if (!GROQ_API_KEY) {
      return NextResponse.json({ error: 'GROQ_API_KEY is not set' }, { status: 500 });
    }

    const dbPool = getPool();
    if (!dbPool) {
      return NextResponse.json({ error: 'Database connection is not configured' }, { status: 500 });
    }

    // Embed query and search Supabase vector embeddings
    const queryEmbedding = await generateEmbedding(query);
    const searchRes = await dbPool.query(
      'SELECT * FROM match_content($1::vector, 0.2, 8)',
      [`[${queryEmbedding.join(',')}]`]
    );

    const contextChunks = (searchRes.rows || []).map((r: any) => r.content_text);
    const contextText = contextChunks.join('\n\n');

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

    // Time out only while waiting for Groq to start answering; once streaming, let the answer finish.
    const groqAbort = new AbortController();
    const groqTimer = setTimeout(() => groqAbort.abort(), 15000);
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
        temperature: 0.3, // lower = sticks to the facts, less creative drift
        stream: true
      }),
      signal: groqAbort.signal
    }).finally(() => clearTimeout(groqTimer));

    if (!groqRes.ok) {
      const errText = await groqRes.text().catch(() => '');
      console.error('Groq API error:', groqRes.status, errText);
      throw new Error(`Groq API error (${groqRes.status}): ${errText || groqRes.statusText}`);
    }

    const stream = new ReadableStream({
      async start(controller) {
        const reader = groqRes.body?.getReader();
        if (!reader) {
          controller.close();
          return;
        }

        const decoder = new TextDecoder();
        const encoder = new TextEncoder();
        let fullResponse = '';

        // Buffers lines that are split across network chunks (the old per-chunk parsing dropped those tokens).
        const parser = createSSEParser((data) => {
          const content = deltaText(data);
          if (!content) return;
          fullResponse += content;
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content })}\n\n`));
        });

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            parser.push(decoder.decode(value, { stream: true }));
          }
          parser.push(decoder.decode());
          parser.flush();

          // Asynchronously log the chat to DB after stream completion
          if (dbPool) {
            dbPool.query(
              'INSERT INTO chat_logs (session_id, question, answer) VALUES ($1, $2, $3)',
              [sessionId || 'anon', query, fullResponse]
            ).catch(e => console.error('Error logging chat:', e));
          }

        } catch (error: any) {
          console.error("Stream reading error:", error);
          controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ error: 'Connection interrupted' })}\n\n`));
        } finally {
          controller.enqueue(new TextEncoder().encode(`event: done\ndata: {}\n\n`));
          controller.close();
          reader.releaseLock();
        }
      }
    });

    return new NextResponse(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
      },
    });

  } catch (error: any) {
    console.error('Chat error:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
