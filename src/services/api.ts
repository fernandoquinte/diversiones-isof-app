import axios from 'axios';
import { API_URL } from '../config';

export const api = axios.create({ baseURL: API_URL, timeout: 10000 });

let token: string | null = null;
let alExpirarSesion: (() => void) | null = null;

export function setToken(nuevo: string | null) {
  token = nuevo;
}

export function setAlExpirarSesion(fn: (() => void) | null) {
  alExpirarSesion = fn;
}

api.interceptors.request.use((config) => {
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const esLogin = error.config?.url?.includes('/auth/login');
    if (error.response?.status === 401 && !esLogin && alExpirarSesion) alExpirarSesion();
    return Promise.reject(error);
  }
);

export function mensajeDeError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return 'No se pudo conectar con el servidor.';
    if (error.response.status === 403) return 'No tienes permiso para hacer esto.';
    const data = error.response.data as { mensaje?: string; errors?: Record<string, string[]> };
    if (data?.mensaje) return data.mensaje;
    if (data?.errors) return Object.values(data.errors).flat()[0] ?? 'Datos no válidos.';
  }
  return 'Ocurrió un error inesperado.';
}