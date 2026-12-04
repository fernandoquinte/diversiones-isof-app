import { api } from './api';
import { CrearReservacion, EstadoReservacion, Reservacion } from '../types';

export async function listarReservaciones(estado?: EstadoReservacion): Promise<Reservacion[]> {
  const { data } = await api.get<Reservacion[]>('/reservaciones', { params: { estado } });
  return data;
}

export async function obtenerReservacion(id: number): Promise<Reservacion> {
  const { data } = await api.get<Reservacion>(`/reservaciones/${id}`);
  return data;
}

export async function crearReservacion(reservacion: CrearReservacion): Promise<Reservacion> {
  const { data } = await api.post<Reservacion>('/reservaciones', reservacion);
  return data;
}

export async function cambiarEstado(id: number, estado: EstadoReservacion): Promise<Reservacion> {
  const { data } = await api.patch<Reservacion>(`/reservaciones/${id}/estado`, { estado });
  return data;
}