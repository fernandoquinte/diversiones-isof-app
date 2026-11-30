import { api } from './api';
import { LoginResponse } from '../types';

export async function login(correo: string, contrasena: string): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>('/auth/login', { correo, contrasena });
  return data;
}