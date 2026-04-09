import { Router, Request, Response } from 'express';
import { logService } from '../services/LogService';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const { level, worker_id, limit = '100', offset = '0' } = req.query;
    const result = await logService.getLogs({
      level: level as any,
      workerId: worker_id as string,
      limit: Math.min(500, parseInt(limit as string)),
      offset: parseInt(offset as string),
    });
    if (result.error) throw result.error;
    res.json({ data: result.data || [], total: result.count || 0 });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

export default router;
