import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginForm } from './components/Auth/LoginForm';
import { Layout } from './components/Layout/Layout';
import { Dashboard } from './components/Dashboard/Dashboard';
import { BoletasPage } from './pages/Boletas/BoletasPage';
import { UsuarioPage } from './pages/Usuario/UsuarioPage';
import './App.css';

type PageType = 'dashboard' | 'boletas' | 'usuario';

function AppContent() {
  const { isAuthenticated, logout } = useAuth();
  const [currentPage, setCurrentPage] = useState<PageType>('dashboard');
  const [selectedBoleta, setSelectedBoleta] = useState<any>(null);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [showCreateBoleta, setShowCreateBoleta] = useState(false);
  const [showMontoModal, setShowMontoModal] = useState(false);

  // Redirigir al dashboard cuando se autentica
  useEffect(() => {
    if (isAuthenticated) {
      setCurrentPage('dashboard');
    }
  }, [isAuthenticated]);

  // Función de logout que también limpia la navegación
  const handleLogout = () => {
    setCurrentPage('dashboard'); // Limpiar navegación
    logout();
  };

  if (!isAuthenticated) {
    return <LoginForm />;
  }

  const handleNavigateToPage = (page: string) => {
    setCurrentPage(page as PageType);
  };

  const handleBackToDashboard = () => {
    setCurrentPage('dashboard');
  };

  const handleCreateBoleta = () => {
    setCurrentPage('boletas');
    setShowCreateBoleta(true);
  };

  const handleSelectBoleta = (boleta: any) => {
    setSelectedBoleta(boleta);
    // Aquí podrías abrir un modal o hacer scroll a la boleta
  };

  const handleSelectUser = (user: any) => {
    setSelectedUser(user);
    // Aquí podrías abrir el formulario de edición
  };

  const handleConfigMontos = () => {
    setCurrentPage('boletas');
    setShowMontoModal(true);
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'boletas':
        return (
          <BoletasPage 
            onBack={handleBackToDashboard}
            initialShowCreate={showCreateBoleta}
            onCreateShown={() => setShowCreateBoleta(false)}
            initialShowMontoModal={showMontoModal}
            onMontoModalShown={() => setShowMontoModal(false)}
          />
        );
      case 'usuario':
        return <UsuarioPage onBack={handleBackToDashboard} />;
      default:
        return <Dashboard onNavigateToPage={handleNavigateToPage} />;
    }
  };

  return (
    <Layout 
      onLogout={handleLogout}
      onNavigate={handleNavigateToPage}
      onCreateBoleta={handleCreateBoleta}
      onSelectBoleta={handleSelectBoleta}
      onSelectUser={handleSelectUser}
      onConfigMontos={handleConfigMontos}
    >
      {renderCurrentPage()}
    </Layout>
  );
}

function App() {
  return (
    <AuthProvider>
      <div className="App">
        <AppContent />
      </div>
    </AuthProvider>
  );
}

export default App;
export { App };