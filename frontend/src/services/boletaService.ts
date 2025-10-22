import type { 
  Boleta, 
  BoletaCreate, 
  BoletaUpdate, 
  BoletaResponse, 
  BoletaStats, 
  BoletaFilters 
} from '../types/boleta';
import api from './apiClient';

export const boletaService = {
  // Obtener todas las boletas con filtros
  async getAllBoletas(filters: BoletaFilters = {}): Promise<BoletaResponse> {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    const response = await api.get(`/boletas?${params.toString()}`);
    return response.data;
  },

  // Alias usado por tests: getBoletas
  async getBoletas(filters: BoletaFilters = {}): Promise<BoletaResponse> {
    return this.getAllBoletas(filters);
  },

  // Obtener boleta por ID
  async getBoletaById(id: number): Promise<Boleta> {
    const response = await api.get(`/boletas/${id}`);
    return response.data;
  },

  // Crear nueva boleta
  async createBoleta(boleta: BoletaCreate): Promise<Boleta> {
    const response = await api.post('/boletas', boleta);
    return response.data.boleta;
  },

  // Actualizar boleta
  async updateBoleta(id: number, boleta: BoletaUpdate): Promise<Boleta> {
    const response = await api.put(`/boletas/${id}`, boleta);
    return response.data.boleta;
  },

  // Eliminar boleta (anular)
  async deleteBoleta(id: number): Promise<Boleta> {
    const response = await api.delete(`/boletas/${id}`);
    return response.data.boleta;
  },

  // Obtener estadísticas
  async getBoletaStats(): Promise<BoletaStats> {
    const response = await api.get('/boletas/stats');
    return response.data;
  },

  // Marcar boleta como pagada
  async markAsPaid(id: number, monto_pagado: number): Promise<Boleta> {
    const response = await api.patch(`/boletas/${id}/pay`, { monto_pagado });
    return response.data.boleta;
  },

  // Generar número de boleta único
  async generateBoletaNumber(): Promise<string> {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    
    // Generar un número único basado en timestamp para evitar duplicados
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 1000);
    const sequence = String((timestamp % 10000) + randomSuffix).padStart(4, '0');
    
    return `${year}${month}${day}-${sequence}`;
  }
};
