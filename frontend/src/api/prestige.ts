import client from './client';
import type { PrestigeResponse } from '../types';

export async function triggerPrestige(): Promise<PrestigeResponse> {
  const response = await client.post<PrestigeResponse>('/api/prestige');
  return response.data;
}
