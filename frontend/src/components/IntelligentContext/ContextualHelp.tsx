import { useState } from 'react';
import { createPortal } from 'react-dom';
import styles from './ContextualHelp.module.css';

interface HelpTip {
  id: string;
  title: string;
  content: string;
  icon: string;
}

interface ContextualHelpProps {
  page: 'dashboard' | 'boletas' | 'usuario';
  userRole?: 'admin' | 'user';
}

const helpTips: Record<string, HelpTip[]> = {
  dashboard: [
    {
      id: 'dashboard-1',
      title: 'Navegación Rápida',
      content: 'Usa Ctrl+K para abrir la paleta de comandos y navegar rápidamente entre secciones.',
      icon: '⌨️'
    },
    {
      id: 'dashboard-2',
      title: 'Accesos Directos',
      content: 'Haz clic en las tarjetas para acceder directamente a Boletas o Usuarios.',
      icon: '🎯'
    }
  ],
  boletas: [
    {
      id: 'boletas-1',
      title: 'Crear Boleta',
      content: 'Haz clic en el botón "Crear Boleta" para registrar una nueva infracción.',
      icon: '➕'
    },
    {
      id: 'boletas-2',
      title: 'Filtros Avanzados',
      content: 'Usa los filtros para buscar boletas por estado, tipo de infracción, fecha o DNI.',
      icon: '🔍'
    },
    {
      id: 'boletas-3',
      title: 'Menú Contextual',
      content: 'Haz clic derecho en una boleta para ver opciones rápidas como editar o marcar como pagada.',
      icon: '🖱️'
    },
    {
      id: 'boletas-4',
      title: 'Configurar Montos',
      content: 'Como administrador, puedes configurar los montos de las infracciones desde el botón de configuración.',
      icon: '⚙️'
    }
  ],
  usuario: [
    {
      id: 'usuario-1',
      title: 'Gestionar Usuarios',
      content: 'Crea, edita o elimina usuarios del sistema. Solo los administradores pueden realizar estas acciones.',
      icon: '👤'
    },
    {
      id: 'usuario-2',
      title: 'Cambiar Contraseña',
      content: 'Puedes cambiar tu contraseña desde tu perfil haciendo clic en "Cambiar Contraseña".',
      icon: '🔐'
    }
  ]
};

export function ContextualHelp({ page, userRole }: ContextualHelpProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentTipIndex, setCurrentTipIndex] = useState(0);

  const tips = helpTips[page] || [];
  const currentTip = tips[currentTipIndex];

  if (tips.length === 0) return null;

  const handleNext = () => {
    setCurrentTipIndex((prev) => (prev + 1) % tips.length);
  };

  const handlePrev = () => {
    setCurrentTipIndex((prev) => (prev - 1 + tips.length) % tips.length);
  };

  const handleClose = () => {
    setIsOpen(false);
    setCurrentTipIndex(0);
  };

  return (
    <>
      <button
        className={styles.helpButton}
        onClick={() => setIsOpen(true)}
        title="Ayuda contextual"
        aria-label="Mostrar ayuda"
      >
        <span className={styles.helpIcon}>?</span>
      </button>

      {isOpen && createPortal(
        <div className={styles.overlay} onClick={handleClose}>
          <div className={styles.helpModal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.header}>
              <h3 className={styles.title}>
                <span>{currentTip.icon}</span>
                {currentTip.title}
              </h3>
              <button onClick={handleClose} className={styles.closeButton}>
                ✕
              </button>
            </div>

            <div className={styles.content}>
              <p>{currentTip.content}</p>
            </div>

            {tips.length > 1 && (
              <div className={styles.footer}>
                <button
                  onClick={handlePrev}
                  className={styles.navButton}
                  disabled={tips.length === 1}
                >
                  ← Anterior
                </button>
                <span className={styles.tipCounter}>
                  {currentTipIndex + 1} / {tips.length}
                </span>
                <button
                  onClick={handleNext}
                  className={styles.navButton}
                  disabled={tips.length === 1}
                >
                  Siguiente →
                </button>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

