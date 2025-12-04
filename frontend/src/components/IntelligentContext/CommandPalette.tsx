import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './CommandPalette.module.css';

interface Command {
  id: string;
  label: string;
  icon: string;
  action: () => void;
  category: string;
  keywords: string[];
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (page: string) => void;
  onCreateBoleta?: () => void;
  onOpenSearch?: () => void;
  onConfigMontos?: () => void;
}

export function CommandPalette({
  isOpen,
  onClose,
  onNavigate,
  onCreateBoleta,
  onOpenSearch,
  onConfigMontos
}: CommandPaletteProps) {
  const { user, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const isAdmin = user?.rol === 'admin';

  const commands: Command[] = [
    // Navegación
    {
      id: 'nav-dashboard',
      label: 'Ir al Dashboard',
      icon: '🏠',
      category: 'Navegación',
      keywords: ['dashboard', 'inicio', 'home'],
      action: () => {
        onNavigate('dashboard');
        onClose();
      }
    },
    {
      id: 'nav-boletas',
      label: 'Ir a Boletas',
      icon: '📄',
      category: 'Navegación',
      keywords: ['boletas', 'boleta', 'multas'],
      action: () => {
        onNavigate('boletas');
        onClose();
      }
    },
    {
      id: 'nav-usuarios',
      label: 'Ir a Usuarios',
      icon: '👤',
      category: 'Navegación',
      keywords: ['usuarios', 'usuario', 'users'],
      action: () => {
        onNavigate('usuario');
        onClose();
      }
    },
    // Acciones de boletas
    {
      id: 'create-boleta',
      label: 'Crear Nueva Boleta',
      icon: '➕',
      category: 'Boletas',
      keywords: ['crear', 'nueva', 'boleta', 'multa'],
      action: () => {
        onCreateBoleta?.();
        onClose();
      }
    },
    {
      id: 'search-boleta',
      label: 'Buscar Boleta',
      icon: '🔍',
      category: 'Boletas',
      keywords: ['buscar', 'buscar boleta', 'encontrar', 'búsqueda'],
      action: () => {
        onClose();
        onOpenSearch?.();
      }
    },
    // Acciones de admin
    ...(isAdmin ? [{
      id: 'config-montos',
      label: 'Configurar Montos de Infracción',
      icon: '⚙️',
      category: 'Configuración',
      keywords: ['montos', 'configurar', 'infracción'],
      action: () => {
        onNavigate('boletas');
        onConfigMontos?.();
        onClose();
      }
    }] : []),
    // Sistema
    {
      id: 'logout',
      label: 'Cerrar Sesión',
      icon: '🚪',
      category: 'Sistema',
      keywords: ['cerrar', 'logout', 'salir', 'sesión'],
      action: () => {
        logout();
        onClose();
      }
    }
  ];

  const filteredCommands = commands.filter(cmd => {
    const query = searchQuery.toLowerCase();
    return (
      cmd.label.toLowerCase().includes(query) ||
      cmd.keywords.some(kw => kw.toLowerCase().includes(query)) ||
      cmd.category.toLowerCase().includes(query)
    );
  });

  const groupedCommands = filteredCommands.reduce((acc, cmd) => {
    if (!acc[cmd.category]) {
      acc[cmd.category] = [];
    }
    acc[cmd.category].push(cmd);
    return acc;
  }, {} as Record<string, Command[]>);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
      setSearchQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, filteredCommands.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter' && filteredCommands[selectedIndex]) {
        e.preventDefault();
        filteredCommands[selectedIndex].action();
      }
    };

    globalThis.addEventListener('keydown', handleKeyDown);
    return () => globalThis.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredCommands, selectedIndex]);

  if (!isOpen) return null;

  const handleCommandClick = (command: Command) => {
    command.action();
  };

  const modalContent = (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.palette} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div className={styles.searchIcon}>⌘</div>
          <input
            ref={inputRef}
            type="text"
            placeholder="Escribe un comando o busca..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSelectedIndex(0);
            }}
            className={styles.searchInput}
          />
          <button onClick={onClose} className={styles.closeButton}>
            ESC
          </button>
        </div>

        <div className={styles.results}>
          {Object.keys(groupedCommands).length === 0 ? (
            <div className={styles.noResults}>
              <span>🔍</span>
              <p>No se encontraron comandos</p>
            </div>
          ) : (
            Object.entries(groupedCommands).map(([category, cmds]) => (
              <div key={category} className={styles.categoryGroup}>
                <div className={styles.categoryTitle}>{category}</div>
                {cmds.map((cmd, index) => {
                  const globalIndex = filteredCommands.indexOf(cmd);
                  return (
                    <div
                      key={cmd.id}
                      className={`${styles.commandItem} ${
                        globalIndex === selectedIndex ? styles.selected : ''
                      }`}
                      onClick={() => handleCommandClick(cmd)}
                      onMouseEnter={() => setSelectedIndex(globalIndex)}
                    >
                      <span className={styles.commandIcon}>{cmd.icon}</span>
                      <span className={styles.commandLabel}>{cmd.label}</span>
                      {cmd.keywords.length > 0 && (
                        <span className={styles.commandKeywords}>
                          {cmd.keywords.slice(0, 2).join(', ')}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className={styles.footer}>
          <div className={styles.hint}>
            <kbd>↑</kbd>
            <kbd>↓</kbd> Navegar
            <kbd>↵</kbd> Seleccionar
            <kbd>ESC</kbd> Cerrar
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

