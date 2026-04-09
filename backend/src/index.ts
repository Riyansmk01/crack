// ═══════════════════════════════════════════════════════════════
// BACKEND MAIN SERVER — CPA BOT
// MUST be first: load env before anything else
// ═══════════════════════════════════════════════════════════════

import * as dotenv from 'dotenv';
import * as path from 'path';

// Load .env from backend directory (where this server runs from)
dotenv.config({ path: path.join(__dirname, '../.env') });
dotenv.config({ path: path.join(__dirname, '../../.env') }); // fallback to root

import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { createClient } from '@supabase/supabase-js';

// Import routes
import workersRouter from './api/workers';
import commandsRouter from './api/commands';
import reportRouter from './api/report';
import resultsRouter from './api/results';
import logsRouter from './api/logs';
import resourcesRouter from './api/resources';
import adsRouter from './api/ads';

const app = express();
const server = createServer(app);
const PORT = parseInt(process.env.PORT || '3001');

// Validate required env vars
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) {
  console.error('❌ ERROR: SUPABASE_URL and SUPABASE_SERVICE_KEY must be set in backend/.env');
  process.exit(1);
}

// ── Middleware ────────────────────────────────────────────────
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  if (!req.path.includes('/resources')) {
    console.log(`[API] ${req.method} ${req.path}`);
  }
  next();
});

// ── Routes ────────────────────────────────────────────────────
app.use('/api/workers', workersRouter);
app.use('/api/command', commandsRouter);
app.use('/api/report', reportRouter);
app.use('/api/results', resultsRouter);
app.use('/api/logs', logsRouter);
app.use('/api/resources', resourcesRouter);
app.use('/ads', adsRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    supabase_url: process.env.SUPABASE_URL?.slice(0, 30) + '...',
  });
});

app.get('/', (req, res) => {
  res.json({ name: 'CPA Bot Backend', version: '1.0.0', status: 'running' });
});

app.use((req: express.Request, res: express.Response) => {
  res.status(404).json({ error: 'Not found', path: req.path });
});

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('[API Error]', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

// ── WebSocket Server ──────────────────────────────────────────
const wss = new WebSocketServer({ server });
const wsClients = new Set<WebSocket>();

wss.on('connection', (ws) => {
  wsClients.add(ws);
  console.log(`[WS] Client connected (total: ${wsClients.size})`);
  ws.on('close', () => wsClients.delete(ws));
  ws.on('error', () => wsClients.delete(ws));
  ws.send(JSON.stringify({ type: 'connected', message: 'CPA Bot Backend Connected' }));
});

export function broadcast(data: any): void {
  const msg = JSON.stringify(data);
  wsClients.forEach(ws => {
    if (ws.readyState === WebSocket.OPEN) ws.send(msg);
  });
}

// ── Supabase Realtime ─────────────────────────────────────────
const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!,
  { auth: { persistSession: false } }
);

supabase
  .channel('worker-command-bus')
  .on('postgres_changes',
    { event: 'INSERT', schema: 'public', table: 'worker_commands' },
    async (payload) => {
      const command = payload.new as any;
      if (command.processed) return; // skip already processed
      console.log(`[Realtime] Command received: ${command.type}`);
      await supabase.from('worker_commands').update({ processed: true }).eq('id', command.id);
      broadcast({ type: 'command', command });
    }
  )
  .subscribe((status) => {
    if (status === 'SUBSCRIBED') console.log('[Realtime] Worker command bus connected');
  });

// ── Start Services (lazy, after env is loaded) ────────────────
async function startServices() {
  const { heartbeatService } = await import('./services/HeartbeatService');
  const { reportService } = await import('./services/ReportService');
  await heartbeatService.syncWorkerStatuses();
  await reportService.updateDailyReport();
  console.log('[Services] Heartbeat + Report services started');
}

// ── Start Server ──────────────────────────────────────────────
server.listen(PORT, () => {
  console.log(`\n╔══════════════════════════════════════════╗`);
  console.log(`║  🤖 CPA Bot Backend v1.0.0               ║`);
  console.log(`║  Port    : ${PORT}                           ║`);
  console.log(`║  Supabase: ${process.env.SUPABASE_URL?.includes('supabase.co') ? 'Connected ✅' : 'Check URL ⚠️ '} ║`);
  console.log(`╚══════════════════════════════════════════╝\n`);
  startServices().catch(e => console.error('[Services] Init error:', e.message));
});

// ── Graceful Shutdown ─────────────────────────────────────────
async function shutdown() {
  console.log('\n[Server] Shutting down gracefully...');
  try {
    const { workerManager } = await import('./workers/WorkerManager');
    await workerManager.killAllWorkers();
  } catch {}
  server.close(() => {
    console.log('[Server] Closed');
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 5000);
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
