import { api } from './api';
import { Disponibilidad, GuardarProducto, Producto } from '../types';

export async function listarProductos(buscar?: string): Promise<Producto[]> {
  const { data } = await api.get<Producto[]>('/productos', { params: { buscar: buscar || undefined } });
  return data;
}

export async function obtenerProducto(id: number): Promise<Producto> {
  const { data } = await api.get<Producto>(`/productos/${id}`);
  return data;
}

export async function crearProducto(producto: GuardarProducto): Promise<Producto> {
  const { data } = await api.post<Producto>('/productos', producto);
  return data;
}

export async function actualizarProducto(id: number, producto: GuardarProducto): Promise<Producto> {
  const { data } = await api.put<Producto>(`/productos/${id}`, producto);
  return data;
}

export async function eliminarProducto(id: number): Promise<void> {
  await api.delete(`/productos/${id}`);
}

export async function consultarDisponibilidad(entrega: string, devolucion: string): Promise<Disponibilidad[]> {
  const { data } = await api.get<Disponibilidad[]>('/productos/disponibilidad', { params: { entrega, devolucion } });
  return data;
}