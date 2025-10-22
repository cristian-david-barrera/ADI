import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { boletaService } from '../../services/boletaService';
import { TIPOS_INFRACCION } from '../../types/boleta';
import { useInfraccionMontos } from '../../hooks/useInfraccionMontos';
import styles from './CreateBoletaForm.module.css';

interface CreateBoletaFormProps {
  onSuccess: (boleta: any) => void;
  onCancel: () => void;
}

interface FormData {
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

export function CreateBoletaForm({ onSuccess, onCancel }: CreateBoletaFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isGeneratingNumber, setIsGeneratingNumber] = useState(true);
  const [montoUpdated, setMontoUpdated] = useState(false);
  const { getMonto, montos, version } = useInfraccionMontos();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch
  } = useForm<FormData>({
    defaultValues: {
      estado: 'pendiente',
      fecha_emision: new Date().toISOString().split('T')[0],
      fecha_vencimiento: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    }
  });

  const watchedTipoInfraccion = watch('tipo_infraccion');

  // Generar número de boleta automáticamente al abrir el modal
  useEffect(() => {
    const generateInitialNumber = () => {
      setIsGeneratingNumber(true);
      
      // Generar número localmente para evitar problemas de API
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');
      const timestamp = Date.now();
      const randomSuffix = Math.floor(Math.random() * 1000);
      const sequence = String((timestamp % 10000) + randomSuffix).padStart(4, '0');
      const numero = `${year}${month}${day}-${sequence}`;
      
      setValue('numero_boleta', numero);
      setIsGeneratingNumber(false);
    };

    generateInitialNumber();
  }, [setValue]);

  // Función para regenerar número manualmente
  const generateBoletaNumber = () => {
    setIsGeneratingNumber(true);
    
    // Generar número localmente
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 1000);
    const sequence = String((timestamp % 10000) + randomSuffix).padStart(4, '0');
    const numero = `${year}${month}${day}-${sequence}`;
    
    setValue('numero_boleta', numero);
    setIsGeneratingNumber(false);
  };

  // Establecer monto según tipo de infracción
  const setMontoByTipo = (tipo: string) => {
    const monto = getMonto(tipo);
    setValue('monto', monto);
  };

  // Actualizar monto cuando cambien los montos configurados
  useEffect(() => {
    const tipoActual = watch('tipo_infraccion');
    if (tipoActual) {
      const monto = getMonto(tipoActual);
      setValue('monto', monto);
      setMontoUpdated(true);
      // Quitar el indicador después de 2 segundos
      setTimeout(() => setMontoUpdated(false), 2000);
    }
  }, [version, getMonto, setValue, watch]); // Usar version en lugar de montos

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const boleta = await boletaService.createBoleta(data);
      onSuccess(boleta);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Error al crear la boleta');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2>📄 Crear Nueva Boleta</h2>
          <button onClick={onCancel} className={styles.closeButton}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className={styles.form} role="form" aria-label="Formulario crear boleta">
          {error && (
            <div className={styles.errorMessage}>
              ❌ {error}
            </div>
          )}

          <div className={styles.formGrid}>
            {/* Número de boleta */}
            <div className={styles.formGroup}>
              <label htmlFor="numero_boleta">Número de Boleta *</label>
              <div className={styles.inputGroup}>
                <input
                  type="text"
                  id="numero_boleta"
                  {...register('numero_boleta', { 
                    required: 'El número de boleta es requerido' 
                  })}
                  className={errors.numero_boleta ? styles.error : ''}
                  placeholder={isGeneratingNumber ? "Generando número..." : "Ej: 20241201-0001"}
                  disabled={isGeneratingNumber}
                />
                <button
                  type="button"
                  onClick={generateBoletaNumber}
                  className={styles.generateButton}
                  disabled={isGeneratingNumber}
                  aria-label="Regenerar"
                >
                  {isGeneratingNumber ? '⏳' : '🔄'} {isGeneratingNumber ? 'Generando...' : 'Regenerar'}
                </button>
              </div>
              {errors.numero_boleta && (
                <span className={styles.errorText}>{errors.numero_boleta.message}</span>
              )}
            </div>

            {/* Fechas */}
            <div className={styles.formGroup}>
              <label htmlFor="fecha_emision">Fecha de Emisión *</label>
              <input
                type="date"
                id="fecha_emision"
                {...register('fecha_emision', { 
                  required: 'La fecha de emisión es requerida' 
                })}
                className={errors.fecha_emision ? styles.error : ''}
                required
              />
              {errors.fecha_emision && (
                <span className={styles.errorText}>{errors.fecha_emision.message}</span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="fecha_vencimiento">Fecha de Vencimiento *</label>
              <input
                type="date"
                id="fecha_vencimiento"
                {...register('fecha_vencimiento', { 
                  required: 'La fecha de vencimiento es requerida' 
                })}
                className={errors.fecha_vencimiento ? styles.error : ''}
                required
              />
              {errors.fecha_vencimiento && (
                <span className={styles.errorText}>{errors.fecha_vencimiento.message}</span>
              )}
            </div>

            {/* Datos del infractor */}
            <div className={styles.formGroup}>
              <label htmlFor="dni_infractor">DNI del Infractor *</label>
              <input
                type="number"
                id="dni_infractor"
                {...register('dni_infractor', { 
                  required: 'El DNI es requerido',
                  min: { value: 1000000, message: 'DNI inválido' }
                })}
                className={errors.dni_infractor ? styles.error : ''}
                placeholder="12345678"
                required
              />
              {errors.dni_infractor && (
                <span className={styles.errorText}>{errors.dni_infractor.message}</span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="nombre_infractor">Nombre *</label>
              <input
                type="text"
                id="nombre_infractor"
                {...register('nombre_infractor', { 
                  required: 'El nombre es requerido',
                  minLength: { value: 2, message: 'Mínimo 2 caracteres' }
                })}
                className={errors.nombre_infractor ? styles.error : ''}
                placeholder="Juan"
                required
              />
              {errors.nombre_infractor && (
                <span className={styles.errorText}>{errors.nombre_infractor.message}</span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="apellido_infractor">Apellido *</label>
              <input
                type="text"
                id="apellido_infractor"
                {...register('apellido_infractor', { 
                  required: 'El apellido es requerido',
                  minLength: { value: 2, message: 'Mínimo 2 caracteres' }
                })}
                className={errors.apellido_infractor ? styles.error : ''}
                placeholder="Pérez"
                required
              />
              {errors.apellido_infractor && (
                <span className={styles.errorText}>{errors.apellido_infractor.message}</span>
              )}
            </div>

            {/* Tipo de infracción */}
            <div className={styles.formGroup}>
              <label htmlFor="tipo_infraccion">Tipo de Infracción *</label>
              <select
                id="tipo_infraccion"
                {...register('tipo_infraccion', { 
                  required: 'El tipo de infracción es requerido' 
                })}
                className={errors.tipo_infraccion ? styles.error : ''}
                onChange={(e) => {
                  setMontoByTipo(e.target.value);
                  register('tipo_infraccion').onChange(e);
                }}
                required
              >
                <option value="">Seleccionar tipo...</option>
                {TIPOS_INFRACCION.map((tipo) => (
                  <option key={tipo} value={tipo}>
                    {tipo}
                  </option>
                ))}
              </select>
              {errors.tipo_infraccion && (
                <span className={styles.errorText}>{errors.tipo_infraccion.message}</span>
              )}
            </div>

            {/* Monto */}
            <div className={styles.formGroup}>
              <label htmlFor="monto">Monto ($) *</label>
              <div className={styles.montoContainer}>
                <input
                  type="number"
                  id="monto"
                  {...register('monto', { 
                    required: 'El monto es requerido',
                    min: { value: 1, message: 'El monto debe ser mayor a 0' }
                  })}
                  className={`${errors.monto ? styles.error : ''} ${montoUpdated ? styles.montoUpdated : ''}`}
                  placeholder="5000"
                  step="0.01"
                  required
                />
                {montoUpdated && (
                  <span className={styles.updateIndicator}>
                    ✅ Actualizado
                  </span>
                )}
              </div>
              {errors.monto && (
                <span className={styles.errorText}>{errors.monto.message}</span>
              )}
            </div>

            {/* Agente emisor */}
            <div className={styles.formGroup}>
              <label htmlFor="agente_emisor">Agente Emisor *</label>
              <input
                type="text"
                id="agente_emisor"
                {...register('agente_emisor', { 
                  required: 'El agente emisor es requerido' 
                })}
                className={errors.agente_emisor ? styles.error : ''}
                placeholder="Inspector Municipal"
                required
              />
              {errors.agente_emisor && (
                <span className={styles.errorText}>{errors.agente_emisor.message}</span>
              )}
            </div>

            {/* Lugar */}
            <div className={styles.formGroup}>
              <label htmlFor="lugar">Lugar *</label>
              <input
                type="text"
                id="lugar"
                {...register('lugar', { 
                  required: 'El lugar es requerido' 
                })}
                className={errors.lugar ? styles.error : ''}
                placeholder="Av. Principal 123"
                required
              />
              {errors.lugar && (
                <span className={styles.errorText}>{errors.lugar.message}</span>
              )}
            </div>
          </div>

          {/* Descripción */}
          <div className={styles.formGroup}>
            <label htmlFor="descripcion">Descripción de la Infracción *</label>
            <textarea
              id="descripcion"
              {...register('descripcion', { 
                required: 'La descripción es requerida',
                minLength: { value: 10, message: 'Mínimo 10 caracteres' }
              })}
              className={errors.descripcion ? styles.error : ''}
              placeholder="Detalle de la infracción cometida..."
              rows={3}
            />
            {errors.descripcion && (
              <span className={styles.errorText}>{errors.descripcion.message}</span>
            )}
          </div>

          {/* Observaciones */}
          <div className={styles.formGroup}>
            <label htmlFor="observaciones">Observaciones</label>
            <textarea
              id="observaciones"
              {...register('observaciones')}
              placeholder="Observaciones adicionales (opcional)..."
              rows={2}
            />
          </div>

          {/* Botones */}
          <div className={styles.buttonGroup}>
            <button
              type="button"
              onClick={onCancel}
              className={styles.cancelButton}
              disabled={isLoading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={styles.submitButton}
              disabled={isLoading}
            >
              {isLoading ? '⏳ Creando...' : '✅ Crear Boleta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
