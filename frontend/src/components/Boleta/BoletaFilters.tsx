import { useState } from 'react';
import type { BoletaFilters as BoletaFiltersType } from '../../types/boleta';
import { ESTADOS_BOLETA, TIPOS_INFRACCION } from '../../types/boleta';
import styles from './BoletaFilters.module.css';

interface BoletaFiltersProps {
  filters: BoletaFiltersType;
  onFiltersChange: (filters: BoletaFiltersType) => void;
}

export function BoletaFilters({ filters, onFiltersChange }: BoletaFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleFilterChange = (key: keyof BoletaFiltersType, value: string | number | undefined) => {
    const newFilters = { ...filters, [key]: value };
    onFiltersChange(newFilters);
  };

  const clearFilters = () => {
    onFiltersChange({});
  };

  const hasActiveFilters = Object.values(filters).some(value => 
    value !== undefined && value !== null && value !== ''
  );

  return (
    <div className={styles.container}>
      <div className={styles.basicFilters}>
        {/* Búsqueda general */}
        <div className={styles.searchGroup}>
          <input
            type="text"
            placeholder="Buscar por número, nombre, DNI..."
            value={filters.search || ''}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            className={styles.searchInput}
          />
        </div>

        {/* Filtros básicos */}
        <div className={styles.filterGroup}>
          <select
            value={filters.estado || ''}
            onChange={(e) => handleFilterChange('estado', e.target.value || undefined)}
            className={styles.filterSelect}
          >
            <option value="">Todos los estados</option>
            {ESTADOS_BOLETA.map((estado) => (
              <option key={estado.value} value={estado.value}>
                {estado.label}
              </option>
            ))}
          </select>

          <select
            value={filters.tipo_infraccion || ''}
            onChange={(e) => handleFilterChange('tipo_infraccion', e.target.value || undefined)}
            className={styles.filterSelect}
          >
            <option value="">Todos los tipos</option>
            {TIPOS_INFRACCION.map((tipo) => (
              <option key={tipo} value={tipo}>
                {tipo}
              </option>
            ))}
          </select>

          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={styles.advancedButton}
          >
            {showAdvanced ? '🔽' : '🔼'} Filtros avanzados
          </button>
        </div>
      </div>

      {/* Filtros avanzados */}
      {showAdvanced && (
        <div className={styles.advancedFilters}>
          <div className={styles.advancedGrid}>
            <div className={styles.filterField}>
              <label>
                DNI del infractor
                <input
                  type="number"
                  placeholder="12345678"
                  value={filters.dni_infractor || ''}
                  onChange={(e) => handleFilterChange('dni_infractor', e.target.value ? Number(e.target.value) : undefined)}
                  className={styles.filterInput}
                />
              </label>
            </div>

            <div className={styles.filterField}>
              <label>
                Agente emisor
                <input
                  type="text"
                  placeholder="Nombre del agente"
                  value={filters.agente_emisor || ''}
                  onChange={(e) => handleFilterChange('agente_emisor', e.target.value || undefined)}
                  className={styles.filterInput}
                />
              </label>
            </div>

            <div className={styles.filterField}>
              <label>
                Fecha desde
                <input
                  type="date"
                  value={filters.fecha_desde || ''}
                  onChange={(e) => handleFilterChange('fecha_desde', e.target.value || undefined)}
                  className={styles.filterInput}
                />
              </label>
            </div>

            <div className={styles.filterField}>
              <label>
                Fecha hasta
                <input
                  type="date"
                  value={filters.fecha_hasta || ''}
                  onChange={(e) => handleFilterChange('fecha_hasta', e.target.value || undefined)}
                  className={styles.filterInput}
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Botones de acción */}
      <div className={styles.actions}>
        {hasActiveFilters && (
          <button onClick={clearFilters} className={styles.clearButton}>
            🗑️ Limpiar filtros
          </button>
        )}
        
        <div className={styles.activeFilters}>
          {hasActiveFilters && (
            <span className={styles.activeFiltersText}>
              Filtros activos: {Object.keys(filters).filter(key => 
                filters[key as keyof BoletaFiltersType] !== undefined && 
                filters[key as keyof BoletaFiltersType] !== null && 
                filters[key as keyof BoletaFiltersType] !== ''
              ).length}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
