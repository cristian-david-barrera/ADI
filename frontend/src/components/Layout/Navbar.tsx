import { useAuth } from '../../context/AuthContext';
import styles from './Navbar.module.css';

interface NavbarProps {
  onLogout?: () => void;
  onSearchClick?: () => void;
}

export function Navbar({ onLogout, onSearchClick }: NavbarProps) {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      logout();
    }
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.navContent}>
        <div className={styles.navLeft}>
          <h2 className={styles.logo}>Sistema de Gestión</h2>
        </div>
        
        <div className={styles.navCenter}>
          <img 
            src="/guaymallen.png" 
            alt="Logo Guaymallén" 
            className={styles.logoImage}
          />
        </div>
        
        <div className={styles.navRight}>
          <button
            onClick={onSearchClick}
            className={styles.searchButton}
            title="Buscar (Ctrl+F)"
            aria-label="Buscar"
          >
            🔍
          </button>
          <span className={styles.welcomeText}>
            Bienvenido, <strong>{user?.nombre} {user?.apellido}</strong>
          </span>
          <span className={styles.userRole}>({user?.rol})</span>
          <button 
            onClick={handleLogout}
            className={styles.logoutButton}
          >
            Cerrar Sesión
          </button>
        </div>
      </div>
    </nav>
  );
}