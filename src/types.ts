export interface LoginResponse {
  token: string;
  expira: string;
  nombre: string;
  rol: string;
}

export interface EntregaProxima {
  reservacionId: number;
  cliente: string;
  fechaRegistro: string;
  fechaEntrega: string;
  total: number;
}

export interface AlertaInventario {
  productoId: number;
  nombre: string;
  stockTotal: number;
  disponibles: number;
}

export interface Dashboard {
  eventosHoy: number;
  reservacionesActivas: number;
  ingresosMes: number;
  proximasEntregas: EntregaProxima[];
  alertasInventario: AlertaInventario[];
}

export interface Cliente {
  id: number;
  nombre: string;
  telefono: string;
  correo: string | null;
  direccion: string;
}

export type GuardarCliente = Omit<Cliente, 'id'>;

export interface Producto {
  id: number;
  nombre: string;
  descripcion: string | null;
  precioRenta: number;
  stockTotal: number;
}

export type GuardarProducto = Omit<Producto, 'id'>;

export interface Disponibilidad {
  productoId: number;
  nombre: string;
  stockTotal: number;
  apartadas: number;
  disponibles: number;
}

export type EstadoReservacion = 'Agendada' | 'Entregada' | 'Finalizada' | 'Cancelada';

export interface DetalleReservacion {
  productoId: number;
  producto: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface Reservacion {
  id: number;
  clienteId: number;
  cliente: string;
  fechaRegistro: string;
  fechaEvento: string;
  fechaEntrega: string;
  fechaDevolucion: string;
  total: number;
  estado: EstadoReservacion;
  productos: DetalleReservacion[];
}

export interface CrearReservacion {
  clienteId: number;
  fechaEvento: string;
  fechaEntrega: string;
  fechaDevolucion: string;
  productos: { productoId: number; cantidad: number }[];
}