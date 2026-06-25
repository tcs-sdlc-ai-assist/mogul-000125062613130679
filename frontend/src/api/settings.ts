import client from './client';
import type { UserSettings } from '../types';

export async function getSettings(): Promise<{ settings: UserSettings }> {
  const response = await client.get<{ settings: UserSettings }>('/api/settings');
  return response.data;
}

export async function saveSettings(
  settings: UserSettings,
): Promise<{ settings: UserSettings }> {
  const response = await client.post<{ settings: UserSettings }>('/api/settings',
    settings,
  );
  return response.data;
}

export async function updateSettings(
  partial: Partial<UserSettings>,
): Promise<{ settings: UserSettings }> {
  const response = await client.patch<{ settings: UserSettings }>(
    '/api/settings',
    partial,
  );
  return response.data;
}
