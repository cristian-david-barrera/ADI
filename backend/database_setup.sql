-- Script para crear tablas necesarias
-- Ejecutar este script en PostgreSQL

-- =========================
-- Tabla de usuarios (autenticación)
-- =========================
CREATE TABLE IF NOT EXISTS public.usuario (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    usuario VARCHAR(100) UNIQUE NOT NULL,
    clave VARCHAR(200) NOT NULL,
    dni INTEGER NOT NULL,
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    estado VARCHAR(20) NOT NULL DEFAULT 'activo',
    rol VARCHAR(20) NOT NULL DEFAULT 'user',
    domicilio VARCHAR(200) NOT NULL DEFAULT '',
    activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX IF NOT EXISTS idx_usuario_usuario ON public.usuario(usuario);
CREATE INDEX IF NOT EXISTS idx_usuario_dni ON public.usuario(dni);
CREATE INDEX IF NOT EXISTS idx_usuario_rol ON public.usuario(rol);

-- =========================
-- Tabla de boletas
-- =========================
CREATE TABLE IF NOT EXISTS public.boletas (
    id SERIAL PRIMARY KEY,
    numero_boleta VARCHAR(50) UNIQUE NOT NULL,
    fecha_emision DATE NOT NULL,
    fecha_vencimiento DATE NOT NULL,
    dni_infractor INTEGER NOT NULL,
    nombre_infractor VARCHAR(100) NOT NULL,
    apellido_infractor VARCHAR(100) NOT NULL,
    tipo_infraccion VARCHAR(100) NOT NULL,
    descripcion TEXT NOT NULL,
    monto DECIMAL(10,2) NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'pagada', 'vencida', 'anulada')),
    agente_emisor VARCHAR(100) NOT NULL,
    lugar VARCHAR(200) NOT NULL,
    observaciones TEXT,
    fecha_pago DATE,
    monto_pagado DECIMAL(10,2),
    usuario_creador INTEGER NOT NULL REFERENCES public.usuario(id),
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion TIMESTAMP
);

-- Índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_boletas_numero ON public.boletas(numero_boleta);
CREATE INDEX IF NOT EXISTS idx_boletas_dni ON public.boletas(dni_infractor);
CREATE INDEX IF NOT EXISTS idx_boletas_estado ON public.boletas(estado);
CREATE INDEX IF NOT EXISTS idx_boletas_fecha_emision ON public.boletas(fecha_emision);
CREATE INDEX IF NOT EXISTS idx_boletas_tipo_infraccion ON public.boletas(tipo_infraccion);
CREATE INDEX IF NOT EXISTS idx_boletas_usuario_creador ON public.boletas(usuario_creador);

-- Comentarios en la tabla
COMMENT ON TABLE public.boletas IS 'Tabla para almacenar las boletas de infracción del sistema';
COMMENT ON COLUMN public.boletas.numero_boleta IS 'Número único de la boleta (formato: YYYYMMDD-NNNN)';
COMMENT ON COLUMN public.boletas.estado IS 'Estado de la boleta: pendiente, pagada, vencida, anulada';
COMMENT ON COLUMN public.boletas.monto IS 'Monto de la multa en pesos argentinos';
COMMENT ON COLUMN public.boletas.monto_pagado IS 'Monto efectivamente pagado (puede ser diferente al monto original)';

-- Datos de ejemplo (opcional - descomentar si se desean datos de prueba)
/*
INSERT INTO public.boletas (
    numero_boleta, fecha_emision, fecha_vencimiento, dni_infractor,
    nombre_infractor, apellido_infractor, tipo_infraccion, descripcion,
    monto, estado, agente_emisor, lugar, usuario_creador
) VALUES 
(
    '20241201-0001', '2024-12-01', '2024-12-31', 12345678,
    'Juan', 'Pérez', 'Exceso de velocidad', 'Condujo a 80 km/h en zona de 60 km/h',
    5000, 'pendiente', 'Inspector Municipal', 'Av. Principal 123', 1
),
(
    '20241201-0002', '2024-12-01', '2024-12-31', 87654321,
    'María', 'González', 'Estacionamiento indebido', 'Estacionó en zona prohibida',
    2000, 'pagada', 'Inspector Municipal', 'Calle Secundaria 456', 1
),
(
    '20241201-0003', '2024-12-01', '2024-12-31', 11223344,
    'Carlos', 'López', 'No respetar semáforo', 'Pasó en rojo en intersección',
    8000, 'vencida', 'Inspector Municipal', 'Esquina Principal y Secundaria', 1
);
*/


