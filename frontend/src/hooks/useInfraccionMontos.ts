import { useState, useEffect, useCallback, useRef } from 'react';

export interface InfraccionMonto {
  tipo: string;
  monto: number;
}

// Montos por defecto
const montosDefault: { [key: string]: number } = {
  'Exceso de velocidad': 5000,
  'Estacionamiento indebido': 2000,
  'No respetar semáforo': 8000,
  'Conducir sin cinturón': 3000,
  'Uso de celular al conducir': 6000,
  'No respetar señal de pare': 4000,
  'Conducir sin licencia': 15000,
  'Vehículo en mal estado': 3000,
  'Carga excesiva': 10000,
  'Otro': 5000
};

export function useInfraccionMontos() {
  const [montos, setMontos] = useState<{ [key: string]: number }>({});
  const [version, setVersion] = useState(0); // Para forzar re-renders

  // Cargar montos al inicializar
  useEffect(() => {
    const cargarMontos = () => {
      const montosGuardados = localStorage.getItem('infraccionMontos');
      if (montosGuardados) {
        try {
          const parsedMontos = JSON.parse(montosGuardados);
          // Convertir array a objeto
          const montosObj = parsedMontos.reduce((acc: { [key: string]: number }, item: InfraccionMonto) => {
            acc[item.tipo] = item.monto;
            return acc;
          }, {});
          setMontos(montosObj);
        } catch {
          setMontos(montosDefault);
        }
      } else {
        setMontos(montosDefault);
      }
    };
    
    cargarMontos();
  }, []);

  // Escuchar cambios en localStorage
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'infraccionMontos' && e.newValue) {
        try {
          const parsedMontos = JSON.parse(e.newValue);
          const montosObj = parsedMontos.reduce((acc: { [key: string]: number }, item: InfraccionMonto) => {
            acc[item.tipo] = item.monto;
            return acc;
          }, {});
          setMontos(montosObj);
          setVersion(prev => prev + 1);
        } catch (error) {
          // Error al procesar cambio en localStorage
        }
      }
    };

    globalThis.addEventListener('storage', handleStorageChange);
    return () => globalThis.removeEventListener('storage', handleStorageChange);
  }, []);

  // Obtener monto para un tipo específico
  const getMonto = (tipo: string): number => {
    const monto = montos[tipo] || montosDefault[tipo] || 5000;
    return monto;
  };

  // Actualizar montos
  const updateMontos = useCallback((nuevosMontos: InfraccionMonto[]) => {
    const montosObj = nuevosMontos.reduce((acc, item) => {
      acc[item.tipo] = item.monto;
      return acc;
    }, {} as { [key: string]: number });

    setMontos(montosObj);
    localStorage.setItem('infraccionMontos', JSON.stringify(nuevosMontos));
  }, []);

  // Actualizar un monto específico
  const updateMonto = useCallback((tipo: string, monto: number) => {
    setMontos(prevMontos => {
      const nuevosMontos = { ...prevMontos, [tipo]: monto };
      
      // Convertir a array para guardar en localStorage
      const montosArray = Object.entries(nuevosMontos).map(([tipo, monto]) => ({
        tipo,
        monto
      }));
      localStorage.setItem('infraccionMontos', JSON.stringify(montosArray));
      
      return nuevosMontos;
    });
    setVersion(prev => prev + 1); // Incrementar versión para forzar re-render
  }, []);

  // Restaurar montos por defecto
  const resetMontos = () => {
    setMontos(montosDefault);
    localStorage.removeItem('infraccionMontos');
  };

  return {
    montos,
    version,
    getMonto,
    updateMontos,
    updateMonto,
    resetMontos
  };
}
