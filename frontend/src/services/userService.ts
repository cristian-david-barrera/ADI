import type { User } from '../types/auth';
import api from './apiClient';

export interface UpdateUserData {
  nombre: string;
  apellido: string;
  usuario: string;
  dni: number;
  estado: string;
  rol: string;
  domicilio: string;
  activo: boolean;
  newPassword?: string;
}

export interface CreateUserData {
  nombre: string;
  apellido: string;
  usuario: string;
  dni: number;
  estado: string;
  rol: string;
  domicilio: string;
  activo: boolean;
  password: string;
}

export interface ChangePasswordData {
  currentPassword?: string;
  newPassword: string;
}

export const userService = {
  async getAllUsers(): Promise<User[]> {
    const response = await api.get<User[]>('/users');
    return response.data;
  },

  async createUser(userData: CreateUserData): Promise<{ message: string; user: User }> {
    const response = await api.post('/users', userData);
    return response.data;
  },

  async updateUser(id: number, userData: Partial<UpdateUserData>): Promise<{ message: string; user: User }> {
    const response = await api.put(`/users/${id}`, userData);
    return response.data;
  },

  async changePassword(id: number, passwordData: ChangePasswordData): Promise<{ message: string }> {
    const response = await api.put(`/users/${id}/change-password`, passwordData);
    return response.data;
  }
};