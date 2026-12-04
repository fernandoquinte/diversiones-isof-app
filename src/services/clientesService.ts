import { api } from './api';
import { Cliente, GuardarCliente } from '../types';

export async function listarClientes(buscar?: string): Promise<Cliente[]> {
  const { data } = await api.get<Cliente[]>('/clientes', { params: { buscar: buscar || undefined } });
  return data;
}

export async function obtenerCliente(id: number): Promise<Cliente> {
  const { data } = await api.get<Cliente>(`/clientes/${id}`);
  return data;
}

export async function crearCliente(cliente: GuardarCliente): Promise<Cliente> {
  const { data } = await api.post<Cliente>('/clientes', cliente);
  return data;
}

export async function actualizarCliente(id: number, cliente: GuardarCliente): Promise<Cliente> {
  const { data } = await api.put<Cliente>(`/clientes/${id}`, cliente);
  return data;
}

export async function eliminarCliente(id: number): Promise<void> {
  await api.delete(`/clientes/${id}`);
}