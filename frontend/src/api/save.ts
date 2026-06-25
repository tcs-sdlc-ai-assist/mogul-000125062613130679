import client from './client';
import type { GameState, SaveResponse, OfflineEarningsResponse } from '../types';

export async function loadGame(): Promise<SaveResponse> {
  const response = await client.get<SaveResponse>('/api/save');
  return response.data;
}

export async function saveGame(
  state: GameState,
): Promise<{ success: boolean; updatedAt: string }> {
  const response = await client.post<{ success: boolean; updatedAt: string }>(
    '/api/save',
    { state },
  );
  return response.data;
}

export async function getOfflineEarnings(): Promise<OfflineEarningsResponse> {
  const response = await client.post<OfflineEarningsResponse>('/api/save/offline');
  return response.data;
}
