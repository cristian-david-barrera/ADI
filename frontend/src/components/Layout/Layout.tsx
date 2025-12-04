import React from 'react';
import { Navbar } from './Navbar';
import { CommandPalette } from '../IntelligentContext/CommandPalette';
import { GlobalSearch } from '../IntelligentContext/GlobalSearch';
import { ContextMenu } from '../IntelligentContext/ContextMenu';
import { useIntelligentContext } from '../../hooks/useIntelligentContext';
import styles from './Layout.module.css';

interface LayoutProps {
  children: React.ReactNode;
  onLogout?: () => void;
  onNavigate?: (page: string) => void;
  onCreateBoleta?: () => void;
  onSelectBoleta?: (boleta: any) => void;
  onSelectUser?: (user: any) => void;
  onConfigMontos?: () => void;
  onOpenSearch?: () => void;
}

export function Layout({ 
  children, 
  onLogout, 
  onNavigate,
  onCreateBoleta,
  onSelectBoleta,
  onSelectUser,
  onConfigMontos,
  onOpenSearch
}: LayoutProps) {
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    globalSearchOpen,
    setGlobalSearchOpen,
    contextMenu,
    closeContextMenu
  } = useIntelligentContext();

  const handleOpenSearch = () => {
    if (onOpenSearch) {
      onOpenSearch();
    } else {
      setGlobalSearchOpen(true);
    }
  };

  return (
    <div className={styles.layout}>
      <Navbar 
        onLogout={onLogout} 
        onSearchClick={() => setGlobalSearchOpen(true)}
      />
      <main className={styles.main}>
        {children}
      </main>

      {/* Command Palette */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onNavigate={onNavigate || (() => {})}
        onCreateBoleta={onCreateBoleta}
        onOpenSearch={handleOpenSearch}
        onConfigMontos={onConfigMontos}
      />

      {/* Global Search */}
      <GlobalSearch
        isOpen={globalSearchOpen}
        onClose={() => setGlobalSearchOpen(false)}
        onNavigate={onNavigate || (() => {})}
        onSelectBoleta={onSelectBoleta}
        onSelectUser={onSelectUser}
      />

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