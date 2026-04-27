import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildAssistantReply, electionData } from './electionKnowledge.js';
import { queryGemini } from './googleService.js';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const publicDir = join(__dirname, '../public');

const rateWindowMs = 60 * 1000;
const maxPerWindow = 50;
const ipHits = new Map();

function applySecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self'");
}

function checkRateLimit(ip) {
  const now = Date.now();
  const prev = ipHits.get(ip);
  if (!prev || now - prev.start > rateWindowMs) {
    ipHits.set(ip, { start: now, count: 1 });
    return false;
  }
  prev.count += 1;
  return prev.count > maxPerWindow;
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 32 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
  });
}

async function serveStatic(pathname, res) {
  const target = pathname === '/' ? '/index.html' : pathname;
  const filePath = join(publicDir, target);
  const ext = extname(filePath);
  const types = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8'
  };

  try {
    const content = await readFile(filePath);
    res.writeHead(200, { 'Content-Type': types[ext] || 'text/plain; charset=utf-8' });
    res.end(content);
  } catch {
    res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'Not found' }));
  }
}

export async function requestHandler(req, res) {
  applySecurityHeaders(res);

  const url = new URL(req.url, 'http://localhost');
  const ip = req.socket.remoteAddress || 'unknown';

  if (url.pathname.startsWith('/api/') && checkRateLimit(ip)) {
    res.writeHead(429, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'Too many requests' }));
    return;
  }

  if (url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }

  if (url.pathname === '/api/timeline' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ timeline: electionData.timeline, faqs: electionData.faqs }));
    return;
  }

  if (url.pathname === '/api/assistant' && req.method === 'POST') {
    try {
      const body = await parseJsonBody(req);
      const question = typeof body.question === 'string' ? body.question.trim() : '';

      if (!question || question.length > 500) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Invalid question format.' }));
        return;
      }

      const localReply = buildAssistantReply(question);
      const geminiResponse = await queryGemini({
        apiKey: process.env.GOOGLE_API_KEY,
        prompt: `You are an election education assistant. Answer clearly in under 90 words. User question: ${question}`
      });

      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(
        JSON.stringify({
          source: geminiResponse ? 'google-gemini+local' : 'local-knowledge',
          answer: geminiResponse ?? localReply.answer,
          suggestedActions: localReply.suggestedActions
        })
      );
      return;
    } catch {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Invalid request body.' }));
      return;
    }
  }

  if (req.method === 'GET') {
    await serveStatic(url.pathname, res);
    return;
  }

  res.writeHead(405, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ error: 'Method not allowed' }));
}

export function startServer(port = Number(process.env.PORT || 3000)) {
  const server = createServer((req, res) => {
    requestHandler(req, res);
  });
  server.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`Election assistant listening on http://localhost:${port}`);
  });
  return server;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  startServer();
}
