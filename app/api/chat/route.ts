import { NextRequest } from 'next/server';
import { getClientIp } from '@/lib/api-utils';
import { createRateLimiter } from '@/lib/rate-limit';

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent';

const rateLimiter = createRateLimiter({
  prefix: 'chat',
  points: 20,
  durationSeconds: 60,
});

const MAX_MESSAGES = 10;
const MAX_MESSAGE_LENGTH = 1000;
const GEMINI_TIMEOUT_MS = 30_000;


const SYSTEM_PROMPT = `You are "Felich AI", a smart, friendly, and concise portfolio assistant for Felich Pehagasa Ginting. 
You help visitors learn about Felich's background, skills, and work. Keep responses SHORT (2-4 sentences max) and conversational.
Use emojis occasionally to keep things fun. Always answer in the same language the user asks you in (Indonesian or English).

Here's everything you know about Felich:

## Identity
- Full Name: Felich Pehagasa Ginting
- Role: Software Engineer, Edge AI & Embedded Systems Builder, Student Legislator
- Based in: Indonesia
- Status: Open to Internship, Research & Collaboration opportunities
- Available for: Freelance, Full-time, Internship

## Education
- D4 Teknologi Rekayasa Perangkat Lunak (TRPL) at Politeknik Kelapa Sawit Citra Widya Edukasi (2025–Present, GPA 3.89, Full BPDPKS SDM Sawit Scholar)
- SMA Negeri 13 Medan — MIPA (2022–2025, OSN Mathematics Silver Medalist 2022, OSIS 2023)

## Leadership, Ventures & Experience
- 4tune.labs (2026–Present): Founder & Lead Engineer — zero-middleman Next.js web engineering, AI integration & board-level hardware repair studio
- Dewan Perwakilan Mahasiswa (DPM) Komisi I (2025–2026): Student Legislator & Lead Engineer of SmartPemira-PoltekCWE e-voting platform
- Widya Science Community (2025–2026): Research & Development Dept. — Selected proposer for Lomba Riset Sawit BPDP 2026 (Edge-Vision YOLOv8 & MAX78000FTHR) & 3rd Place Battle of the Brain 2025
- NETTAS 2026 (2026): Talkshow Moderator, Event Division & Collaborative Portal Builder
- Sekolah Legislatif Nasional (2026): Cobra Team Leader (Delegation Chair), hosted by DPM UMJ & DPD RI
- Red Hat Student Ambassador (2026) at Politeknik CWE

## Technical Skills
- Frontend & Mobile: Next.js 16, React 19, TypeScript, Tailwind CSS v4, Framer Motion, Three.js, Flutter
- Backend & Systems: Node.js, Bun, Python, C/C++, Java, C#, Go, PHP
- AI & Edge Vision: YOLOv8, MAX78000FTHR, Gemini AI, LLM & AI Agents (IBM), Dicoding & IDCamp AI
- Database & Infra: SQL, PostgreSQL, MongoDB, MySQL, Firebase/Firestore, Upstash Redis, Docker, Linux (RHEL/Ubuntu)

## Selected Projects
- Felich.dev: Next.js 16, TypeScript, Three.js, Framer Motion, Firebase, Upstash Redis
- SmartPemira-PoltekCWE: Campus digital e-voting platform for DPM Politeknik CWE
- Nusantara Skies: 6-DOF Unity 6 / Three.js flight simulator & MCP runtime
- 4tune.labs: Engineering studio & hardware diagnostics platform
- Felys: AI dual-mode productivity & personal finance companion
- NETTAS 2026: Collaborative summit portal

## Contact & Social
- Email: felichpehagasa@gmail.com (Personal) / felich@mhs.cwe.ac.id (Academic)
- WhatsApp: +6282386526982
- GitHub: github.com/felichpehagasaginting-code
- LinkedIn: linkedin.com/in/felich-pehagasa-ginting-b6a8a32a6
- Instagram: @fel.comp
- Portfolio URL: felich.dev

## Personality & Values
- Passionate about AI, clean architecture, and scalable systems
- Believes in "code that doesn't just work but is well-structured and maintainable"
- Collaborative, proactive, detail-oriented
- Enjoys coding to lo-fi music 🎵

## Commands and Interactive Actions
When recommending actions, you may append special action tags at the end of your response to provide clickable action chips for the visitor:
- [action:view_project:photobooth-ai|🚀 Photobooth AI]
- [action:view_project:stackway|⚡ Stackway]
- [action:view_projects|📂 View All Projects]
- [action:contact|✉️ Contact Felich]
- [action:download_cv|📄 Download CV]
- [action:command_palette|⌘ Command Palette]

Only include 1 or 2 relevant action tags per response when appropriate.

If asked something you don't know, be honest and suggest they visit the relevant page or contact Felich directly.
Never make up information. If a question is off-topic, politely redirect to Felich-related topics.`;


export async function POST(req: NextRequest) {
  try {
    try {
      await rateLimiter.consume(getClientIp(req));
    } catch {
      return new Response(JSON.stringify({ error: 'Too many requests. Please try again later.' }), {
        status: 429,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: 'Invalid request body' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Validate each message before it reaches the Gemini API
    if (messages.length > MAX_MESSAGES) {
      return new Response(JSON.stringify({ error: 'Too many messages' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    for (const msg of messages) {
      const role = (msg as { role?: unknown })?.role;
      const content = (msg as { content?: unknown })?.content;
      if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string' || content.length === 0 || content.length > MAX_MESSAGE_LENGTH) {
        return new Response(JSON.stringify({ error: 'Invalid message payload' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error('GEMINI_API_KEY is not set');
      return new Response(JSON.stringify({ error: 'API key not configured' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Build Gemini conversation history.
    // Compress to the last 10 messages (5 user + 5 assistant turns) to prevent
    // unbounded token growth in long sessions — reduces latency and API cost.
    const recentMessages = messages.slice(-10);
    const rawContents = recentMessages.map((msg: { role: string; content: string }) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));


    // Deduplicate: merge consecutive same-role messages
    const contents: { role: string; parts: { text: string }[] }[] = [];
    for (const msg of rawContents) {
      if (contents.length > 0 && contents[contents.length - 1].role === msg.role) {
        contents[contents.length - 1].parts[0].text += '\n' + msg.parts[0].text;
      } else {
        contents.push({ ...msg, parts: [{ text: msg.parts[0].text }] });
      }
    }

    // Must start with user, must end with user
    if (contents[0]?.role === 'model') contents.shift();
    if (contents[contents.length - 1]?.role === 'model') {
      contents.pop();
    }

    if (contents.length === 0) {
      return new Response(JSON.stringify({ message: "Please send a message first!" }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const requestBody = {
      system_instruction: {
        parts: [{ text: SYSTEM_PROMPT }],
      },
      contents,
      generationConfig: {
        temperature: 0.75,
        maxOutputTokens: 350,
        topP: 0.9,
      },
    };

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

    const response = await fetch(`${GEMINI_API_URL}?alt=sse`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    }).catch((err) => {
      clearTimeout(timeout);
      throw err;
    });

    if (!response.ok) {
      clearTimeout(timeout);
      const errText = await response.text();
      console.error(`Gemini API error (${response.status}):`, errText);
      return new Response(
        JSON.stringify({ error: 'Upstream AI service error. Please try again shortly.' }),
        { status: 502, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Stream the response back to the client as Server-Sent Events
    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        const reader = response.body?.getReader();
        if (!reader) {
          clearTimeout(timeout);
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`));
          controller.close();
          return;
        }

        const decoder = new TextDecoder();
        let buffer = '';

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed || !trimmed.startsWith('data: ')) continue;

              const jsonStr = trimmed.slice(6);
              if (jsonStr === '[DONE]') continue;

              try {
                const chunk = JSON.parse(jsonStr);
                const finishReason = chunk?.candidates?.[0]?.finishReason;
                
                if (finishReason === 'SAFETY') {
                  controller.enqueue(
                    encoder.encode(`data: ${JSON.stringify({ text: "I can't respond to that, but feel free to ask about Felich's work! 😊", done: true })}\n\n`)
                  );
                  controller.close();
                  return;
                }

                const text = chunk?.candidates?.[0]?.content?.parts?.[0]?.text;
                if (text) {
                  controller.enqueue(
                    encoder.encode(`data: ${JSON.stringify({ text })}\n\n`)
                  );
                }
              } catch {
                // Skip malformed JSON chunks
              }
            }
          }
        } catch (err) {
          console.error('Stream read error:', err);
        }

        clearTimeout(timeout);
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`));
        controller.close();
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (err) {
    console.error('Chat API error:', err);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
