import { render, screen } from '@testing-library/react'
import { InfraccionMontoModal } from '../InfraccionMontoModal'
import { AuthProvider } from '../../../context/AuthContext'

// Mock del AuthContext
const mockAuthContext = {
  user: null,
  token: null,
  login: vi.fn(),
  logout: vi.fn(),
  isLoading: false,
  isAuthenticated: false,
}

vi.mock('../../../context/AuthContext', () => ({
  useAuth: () => mockAuthContext,
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
}))

describe('InfraccionMontoModal - Security Tests', () => {
  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
    onSave: vi.fn(),
  }

  describe('Access Control Tests', () => {
    test('should not render for non-admin users', () => {
      // Usuario con rol 'user'
      mockAuthContext.user = {
        id: 1,
        nombre: 'Juan',
        apellido: 'Pérez',
        usuario: 'jperez',
        dni: 12345678,
        fecha: '2024-01-01',
        estado: 'activo',
        rol: 'user',
        domicilio: 'Calle 123',
        activo: true,
      }

      const { container } = render(
        <InfraccionMontoModal {...defaultProps} />
      )

      // El modal no debería renderizarse (retorna null)
      expect(container.firstChild).toBeNull()
    })

    test('should not render for users without role', () => {
      // Usuario sin rol definido
      mockAuthContext.user = {
        id: 1,
        nombre: 'Juan',
        apellido: 'Pérez',
        usuario: 'jperez',
        dni: 12345678,
        fecha: '2024-01-01',
        estado: 'activo',
        rol: '',
        domicilio: 'Calle 123',
        activo: true,
      }

      const { container } = render(
        <InfraccionMontoModal {...defaultProps} />
      )

      expect(container.firstChild).toBeNull()
    })

    test('should not render for null user', () => {
      mockAuthContext.user = null

      const { container } = render(
        <InfraccionMontoModal {...defaultProps} />
      )

      expect(container.firstChild).toBeNull()
    })

    test('should render for admin users', () => {
      // Usuario con rol 'admin'
      mockAuthContext.user = {
        id: 1,
        nombre: 'Admin',
        apellido: 'User',
        usuario: 'admin',
        dni: 87654321,
        fecha: '2024-01-01',
        estado: 'activo',
        rol: 'admin',
        domicilio: 'Calle Admin',
        activo: true,
      }

      render(<InfraccionMontoModal {...defaultProps} />)

      // El modal debería renderizarse
      expect(screen.getByText('💰 Configurar Montos de Infracciones')).toBeInTheDocument()
      expect(screen.getByText('Exceso de velocidad')).toBeInTheDocument()
    })

    test('should render for admin users with different case', () => {
      // Usuario con rol 'ADMIN' (mayúsculas)
      mockAuthContext.user = {
        id: 1,
        nombre: 'Admin',
        apellido: 'User',
        usuario: 'admin',
        dni: 87654321,
        fecha: '2024-01-01',
        estado: 'activo',
        rol: 'ADMIN',
        domicilio: 'Calle Admin',
        activo: true,
      }

      const { container } = render(
        <InfraccionMontoModal {...defaultProps} />
      )

      // No debería renderizarse porque la comparación es estricta
      expect(container.firstChild).toBeNull()
    })
  })

  describe('Data Protection Tests', () => {
    test('should not expose sensitive data to non-admin users', () => {
      mockAuthContext.user = {
        id: 1,
        nombre: 'Juan',
        apellido: 'Pérez',
        usuario: 'jperez',
        dni: 12345678,
        fecha: '2024-01-01',
        estado: 'activo',
        rol: 'user',
        domicilio: 'Calle 123',
        activo: true,
      }

      const { container } = render(
        <InfraccionMontoModal {...defaultProps} />
      )

      // No debería haber ningún contenido del modal
      expect(container.firstChild).toBeNull()
      expect(screen.queryByText('Configurar Montos')).not.toBeInTheDocument()
      expect(screen.queryByText('Exceso de velocidad')).not.toBeInTheDocument()
    })
  })

  describe('Authorization Boundary Tests', () => {
    test('should handle undefined user gracefully', () => {
      mockAuthContext.user = undefined as any

      const { container } = render(
        <InfraccionMontoModal {...defaultProps} />
      )

      expect(container.firstChild).toBeNull()
    })

    test('should handle user with null role', () => {
      mockAuthContext.user = {
        id: 1,
        nombre: 'Juan',
        apellido: 'Pérez',
        usuario: 'jperez',
        dni: 12345678,
        fecha: '2024-01-01',
        estado: 'activo',
        rol: null as any,
        domicilio: 'Calle 123',
        activo: true,
      }

      const { container } = render(
        <InfraccionMontoModal {...defaultProps} />
      )

      expect(container.firstChild).toBeNull()
    })
  })
})


