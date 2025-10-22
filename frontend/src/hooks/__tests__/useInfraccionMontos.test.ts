import { renderHook, act } from '@testing-library/react'
import { useInfraccionMontos } from '../useInfraccionMontos'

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

describe('useInfraccionMontos', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockLocalStorage.getItem.mockReturnValue(null)
  })

  describe('Unit Tests - Funcionalidad básica', () => {
    test('should return default montos when no localStorage data', () => {
      const { result } = renderHook(() => useInfraccionMontos())
      
      expect(result.current.getMonto('Exceso de velocidad')).toBe(5000)
      expect(result.current.getMonto('Estacionamiento indebido')).toBe(2000)
      expect(result.current.getMonto('No respetar semáforo')).toBe(8000)
    })

    test('should return default monto for unknown tipo', () => {
      const { result } = renderHook(() => useInfraccionMontos())
      
      expect(result.current.getMonto('Tipo desconocido')).toBe(5000)
    })

    test('should load montos from localStorage', () => {
      const mockMontos = [
        { tipo: 'Exceso de velocidad', monto: 6000 },
        { tipo: 'Estacionamiento indebido', monto: 3000 }
      ]
      
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(mockMontos))
      
      const { result } = renderHook(() => useInfraccionMontos())
      
      expect(result.current.getMonto('Exceso de velocidad')).toBe(6000)
      expect(result.current.getMonto('Estacionamiento indebido')).toBe(3000)
    })

    test('should update monto and save to localStorage', () => {
      const { result } = renderHook(() => useInfraccionMontos())
      
      act(() => {
        result.current.updateMonto('Exceso de velocidad', 7000)
      })
      
      expect(result.current.getMonto('Exceso de velocidad')).toBe(7000)
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
        'infraccionMontos',
        expect.stringContaining('"tipo":"Exceso de velocidad","monto":7000')
      )
    })

    test('should reset montos to default', () => {
      const { result } = renderHook(() => useInfraccionMontos())
      
      // First update a monto
      act(() => {
        result.current.updateMonto('Exceso de velocidad', 7000)
      })
      
      expect(result.current.getMonto('Exceso de velocidad')).toBe(7000)
      
      // Then reset
      act(() => {
        result.current.resetMontos()
      })
      
      expect(result.current.getMonto('Exceso de velocidad')).toBe(5000)
      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('infraccionMontos')
    })

    test('should handle localStorage parse errors gracefully', () => {
      mockLocalStorage.getItem.mockReturnValue('invalid json')
      
      const { result } = renderHook(() => useInfraccionMontos())
      
      // Should fallback to default values
      expect(result.current.getMonto('Exceso de velocidad')).toBe(5000)
    })
  })

  describe('Integration Tests - Flujos completos', () => {
    test('should maintain state consistency across multiple updates', () => {
      const { result } = renderHook(() => useInfraccionMontos())
      
      act(() => {
        result.current.updateMonto('Exceso de velocidad', 6000)
        result.current.updateMonto('Estacionamiento indebido', 2500)
        result.current.updateMonto('No respetar semáforo', 9000)
      })
      
      expect(result.current.getMonto('Exceso de velocidad')).toBe(6000)
      expect(result.current.getMonto('Estacionamiento indebido')).toBe(2500)
      expect(result.current.getMonto('No respetar semáforo')).toBe(9000)
      
      // Verify localStorage was called for each update
      expect(mockLocalStorage.setItem).toHaveBeenCalledTimes(3)
    })

    test('should handle rapid successive updates', () => {
      const { result } = renderHook(() => useInfraccionMontos())
      
      act(() => {
        for (let i = 0; i < 10; i++) {
          result.current.updateMonto('Exceso de velocidad', 5000 + i * 100)
        }
      })
      
      expect(result.current.getMonto('Exceso de velocidad')).toBe(5900)
    })
  })
})


