import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { BoletaList } from '../../components/Boleta/BoletaList';
import { CreateBoletaForm } from '../../components/Boleta/CreateBoletaForm';
import { BoletaStats as BoletaStatsComponent } from '../../components/Boleta/BoletaStats';
import { InfraccionMontoModal } from '../../components/Boleta/InfraccionMontoModal';
import { ContextualHelp } from '../../components/IntelligentContext/ContextualHelp';
import { boletaService } from '../../services/boletaService';
import type { Boleta, BoletaStats as BoletaStatsType } from '../../types/boleta';
import type { InfraccionMonto } from '../../hooks/useInfraccionMontos';
import styles from './BoletasPage.module.css';

interface BoletasPageProps {
  onBack: () => void;
  initialShowCreate?: boolean;
  onCreateShown?: () => void;
  initialShowMontoModal?: boolean;
  onMontoModalShown?: () => void;
}

export function BoletasPage({ 
  onBack, 
  initialShowCreate, 
  onCreateShown,
  initialShowMontoModal,
  onMontoModalShown
}: BoletasPageProps) {
  const { user } = useAuth();
  const [showCreateForm, setShowCreateForm] = useState(initialShowCreate || false);
  const [showMontoModal, setShowMontoModal] = useState(initialShowMontoModal || false);
  const [stats, setStats] = useState<BoletaStatsType | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadStats = async () => {
    try {
      const statsData = await boletaService.getBoletaStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  useEffect(() => {
    if (initialShowCreate) {
      setShowCreateForm(true);
      onCreateShown?.();
    }
  }, [initialShowCreate, onCreateShown]);

  useEffect(() => {
    if (initialShowMontoModal) {
      setShowMontoModal(true);
      onMontoModalShown?.();
    }
  }, [initialShowMontoModal, onMontoModalShown]);

  const handleCreateBoleta = () => {
    setShowCreateForm(true);
  };

  const handleCreateSuccess = (_boleta: Boleta) => {
    setShowCreateForm(false);
    loadStats(); // Recargar estadísticas
    setRefreshKey(prev => prev + 1); // Forzar actualización de la lista
  };

  const handleCreateCancel = () => {
    setShowCreateForm(false);
  };

  const handleEditBoleta = (boleta: Boleta) => {
    // La edición se maneja en BoletaList
    console.log('Editando boleta:', boleta);
  };

  const handleMontoModalSave = (montos: InfraccionMonto[]) => {
    // Los montos se guardan automáticamente en localStorage
    console.log('Montos actualizados:', montos);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <button onClick={onBack} className={styles.backButton}>
          ← Volver
        </button>
        <h1 className={styles.title}>📄 Gestión de Boletas</h1>
        {user?.rol === 'admin' ? (
          <button 
            onClick={() => setShowMontoModal(true)} 
            className={styles.configButton}
            title="Configurar montos de infracciones"
          >
            ⚙️ Configurar Montos
          </button>
        ) : (
          <div className={styles.userInfo}>
            <span className={styles.userRole}>👤 Usuario</span>
          </div>
        )}
      </div>
      
      <div className={styles.content}>
        {/* Estadísticas */}
        {!loadingStats && stats && (
          <BoletaStatsComponent stats={stats} />
        )}

        {/* Lista de boletas */}
        <BoletaList
          key={refreshKey}
          onCreateBoleta={handleCreateBoleta}
          onEditBoleta={handleEditBoleta}
          onRefresh={() => loadStats()}
        />
      </div>

      {/* Modal de creación */}
      {showCreateForm && (
        <CreateBoletaForm
          onSuccess={handleCreateSuccess}
          onCancel={handleCreateCancel}
        />
      )}

      {/* Modal de configuración de montos */}
      {showMontoModal && (
        <InfraccionMontoModal
          isOpen={showMontoModal}
          onClose={() => setShowMontoModal(false)}
          onSave={handleMontoModalSave}
        />
      )}

      {/* Ayuda contextual */}
      <ContextualHelp page="boletas" userRole={user?.rol as 'admin' | 'user'} />
    </div>
  );
}