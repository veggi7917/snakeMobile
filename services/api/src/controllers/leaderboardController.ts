import type { Request, Response } from 'express';
import { queryLeaderboardSchema, submitScoreSchema } from '../models/leaderboard.js';
import { addScore, getLeaderboard } from '../services/leaderboardService.js';

export async function listLeaderboard(req: Request, res: Response): Promise<void> {
  const parsed = queryLeaderboardSchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid query', details: parsed.error.flatten() });
    return;
  }

  const leaderboard = await getLeaderboard(parsed.data.limit);
  res.status(200).json(leaderboard);
}

export async function createScore(req: Request, res: Response): Promise<void> {
  const parsed = submitScoreSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
    return;
  }

  await addScore(parsed.data);
  res.status(201).json({ ok: true });
}
