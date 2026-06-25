import client from './client';
import type { Achievement } from '../types';

export async function getAchievements(): Promise<{ achievements: Achievement[] }> {
  const response = await client.get<{ achievements: Achievement[] }>(
    '/api/achievements',
  );
  return response.data;
}

export async function unlockAchievement(
  key: string,
): Promise<{ achievement: Achievement }> {
  const response = await client.post<{ achievement: Achievement }>(
    '/api/achievements/unlock',
    { key },
  );
  return response.data;
}
