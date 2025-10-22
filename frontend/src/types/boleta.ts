export interface Boleta {
  id: number;
  numero_boleta: string;
  fecha_emision: string;
  fecha_vencimiento: string;
  dni_infractor: number;
  nombre_infractor: string;
  apellido_infractor: string;
  tipo_infraccion: string;
  descripcion: string;
  monto: number;
  estado: 'pendiente' | 'pagada' | 'vencida' | 'anulada';
  agente_emisor: string;
  lugar: string;
  observaciones?: string;
  fecha_pago?: string;
  monto_pagado?: number;
  usuario_creador: number;
  fecha_creacion: string;
  fecha_modificacion?: string;
  creador_nombre?: string;
  creador_apellido?: string;
}

export interface BoletaCreate {
  numero_boleta: string;
  fecha_emision: string;
  fecha_vencimiento: string;
  dni_infractor: number;
  nombre_infractor: string;
  apellido_infractor: string;
  tipo_infraccion: string;
  descripcion: string;
  monto: number;
  estado: 'pendiente' | 'pagada' | 'vencida' | 'anulada';
  agente_emisor: string;
  lugar: string;
  observaciones?: string;
}

export interface BoletaUpdate {
  numero_boleta?: string;
  fecha_emision?: string;
  fecha_vencimiento?: string;
  dni_infractor?: number;
  nombre_infractor?: string;
  apellido_infractor?: string;
  tipo_infraccion?: string;
  descripcion?: string;
  monto?: number;
  estado?: 'pendiente' | 'pagada' | 'vencida' | 'anulada';
  agente_emisor?: string;
  lugar?: string;
  observaciones?: string;
  fecha_pago?: string;
  monto_pagado?: number;
}

export interface BoletaStats {
  total: number;
  pendientes: number;
  pagadas: number;
  vencidas: number;
  anuladas: number;
  monto_total_pendiente: number;
  monto_total_pagado: number;
}

export interface BoletaFilters {
  estado?: string;
  tipo_infraccion?: string;
  fecha_desde?: string;
  fecha_hasta?: string;
  dni_infractor?: number;
  agente_emisor?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface BoletaResponse {
  boletas: Boleta[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiResponse<T> {
  message: string;
  data?: T;
  boleta?: T;
  user?: T;
}

export const TIPOS_INFRACCION = [
  'Exceso de velocidad',
  'Estacionamiento indebido',
  'No respetar semáforo',
  'Conducir sin cinturón',
  'Uso de celular al conducir',
  'No respetar señal de pare',
  'Conducir sin licencia',
  'Vehículo en mal estado',
  'Carga excesiva',
  'Otro'
] as const;

export const ESTADOS_BOLETA = [
  { value: 'pendiente', label: 'Pendiente', color: '#f59e0b' },
  { value: 'pagada', label: 'Pagada', color: '#10b981' },
  { value: 'vencida', label: 'Vencida', color: '#ef4444' },
  { value: 'anulada', label: 'Anulada', color: '#6b7280' }
] as const;


