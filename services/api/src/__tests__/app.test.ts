import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockAddScore = vi.fn();
const mockGetLeaderboard = vi.fn();

vi.mock('../services/leaderboardService.js', () => ({
  addScore: mockAddScore,
  getLeaderboard: mockGetLeaderboard
}));

describe('API', () => {
  beforeEach(() => {
    mockAddScore.mockReset();
    mockGetLeaderboard.mockReset();
  });

  it('returns health', async () => {
    process.env.GCP_PROJECT_ID = 'test-project';
    const { createApp } = await import('../app.js');

    const response = await request(createApp()).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ok: true });
  });

  it('validates score payload', async () => {
    process.env.GCP_PROJECT_ID = 'test-project';
    const { createApp } = await import('../app.js');

    const response = await request(createApp()).post('/leaderboard').send({ playerName: 'a', score: -1 });

    expect(response.status).toBe(400);
  });

  it('lists leaderboard', async () => {
    process.env.GCP_PROJECT_ID = 'test-project';
    mockGetLeaderboard.mockResolvedValueOnce([{ id: '1', playerName: 'P', score: 10, createdAt: new Date().toISOString() }]);
    const { createApp } = await import('../app.js');

    const response = await request(createApp()).get('/leaderboard?limit=1');

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
  });
});
