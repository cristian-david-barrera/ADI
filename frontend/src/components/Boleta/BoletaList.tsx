import { useState, useEffect } from 'react';
import { boletaService } from '../../services/boletaService';
import type { Boleta, BoletaFilters } from '../../types/boleta';
import { ESTADOS_BOLETA } from '../../types/boleta';
import { EditBoletaForm } from './EditBoletaForm';
import { BoletaFilters as BoletaFiltersComponent } from './BoletaFilters';
import { ContextMenu, type ContextMenuItem } from '../IntelligentContext/ContextMenu';
import { useIntelligentContext } from '../../hooks/useIntelligentContext';
import styles from './BoletaList.module.css';

interface BoletaListProps {
  onCreateBoleta: () => void;
  onEditBoleta: (boleta: Boleta) => void;
  onRefresh?: () => void;
}

export function BoletaList({ onCreateBoleta, onEditBoleta, onRefresh }: BoletaListProps) {
  const [boletas, setBoletas] = useState<Boleta[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });
  const [filters, setFilters] = useState<BoletaFilters>({});
  const [editingBoleta, setEditingBoleta] = useState<Boleta | null>(null);
  const { showContextMenu, closeContextMenu, contextMenu } = useIntelligentContext();

  const loadBoletas = async (newFilters: BoletaFilters = filters) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await boletaService.getAllBoletas({
        ...newFilters,
        page: pagination.page,
        limit: pagination.limit
      });
      
      setBoletas(response.boletas);
      setPagination(response.pagination);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Error al cargar las boletas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBoletas();
  }, [pagination.page]);

  // Escuchar cambios desde el componente padre
  useEffect(() => {
    if (onRefresh) {
      loadBoletas();
    }
  }, [onRefresh]);

  const handleFiltersChange = (newFilters: BoletaFilters) => {
    setFilters(newFilters);
    setPagination(prev => ({ ...prev, page: 1 }));
    loadBoletas({ ...newFilters, page: 1 });
  };

  const handleEdit = (boleta: Boleta) => {
    setEditingBoleta(boleta);
  };

  const handleEditSuccess = () => {
    setEditingBoleta(null);
    loadBoletas();
  };

  const handleEditCancel = () => {
    setEditingBoleta(null);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de que deseas anular esta boleta?')) {
      return;
    }

    try {
      await boletaService.deleteBoleta(id);
      loadBoletas();
    } catch (error: any) {
      setError(error.response?.data?.message || 'Error al anular la boleta');
    }
  };

  const handleMarkAsPaid = async (id: number) => {
    const monto = prompt('Ingrese el monto pagado:');
    if (!monto || isNaN(Number(monto))) {
      return;
    }

    try {
      await boletaService.markAsPaid(id, Number(monto));
      loadBoletas();
    } catch (error: any) {
      setError(error.response?.data?.message || 'Error al marcar como pagada');
    }
  };

  const handleContextMenu = (e: React.MouseEvent, boleta: Boleta) => {
    e.preventDefault();
    const items: ContextMenuItem[] = [
      {
        id: 'edit',
        label: 'Editar Boleta',
        icon: '✏️',
        action: () => handleEdit(boleta)
      }
    ];

    if (boleta.estado === 'pendiente') {
      items.push({
        id: 'mark-paid',
        label: 'Marcar como Pagada',
        icon: '💰',
        action: () => handleMarkAsPaid(boleta.id)
      });
    }

    if (boleta.estado !== 'anulada') {
      items.push({
        id: 'divider-1',
        label: '',
        icon: '',
        divider: true,
        action: () => {}
      });
      items.push({
        id: 'delete',
        label: 'Anular Boleta',
        icon: '🗑️',
        action: () => handleDelete(boleta.id)
      });
    }

    showContextMenu(items, { x: e.clientX, y: e.clientY });
  };

  const getEstadoInfo = (estado: string) => {
    return ESTADOS_BOLETA.find(e => e.value === estado) || ESTADOS_BOLETA[0];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(amount);
  };

  if (loading && boletas.length === 0) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner}></div>
        <p>Cargando boletas...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h2>📄 Gestión de Boletas</h2>
          <p>Total: {pagination.total} boletas</p>
        </div>
        <button onClick={onCreateBoleta} className={styles.createButton}>
          ➕ Nueva Boleta
        </button>
      </div>

      <BoletaFiltersComponent
        filters={filters}
        onFiltersChange={handleFiltersChange}
      />

      {error && (
        <div className={styles.errorMessage}>
          ❌ {error}
        </div>
      )}

      {boletas.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>📄</div>
          <h3>No hay boletas</h3>
          <p>No se encontraron boletas con los filtros aplicados.</p>
          <button onClick={onCreateBoleta} className={styles.createFirstButton}>
            Crear primera boleta
          </button>
        </div>
      ) : (
        <>
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Número</th>
                  <th>Infractor</th>
                  <th>Fecha</th>
                  <th>Tipo</th>
                  <th>Monto</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {boletas.map((boleta) => {
                  const estadoInfo = getEstadoInfo(boleta.estado);
                  return (
                    <tr 
                      key={boleta.id}
                      onContextMenu={(e) => handleContextMenu(e, boleta)}
                      style={{ cursor: 'context-menu' }}
                    >
                      <td>
                        <div className={styles.boletaNumber}>
                          {boleta.numero_boleta}
                        </div>
                      </td>
                      <td>
                        <div className={styles.infractorInfo}>
                          <div className={styles.name}>
                            {boleta.nombre_infractor} {boleta.apellido_infractor}
                          </div>
                          <div className={styles.dni}>
                            DNI: {boleta.dni_infractor}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className={styles.dateInfo}>
                          <div>Emisión: {formatDate(boleta.fecha_emision)}</div>
                          <div>Vencimiento: {formatDate(boleta.fecha_vencimiento)}</div>
                        </div>
                      </td>
                      <td>
                        <div className={styles.tipoInfraccion}>
                          {boleta.tipo_infraccion}
                        </div>
                      </td>
                      <td>
                        <div className={styles.monto}>
                          {formatCurrency(boleta.monto)}
                        </div>
                      </td>
                      <td>
                        <span 
                          className={styles.estado}
                          style={{ backgroundColor: estadoInfo.color }}
                        >
                          {estadoInfo.label}
                        </span>
                      </td>
                      <td>
                        <div className={styles.actions}>
                          <button
                            onClick={() => handleEdit(boleta)}
                            className={styles.editButton}
                            title="Editar"
                          >
                            ✏️
                          </button>
                          
                          {boleta.estado === 'pendiente' && (
                            <button
                              onClick={() => handleMarkAsPaid(boleta.id)}
                              className={styles.payButton}
                              title="Marcar como pagada"
                            >
                              💰
                            </button>
                          )}
                          
                          {boleta.estado !== 'anulada' && (
                            <button
                              onClick={() => handleDelete(boleta.id)}
                              className={styles.deleteButton}
                              title="Anular"
                            >
                              🗑️
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Paginación */}
          {pagination.totalPages > 1 && (
            <div className={styles.pagination}>
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                disabled={pagination.page === 1}
                className={styles.paginationButton}
              >
                ← Anterior
              </button>
              
              <span className={styles.paginationInfo}>
                Página {pagination.page} de {pagination.totalPages}
              </span>
              
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                disabled={pagination.page === pagination.totalPages}
                className={styles.paginationButton}
              >
                Siguiente →
              </button>
            </div>
          )}
        </>
      )}

      {/* Modal de edición */}
      {editingBoleta && (
        <EditBoletaForm
          boleta={editingBoleta}
          onSuccess={handleEditSuccess}
          onCancel={handleEditCancel}
        />
      )}

      {/* Context Menu */}
      {contextMenu && (
        <ContextMenu
          items={contextMenu.items}
          position={contextMenu.position}
          onClose={closeContextMenu}
        />
      )}
    </div>
  );
}
