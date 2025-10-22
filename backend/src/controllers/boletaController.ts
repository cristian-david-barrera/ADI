import { Request, Response } from 'express';
import pool from '../config/database';
import { Boleta, BoletaCreate, BoletaUpdate, BoletaResponse, BoletaStats, BoletaFilters } from '../models/Boleta';
import { AuthRequest } from '../middleware/auth';

// Obtener todas las boletas con filtros
export const getAllBoletas = async (req: AuthRequest, res: Response) => {
  try {
    const {
      estado,
      tipo_infraccion,
      fecha_desde,
      fecha_hasta,
      dni_infractor,
      agente_emisor,
      search,
      page = 1,
      limit = 10
    } = req.query;

    let query = `
      SELECT b.*, u.nombre as creador_nombre, u.apellido as creador_apellido
      FROM public.boletas b
      LEFT JOIN public.usuario u ON b.usuario_creador = u.id
      WHERE 1=1
    `;
    
    const queryParams: any[] = [];
    let paramIndex = 1;

    // Aplicar filtros
    if (estado) {
      query += ` AND b.estado = $${paramIndex}`;
      queryParams.push(estado);
      paramIndex++;
    }

    if (tipo_infraccion) {
      query += ` AND b.tipo_infraccion = $${paramIndex}`;
      queryParams.push(tipo_infraccion);
      paramIndex++;
    }

    if (fecha_desde) {
      query += ` AND b.fecha_emision >= $${paramIndex}`;
      queryParams.push(fecha_desde);
      paramIndex++;
    }

    if (fecha_hasta) {
      query += ` AND b.fecha_emision <= $${paramIndex}`;
      queryParams.push(fecha_hasta);
      paramIndex++;
    }

    if (dni_infractor) {
      query += ` AND b.dni_infractor = $${paramIndex}`;
      queryParams.push(dni_infractor);
      paramIndex++;
    }

    if (agente_emisor) {
      query += ` AND b.agente_emisor ILIKE $${paramIndex}`;
      queryParams.push(`%${agente_emisor}%`);
      paramIndex++;
    }

    if (search) {
      query += ` AND (
        b.numero_boleta ILIKE $${paramIndex} OR
        b.nombre_infractor ILIKE $${paramIndex} OR
        b.apellido_infractor ILIKE $${paramIndex} OR
        b.descripcion ILIKE $${paramIndex}
      )`;
      queryParams.push(`%${search}%`);
      paramIndex++;
    }

    // Ordenar por fecha de emisión descendente
    query += ` ORDER BY b.fecha_emision DESC`;

    // Paginación
    const offset = (Number(page) - 1) * Number(limit);
    query += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    queryParams.push(Number(limit), offset);

    const result = await pool.query(query, queryParams);

    // Contar total de registros para paginación
    let countQuery = `
      SELECT COUNT(*) as total
      FROM public.boletas b
      WHERE 1=1
    `;
    
    const countParams: any[] = [];
    let countParamIndex = 1;

    // Aplicar los mismos filtros para el conteo
    if (estado) {
      countQuery += ` AND b.estado = $${countParamIndex}`;
      countParams.push(estado);
      countParamIndex++;
    }

    if (tipo_infraccion) {
      countQuery += ` AND b.tipo_infraccion = $${countParamIndex}`;
      countParams.push(tipo_infraccion);
      countParamIndex++;
    }

    if (fecha_desde) {
      countQuery += ` AND b.fecha_emision >= $${countParamIndex}`;
      countParams.push(fecha_desde);
      countParamIndex++;
    }

    if (fecha_hasta) {
      countQuery += ` AND b.fecha_emision <= $${countParamIndex}`;
      countParams.push(fecha_hasta);
      countParamIndex++;
    }

    if (dni_infractor) {
      countQuery += ` AND b.dni_infractor = $${countParamIndex}`;
      countParams.push(dni_infractor);
      countParamIndex++;
    }

    if (agente_emisor) {
      countQuery += ` AND b.agente_emisor ILIKE $${countParamIndex}`;
      countParams.push(`%${agente_emisor}%`);
      countParamIndex++;
    }

    if (search) {
      countQuery += ` AND (
        b.numero_boleta ILIKE $${countParamIndex} OR
        b.nombre_infractor ILIKE $${countParamIndex} OR
        b.apellido_infractor ILIKE $${countParamIndex} OR
        b.descripcion ILIKE $${countParamIndex}
      )`;
      countParams.push(`%${search}%`);
      countParamIndex++;
    }

    const countResult = await pool.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].total);

    res.json({
      boletas: result.rows,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit))
      }
    });

  } catch (error) {
    console.error('Error al obtener boletas:', error);
    res.status(500).json({ 
      message: 'Error interno del servidor' 
    });
  }
};

// Obtener una boleta por ID
export const getBoletaById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT b.*, u.nombre as creador_nombre, u.apellido as creador_apellido
       FROM public.boletas b
       LEFT JOIN public.usuario u ON b.usuario_creador = u.id
       WHERE b.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        message: 'Boleta no encontrada' 
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al obtener boleta:', error);
    res.status(500).json({ 
      message: 'Error interno del servidor' 
    });
  }
};

// Crear nueva boleta
export const createBoleta = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'No autenticado' });
    }
    const {
      numero_boleta,
      fecha_emision,
      fecha_vencimiento,
      dni_infractor,
      nombre_infractor,
      apellido_infractor,
      tipo_infraccion,
      descripcion,
      monto,
      estado,
      agente_emisor,
      lugar,
      observaciones
    }: BoletaCreate = req.body;

    const usuario_creador = req.user.id;

    // Validar campos requeridos
    if (!numero_boleta || !fecha_emision || !fecha_vencimiento || !dni_infractor || 
        !nombre_infractor || !apellido_infractor || !tipo_infraccion || 
        !descripcion || !monto || !agente_emisor || !lugar) {
      return res.status(400).json({ 
        message: 'Todos los campos son requeridos' 
      });
    }

    // Verificar que el número de boleta no exista
    const existingBoleta = await pool.query(
      'SELECT id FROM public.boletas WHERE numero_boleta = $1',
      [numero_boleta]
    );

    if (existingBoleta.rows.length > 0) {
      return res.status(400).json({ 
        message: 'El número de boleta ya existe' 
      });
    }

    // Crear boleta
    const result = await pool.query(
      `INSERT INTO public.boletas (
        numero_boleta, fecha_emision, fecha_vencimiento, dni_infractor,
        nombre_infractor, apellido_infractor, tipo_infraccion, descripcion,
        monto, estado, agente_emisor, lugar, observaciones, usuario_creador
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *`,
      [
        numero_boleta, fecha_emision, fecha_vencimiento, dni_infractor,
        nombre_infractor, apellido_infractor, tipo_infraccion, descripcion,
        monto, estado || 'pendiente', agente_emisor, lugar, observaciones, usuario_creador
      ]
    );

    res.status(201).json({
      message: 'Boleta creada correctamente',
      boleta: result.rows[0]
    });

  } catch (error) {
    console.error('Error al crear boleta:', error);
    res.status(500).json({ 
      message: 'Error interno del servidor' 
    });
  }
};

// Actualizar boleta
export const updateBoleta = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updateData: BoletaUpdate = req.body;

    // Verificar que la boleta existe
    const existingBoleta = await pool.query(
      'SELECT * FROM public.boletas WHERE id = $1',
      [id]
    );

    if (existingBoleta.rows.length === 0) {
      return res.status(404).json({ 
        message: 'Boleta no encontrada' 
      });
    }

    // Construir query dinámico
    const fields = [];
    const values = [];
    let paramIndex = 1;

    Object.entries(updateData).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      }
    });

    if (fields.length === 0) {
      return res.status(400).json({ 
        message: 'No hay campos para actualizar' 
      });
    }

    // Agregar fecha de modificación
    fields.push(`fecha_modificacion = CURRENT_TIMESTAMP`);

    values.push(id);
    const query = `
      UPDATE public.boletas 
      SET ${fields.join(', ')} 
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await pool.query(query, values);

    res.json({
      message: 'Boleta actualizada correctamente',
      boleta: result.rows[0]
    });

  } catch (error) {
    console.error('Error al actualizar boleta:', error);
    res.status(500).json({ 
      message: 'Error interno del servidor' 
    });
  }
};

// Eliminar boleta (soft delete - cambiar estado a anulada)
export const deleteBoleta = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'UPDATE public.boletas SET estado = $1, fecha_modificacion = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      ['anulada', id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        message: 'Boleta no encontrada' 
      });
    }

    res.json({
      message: 'Boleta anulada correctamente',
      boleta: result.rows[0]
    });

  } catch (error) {
    console.error('Error al eliminar boleta:', error);
    res.status(500).json({ 
      message: 'Error interno del servidor' 
    });
  }
};

// Obtener estadísticas de boletas
export const getBoletaStats = async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN estado = 'pendiente' THEN 1 END) as pendientes,
        COUNT(CASE WHEN estado = 'pagada' THEN 1 END) as pagadas,
        COUNT(CASE WHEN estado = 'vencida' THEN 1 END) as vencidas,
        COUNT(CASE WHEN estado = 'anulada' THEN 1 END) as anuladas,
        COALESCE(SUM(CASE WHEN estado = 'pendiente' THEN monto ELSE 0 END), 0) as monto_total_pendiente,
        COALESCE(SUM(CASE WHEN estado = 'pagada' THEN monto ELSE 0 END), 0) as monto_total_pagado
      FROM public.boletas
    `);

    const stats = result.rows[0];

    res.json({
      total: parseInt(stats.total),
      pendientes: parseInt(stats.pendientes),
      pagadas: parseInt(stats.pagadas),
      vencidas: parseInt(stats.vencidas),
      anuladas: parseInt(stats.anuladas),
      monto_total_pendiente: parseFloat(stats.monto_total_pendiente),
      monto_total_pagado: parseFloat(stats.monto_total_pagado)
    });

  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ 
      message: 'Error interno del servidor' 
    });
  }
};

// Marcar boleta como pagada
export const markAsPaid = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { monto_pagado } = req.body;

    if (!monto_pagado || monto_pagado <= 0) {
      return res.status(400).json({ 
        message: 'El monto pagado debe ser mayor a 0' 
      });
    }

    const result = await pool.query(
      `UPDATE public.boletas 
       SET estado = 'pagada', fecha_pago = CURRENT_TIMESTAMP, monto_pagado = $1, fecha_modificacion = CURRENT_TIMESTAMP
       WHERE id = $2 
       RETURNING *`,
      [monto_pagado, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        message: 'Boleta no encontrada' 
      });
    }

    res.json({
      message: 'Boleta marcada como pagada',
      boleta: result.rows[0]
    });

  } catch (error) {
    console.error('Error al marcar boleta como pagada:', error);
    res.status(500).json({ 
      message: 'Error interno del servidor' 
    });
  }
};

