import client from './client';
import type { AuthResponse } from '../types';

export async function register(
  handle: string,
  email: string,
  password: string,
): Promise<AuthResponse> {
  const response = await client.post<AuthResponse>('/api/auth/register', {
    handle,
    email,
    password,
  });
  return response.data;
}

export async function login(
  email: string,
  password: string,
): Promise<AuthResponse> {
  const response = await client.post<AuthResponse>('/api/auth/login', {
    email,
    password,
  });
  return response.data;
}
