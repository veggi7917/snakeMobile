import { Router } from 'express';
import { createScore, listLeaderboard } from '../controllers/leaderboardController.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const leaderboardRouter = Router();

leaderboardRouter.get('/', asyncHandler(listLeaderboard));
leaderboardRouter.post('/', asyncHandler(createScore));
