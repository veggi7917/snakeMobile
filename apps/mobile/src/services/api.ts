import { z } from 'zod';

const LeaderboardEntrySchema = z.object({
  id: z.string(),
  playerName: z.string(),
  score: z.number().int().nonnegative(),
  createdAt: z.string()
});

const LeaderboardSchema = z.array(LeaderboardEntrySchema);

const SubmitScoreSchema = z.object({
  playerName: z.string().min(2).max(24),
  score: z.number().int().nonnegative()
});

export type LeaderboardEntry = z.infer<typeof LeaderboardEntrySchema>;

function getBaseUrl(): string {
  const url = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (!url) {
    throw new Error('Missing EXPO_PUBLIC_API_BASE_URL environment variable');
  }
  return url;
}

export async function fetchLeaderboard(limit = 20): Promise<LeaderboardEntry[]> {
  const response = await fetch(`${getBaseUrl()}/leaderboard?limit=${limit}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch leaderboard (${response.status})`);
  }

  const json = await response.json();
  return LeaderboardSchema.parse(json);
}

export async function submitScore(input: z.infer<typeof SubmitScoreSchema>): Promise<void> {
  const payload = SubmitScoreSchema.parse(input);

  const response = await fetch(`${getBaseUrl()}/leaderboard`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error(`Failed to submit score (${response.status})`);
  }
}
