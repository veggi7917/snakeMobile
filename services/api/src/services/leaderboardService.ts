import { env } from '../config/env.js';
import { db } from './firestore.js';
import type { LeaderboardEntry, SubmitScoreInput } from '../models/leaderboard.js';

const collectionRef = db.collection(env.LEADERBOARD_COLLECTION);

export async function addScore(input: SubmitScoreInput): Promise<void> {
  await collectionRef.add({
    playerName: input.playerName,
    score: input.score,
    createdAt: new Date().toISOString()
  });
}

export async function getLeaderboard(limit: number): Promise<LeaderboardEntry[]> {
  const snapshot = await collectionRef.orderBy('score', 'desc').orderBy('createdAt', 'asc').limit(limit).get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();

    return {
      id: doc.id,
      playerName: String(data.playerName),
      score: Number(data.score),
      createdAt: String(data.createdAt)
    };
  });
}
