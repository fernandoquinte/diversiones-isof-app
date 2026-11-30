export interface LoginResponse {
  token: string;
  expira: string;
  nombre: string;
  rol: string;
}

export interface EntregaProxima {
  reservacionId: number;
  cliente: string;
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