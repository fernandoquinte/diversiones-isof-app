import axios from 'axios';
import { API_URL } from '../config';

export const api = axios.create({ baseURL: API_URL, timeout: 10000 });

let token: string | null = null;

export function setToken(nuevo: string | null) {
  token = nuevo;
}

api.interceptors.request.use((config) => {
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function mensajeDeError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return 'No se pudo conectar con el servidor.';
    const data = error.response.data as { mensaje?: string; errors?: Record<string, string[]> };
    if (data?.mensaje) return data.mensaje;
    if (data?.errors) return Object.values(data.errors).flat()[0] ?? 'Datos no válidos.';
  }
  return 'Ocurrió un error inesperado.';
}