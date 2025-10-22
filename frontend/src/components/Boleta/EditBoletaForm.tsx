import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { boletaService } from '../../services/boletaService';
import type { Boleta, BoletaUpdate } from '../../types/boleta';
import { TIPOS_INFRACCION } from '../../types/boleta';
import { useInfraccionMontos } from '../../hooks/useInfraccionMontos';
import styles from './EditBoletaForm.module.css';

interface EditBoletaFormProps {
  boleta: Boleta;
  onSuccess: (boleta: Boleta) => void;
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
  fecha_pago?: string;
  monto_pagado?: number;
}

export function EditBoletaForm({ boleta, onSuccess, onCancel }: EditBoletaFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { getMonto, montos, version } = useInfraccionMontos();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch
  } = useForm<FormData>({
    defaultValues: {
      numero_boleta: boleta.numero_boleta,
      fecha_emision: boleta.fecha_emision.split('T')[0],
      fecha_vencimiento: boleta.fecha_vencimiento.split('T')[0],
      dni_infractor: boleta.dni_infractor,
      nombre_infractor: boleta.nombre_infractor,
      apellido_infractor: boleta.apellido_infractor,
      tipo_infraccion: boleta.tipo_infraccion,
      descripcion: boleta.descripcion,
      monto: boleta.monto,
      estado: boleta.estado,
      agente_emisor: boleta.agente_emisor,
      lugar: boleta.lugar,
      observaciones: boleta.observaciones || '',
      fecha_pago: boleta.fecha_pago ? boleta.fecha_pago.split('T')[0] : '',
      monto_pagado: boleta.monto_pagado || 0
    }
  });

  const watchedEstado = watch('estado');
  const watchedTipoInfraccion = watch('tipo_infraccion');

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
    }
  }, [version, getMonto, setValue, watch]); // Usar version en lugar de montos

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setError(null);

    try {
      // Preparar datos para actualización
      const updateData: BoletaUpdate = {
        numero_boleta: data.numero_boleta,
        fecha_emision: data.fecha_emision,
        fecha_vencimiento: data.fecha_vencimiento,
        dni_infractor: data.dni_infractor,
        nombre_infractor: data.nombre_infractor,
        apellido_infractor: data.apellido_infractor,
        tipo_infraccion: data.tipo_infraccion,
        descripcion: data.descripcion,
        monto: data.monto,
        estado: data.estado,
        agente_emisor: data.agente_emisor,
        lugar: data.lugar,
        observaciones: data.observaciones || undefined
      };

      // Si está marcada como pagada, agregar datos de pago
      if (data.estado === 'pagada' && data.fecha_pago && data.monto_pagado) {
        updateData.fecha_pago = data.fecha_pago;
        updateData.monto_pagado = data.monto_pagado;
      }

      const updatedBoleta = await boletaService.updateBoleta(boleta.id, updateData);
      onSuccess(updatedBoleta);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Error al actualizar la boleta');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2>✏️ Editar Boleta #{boleta.numero_boleta}</h2>
          <button onClick={onCancel} className={styles.closeButton}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
          {error && (
            <div className={styles.errorMessage}>
              ❌ {error}
            </div>
          )}

          <div className={styles.formGrid}>
            {/* Número de boleta */}
            <div className={styles.formGroup}>
              <label htmlFor="numero_boleta">Número de Boleta *</label>
              <input
                type="text"
                id="numero_boleta"
                {...register('numero_boleta', { 
                  required: 'El número de boleta es requerido' 
                })}
                className={errors.numero_boleta ? styles.error : ''}
                placeholder="Ej: 20241201-0001"
              />
              {errors.numero_boleta && (
                <span className={styles.errorText}>{errors.numero_boleta.message}</span>
              )}
            </div>

            {/* Estado */}
            <div className={styles.formGroup}>
              <label htmlFor="estado">Estado *</label>
              <select
                id="estado"
                {...register('estado', { 
                  required: 'El estado es requerido' 
                })}
                className={errors.estado ? styles.error : ''}
              >
                <option value="pendiente">Pendiente</option>
                <option value="pagada">Pagada</option>
                <option value="vencida">Vencida</option>
                <option value="anulada">Anulada</option>
              </select>
              {errors.estado && (
                <span className={styles.errorText}>{errors.estado.message}</span>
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
              >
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
              <input
                type="number"
                id="monto"
                {...register('monto', { 
                  required: 'El monto es requerido',
                  min: { value: 1, message: 'El monto debe ser mayor a 0' }
                })}
                className={errors.monto ? styles.error : ''}
                placeholder="5000"
                step="0.01"
              />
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

          {/* Campos de pago (solo si está marcada como pagada) */}
          {watchedEstado === 'pagada' && (
            <div className={styles.paymentSection}>
              <h3>💰 Información de Pago</h3>
              <div className={styles.paymentGrid}>
                <div className={styles.formGroup}>
                  <label htmlFor="fecha_pago">Fecha de Pago</label>
                  <input
                    type="date"
                    id="fecha_pago"
                    {...register('fecha_pago')}
                    className={errors.fecha_pago ? styles.error : ''}
                  />
                  {errors.fecha_pago && (
                    <span className={styles.errorText}>{errors.fecha_pago.message}</span>
                  )}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="monto_pagado">Monto Pagado ($)</label>
                  <input
                    type="number"
                    id="monto_pagado"
                    {...register('monto_pagado', { 
                      min: { value: 0, message: 'El monto debe ser mayor o igual a 0' }
                    })}
                    className={errors.monto_pagado ? styles.error : ''}
                    placeholder="5000"
                    step="0.01"
                  />
                  {errors.monto_pagado && (
                    <span className={styles.errorText}>{errors.monto_pagado.message}</span>
                  )}
                </div>
              </div>
            </div>
          )}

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
              {isLoading ? '⏳ Actualizando...' : '✅ Actualizar Boleta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
