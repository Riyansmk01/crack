// ═══════════════════════════════════════════════════════════════
// API — RESOURCES
// CPU, Memory, and per-worker process metrics
// ═══════════════════════════════════════════════════════════════

import { Router, Request, Response } from 'express';
import { workerManager } from '../workers/WorkerManager';

const router = Router();

let cachedStats: any = null;
let lastFetched = 0;
const CACHE_TTL = 4000;

// Lazy-load systeminformation (can fail on some Windows setups)
let si: any = null;
async function getSI() {
  if (!si) {
    try {
      si = await import('systeminformation');
    } catch {
      si = null;
    }
  }
  return si;
}

// GET /api/resources
router.get('/', async (req: Request, res: Response) => {
  try {
    const now = Date.now();
    if (cachedStats && now - lastFetched < CACHE_TTL) {
      return res.json(cachedStats);
    }

    const siLib = await getSI();
    const activeWorkers = workerManager.getAllWorkerInfo();

    let cpuData: any = { manufacturer: 'Unknown', brand: 'Unknown', physicalCores: 1, cores: 1 };
    let memData: any = { total: 0, used: 0, free: 0, swaptotal: 0, swapused: 0 };
    let loadData: any = { currentLoad: 0, cpus: [] };
    let processList: any[] = [];

    if (siLib) {
      try {
        const [cpu, mem, load, procs] = await Promise.allSettled([
          siLib.cpu(),
          siLib.mem(),
          siLib.currentLoad(),
          siLib.processes(),
        ]);

        if (cpu.status === 'fulfilled') cpuData = cpu.value;
        if (mem.status === 'fulfilled') memData = mem.value;
        if (load.status === 'fulfilled') loadData = load.value;
        if (procs.status === 'fulfilled') processList = procs.value.list || [];
      } catch {}
    }

    const workerProcessStats = activeWorkers.map(w => {
      const proc = processList.find((p: any) => p.pid === w.pid);
      return {
        workerId: w.workerId,
        pid: w.pid,
        uptime: w.uptime,
        startedAt: w.startedAt,
        cpu: proc ? parseFloat((proc.pcpu || 0).toFixed(2)) : 0,
        memory: proc ? parseFloat(((proc.mem_rss || 0) / 1024 / 1024).toFixed(2)) : 0,
        memoryPercent: proc ? parseFloat((proc.pmem || 0).toFixed(2)) : 0,
        config: w.config,
        restartCount: w.restartCount,
      };
    });

    const stats = {
      system: {
        cpu: {
          manufacturer: cpuData.manufacturer || 'Unknown',
          brand: cpuData.brand || 'Unknown',
          cores: cpuData.physicalCores || 1,
          threads: cpuData.cores || 1,
          usage: parseFloat((loadData.currentLoad || 0).toFixed(2)),
        },
        memory: {
          total: parseFloat(((memData.total || 0) / 1e9).toFixed(2)),
          used: parseFloat(((memData.used || 0) / 1e9).toFixed(2)),
          free: parseFloat(((memData.free || 0) / 1e9).toFixed(2)),
          usagePercent: memData.total > 0
            ? parseFloat(((memData.used / memData.total) * 100).toFixed(2))
            : 0,
          swap: {
            total: parseFloat(((memData.swaptotal || 0) / 1e9).toFixed(2)),
            used: parseFloat(((memData.swapused || 0) / 1e9).toFixed(2)),
          },
        },
        process: {
          pid: process.pid,
          uptime: Math.floor(process.uptime()),
          heapUsed: parseFloat((process.memoryUsage().heapUsed / 1e6).toFixed(2)),
          heapTotal: parseFloat((process.memoryUsage().heapTotal / 1e6).toFixed(2)),
        },
      },
      workers: workerProcessStats,
      summary: {
        activeWorkers: workerProcessStats.length,
        totalCpuUsage: parseFloat(workerProcessStats.reduce((s, w) => s + w.cpu, 0).toFixed(2)),
        totalMemoryMB: parseFloat(workerProcessStats.reduce((s, w) => s + w.memory, 0).toFixed(2)),
      },
      timestamp: new Date().toISOString(),
    };

    cachedStats = stats;
    lastFetched = now;

    res.json(stats);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/resources/worker/:id
router.get('/worker/:id', async (req: Request, res: Response) => {
  try {
    const info = workerManager.getWorkerInfo(req.params.id);
    if (!info) return res.status(404).json({ error: 'Worker not running' });
    res.json({
      workerId: info.workerId,
      pid: info.pid,
      uptime: info.uptime,
      config: info.config,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
