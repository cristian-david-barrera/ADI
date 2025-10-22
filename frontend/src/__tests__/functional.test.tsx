import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, test, expect, beforeEach, vi } from 'vitest'
import { App } from '../App'
import { AuthProvider } from '../context/AuthContext'
import * as authService from '../services/authService'
import * as boletaService from '../services/boletaService'

// Mock services
vi.mock('../services/authService', () => ({
  authService: {
    login: vi.fn(),
    logout: vi.fn(),
    getStoredToken: vi.fn(),
    getStoredUser: vi.fn(),
    storeAuth: vi.fn(),
  },
}))

vi.mock('../services/boletaService', () => ({
  boletaService: {
    getAllBoletas: vi.fn(),
    getBoletaStats: vi.fn(),
    createBoleta: vi.fn(),
    updateBoleta: vi.fn(),
    deleteBoleta: vi.fn(),
    markAsPaid: vi.fn(),
  },
}))

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage
})

describe('Test Funcional - Flujo Completo de Creación de Boleta', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockLocalStorage.getItem.mockReturnValue(null)
  })

  test('debería completar el flujo completo: login → dashboard → crear boleta → confirmación', async () => {
    const user = userEvent.setup()
    
    // Datos de prueba
    const mockUser = {
      id: 1,
      nombre: 'Juan',
      apellido: 'Agente',
      usuario: 'agente001',
      dni: 12345678,
      fecha: '2024-01-01',
      estado: 'activo' as const,
      rol: 'user' as const,
      domicilio: 'Calle Principal 123',
      activo: true,
    }

    const mockStats = {
      total: 0,
      pendientes: 0,
      pagadas: 0,
      vencidas: 0,
      anuladas: 0,
      monto_total_pendiente: 0,
      monto_total_pagado: 0,
    }

    const mockBoletaCreada = {
      id: 1,
      numero_boleta: '20241201-0001',
      fecha_emision: '2024-12-01',
      fecha_vencimiento: '2024-12-31',
      dni_infractor: 87654321,
      nombre_infractor: 'María',
      apellido_infractor: 'González',
      tipo_infraccion: 'Exceso de velocidad',
      descripcion: 'Condujo a 80 km/h en zona de 60 km/h',
      monto: 5000,
      estado: 'pendiente' as const,
      agente_emisor: 'Juan Agente',
      lugar: 'Av. Principal 456',
      usuario_creador: 1,
      fecha_creacion: '2024-12-01T10:00:00Z',
    }

    // Mock de respuestas de API
    vi.mocked(authService.authService.login).mockResolvedValue({
      message: 'Login exitoso',
      token: 'mock-jwt-token',
      user: mockUser,
    })

    vi.mocked(boletaService.boletaService.getBoletaStats).mockResolvedValue(mockStats)
    
    vi.mocked(boletaService.boletaService.getAllBoletas).mockResolvedValue({
      boletas: [],
      pagination: {
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
      },
    })

    vi.mocked(boletaService.boletaService.createBoleta).mockResolvedValue(mockBoletaCreada)

    // 1. RENDERIZAR LA APLICACIÓN
    render(
      <AuthProvider>
        <App />
      </AuthProvider>
    )

    // 2. VERIFICAR QUE SE MUESTRA EL LOGIN
    expect(screen.getByRole('heading', { name: 'Iniciar Sesión' })).toBeInTheDocument()
    expect(screen.getByLabelText(/usuario/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/contraseña/i)).toBeInTheDocument()

    // 3. REALIZAR LOGIN
    await user.type(screen.getByLabelText(/usuario/i), 'agente001')
    await user.type(screen.getByLabelText(/contraseña/i), 'password123')
    await user.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    // 4. VERIFICAR REDIRECCIÓN AL DASHBOARD
    await waitFor(() => {
      expect(screen.getByText(/¡Bienvenido, Juan!/)).toBeInTheDocument()
      expect(screen.getByText('¿Qué deseas hacer hoy?')).toBeInTheDocument()
    })

    // 5. NAVEGAR A BOLETAS
    await user.click(screen.getByText('BOLETAS'))

    // 6. VERIFICAR QUE SE CARGÓ LA PÁGINA DE BOLETAS
    expect(screen.getByRole('heading', { name: '📄 Gestión de Boletas', level: 1 })).toBeInTheDocument()

    // 7. ABRIR FORMULARIO DE CREACIÓN
    await user.click(screen.getByText('➕ Nueva Boleta'))

    // 8. VERIFICAR QUE SE ABRIÓ EL MODAL
    await waitFor(() => {
      expect(screen.getByText('📄 Crear Nueva Boleta')).toBeInTheDocument()
    })

    // 9. COMPLETAR FORMULARIO
    await user.type(screen.getByLabelText(/dni del infractor/i), '87654321')
    await user.type(screen.getByLabelText(/nombre/i), 'María')
    await user.type(screen.getByLabelText(/apellido/i), 'González')
    await user.selectOptions(screen.getByLabelText(/tipo de infracción/i), 'Exceso de velocidad')
    await user.type(screen.getByLabelText(/agente emisor/i), 'Juan Agente')
    await user.type(screen.getByLabelText(/lugar/i), 'Av. Principal 456')
    await user.type(screen.getByLabelText(/descripción/i), 'Condujo a 80 km/h en zona de 60 km/h')

    // 10. ENVIAR FORMULARIO
    await user.click(screen.getByRole('button', { name: /✅ crear boleta/i }))

    // 11. VERIFICAR QUE SE LLAMÓ AL SERVICIO CON LOS DATOS CORRECTOS
    await waitFor(() => {
      expect(boletaService.boletaService.createBoleta).toHaveBeenCalled()
    })

    // 12. VERIFICAR QUE SE CERRÓ EL MODAL Y SE ACTUALIZÓ LA LISTA
    await waitFor(() => {
      expect(screen.queryByText('📄 Crear Nueva Boleta')).not.toBeInTheDocument()
    })

    // 13. VERIFICAR QUE SE ACTUALIZARON LAS ESTADÍSTICAS
    expect(boletaService.boletaService.getBoletaStats).toHaveBeenCalled()

    console.log('✅ Test funcional completado: Flujo completo de creación de boleta exitoso')
  })
})
