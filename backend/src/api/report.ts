import { Router, Request, Response } from 'express';
import { reportService } from '../services/ReportService';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const overview = await reportService.getOverview();
    res.json(overview);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

router.get('/hourly', async (req: Request, res: Response) => {
  try {
    const result = await reportService.getHourlyStats(req.query.date as string);
    res.json(result);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

router.get('/workers', async (req: Request, res: Response) => {
  try {
    const result = await reportService.getWorkerPerformance();
    res.json(result);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

router.get('/history', async (req: Request, res: Response) => {
  try {
    const days = parseInt(req.query.days as string) || 7;
    const result = await reportService.getDailyHistory(days);
    res.json(result);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

router.post('/refresh', async (req: Request, res: Response) => {
  try {
    await reportService.updateDailyReport();
    res.json({ success: true, message: 'Daily report updated' });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

export default router;
