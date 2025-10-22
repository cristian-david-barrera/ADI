import React from 'react';
import { Navbar } from './Navbar';
import styles from './Layout.module.css';

interface LayoutProps {
  children: React.ReactNode;
  onLogout?: () => void;
}

export function Layout({ children, onLogout }: LayoutProps) {
  return (
    <div className={styles.layout}>
      <Navbar onLogout={onLogout} />
      <main className={styles.main}>
        {children}
      </main>
    </div>
  );
}