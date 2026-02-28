import { z } from 'zod';

export const submitScoreSchema = z.object({
  playerName: z.string().trim().min(2).max(24),
  score: z.number().int().min(0).max(100000)
});

export const queryLeaderboardSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20)
});

export type SubmitScoreInput = z.infer<typeof submitScoreSchema>;

export type LeaderboardEntry = {
  id: string;
  playerName: string;
  score: number;
  createdAt: string;
};
