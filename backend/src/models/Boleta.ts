export interface Boleta {
  id: number;
  numero_boleta: string;
  fecha_emision: Date;
  fecha_vencimiento: Date;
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
  fecha_pago?: Date;
  monto_pagado?: number;
  usuario_creador: number;
  fecha_creacion: Date;
  fecha_modificacion?: Date;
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

export interface BoletaResponse {
  id: number;
  numero_boleta: string;
  fecha_emision: Date;
  fecha_vencimiento: Date;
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
  fecha_pago?: Date;
  monto_pagado?: number;
  usuario_creador: number;
  fecha_creacion: Date;
  fecha_modificacion?: Date;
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
}

