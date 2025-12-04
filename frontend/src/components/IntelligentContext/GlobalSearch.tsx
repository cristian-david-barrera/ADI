import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { boletaService } from '../../services/boletaService';
import { userService } from '../../services/userService';
import type { Boleta } from '../../types/boleta';
import type { User } from '../../types/auth';
import styles from './GlobalSearch.module.css';

interface SearchResult {
  type: 'boleta' | 'usuario';
  data: Boleta | User;
  label: string;
  subtitle: string;
}

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (page: string) => void;
  onSelectBoleta?: (boleta: Boleta) => void;
  onSelectUser?: (user: User) => void;
}

export function GlobalSearch({
  isOpen,
  onClose,
  onNavigate,
  onSelectBoleta,
  onSelectUser
}: GlobalSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
      setQuery('');
      setResults([]);
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);

    // Debounce de búsqueda
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = globalThis.setTimeout(async () => {
      try {
        const searchQuery = query.trim();
        
        // Buscar boletas
        const boletasResponse = await boletaService.getAllBoletas({
          search: searchQuery,
          page: 1,
          limit: 5
        });

        // Buscar usuarios (solo si es admin)
        let usuarios: User[] = [];
        try {
          usuarios = await userService.getAllUsers();
        } catch {
          // Si no es admin, ignorar error
        }

        const boletaResults: SearchResult[] = boletasResponse.boletas.map(boleta => ({
          type: 'boleta',
          data: boleta,
          label: `Boleta ${boleta.numero_boleta}`,
          subtitle: `${boleta.nombre_infractor} ${boleta.apellido_infractor} - DNI: ${boleta.dni_infractor}`
        }));

        const usuarioResults: SearchResult[] = usuarios
          .filter((user: User) => 
            user.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.apellido.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.dni.toString().includes(searchQuery) ||
            user.usuario.toLowerCase().includes(searchQuery.toLowerCase())
          )
          .slice(0, 5)
          .map((user) => ({
            type: 'usuario',
            data: user,
            label: `${user.nombre} ${user.apellido}`,
            subtitle: `Usuario: ${user.usuario} - DNI: ${user.dni}`
          }));

        setResults([...boletaResults, ...usuarioResults]);
      } catch (error) {
        console.error('Error en búsqueda:', error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter' && results[selectedIndex]) {
        e.preventDefault();
        handleSelectResult(results[selectedIndex]);
      }
    };

    globalThis.addEventListener('keydown', handleKeyDown);
    return () => globalThis.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, selectedIndex]);

  const handleSelectResult = (result: SearchResult) => {
    if (result.type === 'boleta') {
      onNavigate('boletas');
      onSelectBoleta?.(result.data as Boleta);
    } else {
      onNavigate('usuario');
      onSelectUser?.(result.data as User);
    }
    onClose();
  };

  if (!isOpen) return null;

  const modalContent = (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.searchBox} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <span className={styles.searchIcon}>🔍</span>
          <input
            ref={inputRef}
            type="text"
            placeholder="Buscar boletas, usuarios..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            className={styles.searchInput}
          />
          {loading && <span className={styles.loading}>⏳</span>}
        </div>

        {results.length > 0 && (
          <div className={styles.results}>
            {results.map((result, index) => (
              <div
                key={`${result.type}-${index}`}
                className={`${styles.resultItem} ${
                  index === selectedIndex ? styles.selected : ''
                }`}
                onClick={() => handleSelectResult(result)}
                onMouseEnter={() => setSelectedIndex(index)}
              >
                <span className={styles.resultIcon}>
                  {result.type === 'boleta' ? '📄' : '👤'}
                </span>
                <div className={styles.resultContent}>
                  <div className={styles.resultLabel}>{result.label}</div>
                  <div className={styles.resultSubtitle}>{result.subtitle}</div>
                </div>
                <span className={styles.resultType}>
                  {result.type === 'boleta' ? 'Boleta' : 'Usuario'}
                </span>
              </div>
            ))}
          </div>
        )}

        {query && !loading && results.length === 0 && (
          <div className={styles.noResults}>
            <span>🔍</span>
            <p>No se encontraron resultados para "{query}"</p>
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

