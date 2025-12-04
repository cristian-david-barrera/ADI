import { useState, useEffect } from 'react';

export function useIntelligentContext() {
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState<{
    items: any[];
    position: { x: number; y: number };
  } | null>(null);

  // Atajo de teclado para Command Palette (Ctrl+K o Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+K o Cmd+K
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
      // Ctrl+F o Cmd+F para búsqueda global
      if ((e.ctrlKey || e.metaKey) && e.key === 'f' && !e.shiftKey) {
        e.preventDefault();
        setGlobalSearchOpen(true);
      }
    };

    globalThis.addEventListener('keydown', handleKeyDown);
    return () => globalThis.removeEventListener('keydown', handleKeyDown);
  }, []);

  const showContextMenu = (items: any[], position: { x: number; y: number }) => {
    setContextMenu({ items, position });
  };

  const closeContextMenu = () => {
    setContextMenu(null);
  };

  return {
    commandPaletteOpen,
    setCommandPaletteOpen,
    globalSearchOpen,
    setGlobalSearchOpen,
    contextMenu,
    showContextMenu,
    closeContextMenu
  };
}

