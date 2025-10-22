import { useState, useEffect } from 'react';
import { TIPOS_INFRACCION } from '../../types/boleta';
import { useInfraccionMontos } from '../../hooks/useInfraccionMontos';
import { useAuth } from '../../context/AuthContext';
import styles from './InfraccionMontoModal.module.css';

interface InfraccionMonto {
  tipo: string;
  monto: number;
}

interface InfraccionMontoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (montos: InfraccionMonto[]) => void;
}

export function InfraccionMontoModal({ isOpen, onClose, onSave }: InfraccionMontoModalProps) {
  const { user } = useAuth();
  const [montos, setMontos] = useState<InfraccionMonto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirmMessage, setShowConfirmMessage] = useState(false);
  const [lastModifiedTipo, setLastModifiedTipo] = useState<string>('');
  const { updateMonto } = useInfraccionMontos();

  // Verificar permisos de administrador
  if (user?.rol !== 'admin') {
    return null;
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

  useEffect(() => {
    if (isOpen) {
      // Cargar montos guardados o usar los por defecto
      const montosGuardados = localStorage.getItem('infraccionMontos');
      if (montosGuardados) {
        try {
          setMontos(JSON.parse(montosGuardados));
        } catch {
          // Si hay error, usar montos por defecto
          setMontos(TIPOS_INFRACCION.map(tipo => ({
            tipo,
            monto: montosDefault[tipo] || 5000
          })));
        }
      } else {
        // Usar montos por defecto
        setMontos(TIPOS_INFRACCION.map(tipo => ({
          tipo,
          monto: montosDefault[tipo] || 5000
        })));
      }
    }
  }, [isOpen]);


  const handleMontoChange = (tipo: string, nuevoMonto: number) => {
    setMontos(prev => prev.map(item => 
      item.tipo === tipo ? { ...item, monto: nuevoMonto } : item
    ));
    // Actualizar en tiempo real
    updateMonto(tipo, nuevoMonto);
  };

  const handleMontoBlur = (tipo: string, monto: number) => {
    // Validar que el monto sea válido
    if (monto < 0) {
      handleMontoChange(tipo, 0);
    }
  };

  const handleSave = () => {
    setIsLoading(true);
    
    // Guardar en localStorage
    localStorage.setItem('infraccionMontos', JSON.stringify(montos));
    
    // Mostrar mensaje de confirmación
    setShowConfirmMessage(true);
    setLastModifiedTipo('todos los montos');
    
    // Ocultar mensaje después de 2 segundos y cerrar modal
    setTimeout(() => {
      setShowConfirmMessage(false);
      setIsLoading(false);
      onSave(montos);
      onClose();
    }, 2000);
  };

  const handleReset = () => {
    setMontos(TIPOS_INFRACCION.map(tipo => ({
      tipo,
      monto: montosDefault[tipo] || 5000
    })));
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2>💰 Configurar Montos de Infracciones</h2>
          <button onClick={onClose} className={styles.closeButton}>
            ✕
          </button>
        </div>

        <div className={styles.content}>
          <div className={styles.description}>
            <p>Configura los montos para cada tipo de infracción. Los cambios se aplican automáticamente en tiempo real.</p>
            <div className={styles.liveIndicator}>
              <span className={styles.liveDot}></span>
              <span>Cambios en tiempo real</span>
            </div>
            
            {/* Mensaje de confirmación */}
            {showConfirmMessage && (
              <div className={styles.confirmMessage}>
                <span className={styles.confirmIcon}>✅</span>
                <span>¡Cambios guardados exitosamente! <strong>{lastModifiedTipo}</strong> han sido actualizados.</span>
              </div>
            )}
          </div>

          <div className={styles.montosList}>
            {montos.map((infraccion) => (
              <div key={infraccion.tipo} className={styles.montoItem}>
                <div className={styles.tipoInfraccion}>
                  <span className={styles.tipoLabel}>{infraccion.tipo}</span>
                </div>
                <div className={styles.montoInput}>
                  <span className={styles.currencySymbol}>$</span>
                  <input
                    type="number"
                    value={infraccion.monto}
                    onChange={(e) => handleMontoChange(infraccion.tipo, Number(e.target.value))}
                    onBlur={(e) => handleMontoBlur(infraccion.tipo, Number(e.target.value))}
                    min="0"
                    step="100"
                    className={styles.montoField}
                    placeholder="0"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.footer}>
          <button
            onClick={handleReset}
            className={styles.resetButton}
            disabled={isLoading}
          >
            🔄 Restaurar Valores por Defecto
          </button>
          
          <div className={styles.actionButtons}>
            <button
              onClick={onClose}
              className={styles.cancelButton}
              disabled={isLoading}
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              className={styles.saveButton}
              disabled={isLoading}
            >
              {isLoading ? '⏳ Guardando...' : '✅ Confirmar Cambios'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
