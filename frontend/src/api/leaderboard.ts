import client from './client';
import type { LeaderboardEntry } from '../types';

export async function getLeaderboard(
  by: 'networth' | 'lifetime' | 'prestige',
  limit?: number,
): Promise<{ entries: LeaderboardEntry[] }> {
  const response = await client.get<{ entries: LeaderboardEntry[] }>(
    '/api/leaderboard',
    { params: { by, limit } },
  );
  return response.data;
}
