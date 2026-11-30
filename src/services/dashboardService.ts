import { api } from './api';
import { Dashboard } from '../types';

export async function obtenerDashboard(): Promise<Dashboard> {
  const { data } = await api.get<Dashboard>('/dashboard');
  return data;
}