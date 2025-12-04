# 📐 Patrones de Diseño Identificados en el Proyecto APREMIO

Este documento detalla todos los patrones de diseño utilizados en el proyecto, dónde se encuentran y cómo funcionan.

---

## 🏗️ PATRONES DE ARQUITECTURA

### 1. **Arquitectura en Capas (Layered Architecture)**

**Descripción**: Separación del código en capas lógicas con responsabilidades específicas.

**Ubicación**:
- **Backend**: `backend/src/`
  - `routes/` - Capa de rutas (presentación)
  - `controllers/` - Capa de controladores (lógica de negocio)
  - `models/` - Capa de modelos (estructuras de datos)
  - `config/` - Capa de configuración (infraestructura)
  - `middleware/` - Capa de middleware (cross-cutting concerns)

**Ejemplo**:
```12:36:backend/src/server.ts
// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/boletas', boletaRoutes);
```

**Beneficios**: Separación de responsabilidades, facilita el mantenimiento y testing.

---

### 2. **Modelo-Vista-Controlador (MVC)**

**Descripción**: Separación entre Modelos (datos), Vistas (UI) y Controladores (lógica).

**Ubicación**:
- **Modelos**: `backend/src/models/` y `frontend/src/types/`
- **Vistas**: `frontend/src/components/` y `frontend/src/pages/`
- **Controladores**: `backend/src/controllers/`

**Ejemplo**:
```1:22:backend/src/models/Boleta.ts
export interface Boleta {
  id: number;
  numero_boleta: string;
  // ... más campos
}
```

```197:267:backend/src/controllers/boletaController.ts
export const createBoleta = async (req: AuthRequest, res: Response) => {
  // Lógica de negocio para crear boleta
}
```

---

## 🔧 PATRONES DE DISEÑO (GoF - Gang of Four)

### 3. **Singleton (Pool de Conexiones)**

**Descripción**: Garantiza una única instancia de un objeto (pool de base de datos).

**Ubicación**: `backend/src/config/database.ts`

**Ejemplo**:
```1:13:backend/src/config/database.ts
import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

export default pool;
```

**Cómo funciona**: Se crea una única instancia del pool de conexiones que se reutiliza en toda la aplicación.

---

### 4. **Factory Pattern (Generación de Números de Boleta)**

**Descripción**: Crea objetos sin especificar la clase exacta.

**Ubicación**: `frontend/src/services/boletaService.ts`

**Ejemplo**:
```67:80:frontend/src/services/boletaService.ts
// Generar número de boleta único
async generateBoletaNumber(): Promise<string> {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  
  // Generar un número único basado en timestamp para evitar duplicados
  const timestamp = Date.now();
  const randomSuffix = Math.floor(Math.random() * 1000);
  const sequence = String((timestamp % 10000) + randomSuffix).padStart(4, '0');
  
  return `${year}${month}${day}-${sequence}`;
}
```

**Cómo funciona**: Método que genera números de boleta con un formato específico sin exponer la lógica de creación.

---

### 5. **Strategy Pattern (Manejo de Filtros)**

**Descripción**: Define una familia de algoritmos intercambiables.

**Ubicación**: `frontend/src/components/Boleta/BoletaFilters.tsx`

**Ejemplo**:
```14:17:frontend/src/components/Boleta/BoletaFilters.tsx
const handleFilterChange = (key: keyof BoletaFiltersType, value: string | number | undefined) => {
  const newFilters = { ...filters, [key]: value };
  onFiltersChange(newFilters);
};
```

**Cómo funciona**: Diferentes estrategias de filtrado (por estado, tipo, fecha, etc.) se aplican dinámicamente.

---

### 6. **Observer Pattern (React Context API)**

**Descripción**: Define una dependencia uno-a-muchos entre objetos.

**Ubicación**: `frontend/src/context/AuthContext.tsx`

**Ejemplo**:
```54:100:frontend/src/context/AuthContext.tsx
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    // Restore auth state from localStorage
    const token = authService.getStoredToken();
    const user = authService.getStoredUser();
    
    if (token && user) {
      dispatch({ type: 'RESTORE_AUTH', payload: { user, token } });
    }
  }, []);

  const login = async (credentials: LoginCredentials): Promise<void> => {
    try {
      dispatch({ type: 'LOGIN_START' });
      const response = await authService.login(credentials);
      
      authService.storeAuth(response.token, response.user);
      dispatch({ 
        type: 'LOGIN_SUCCESS', 
        payload: { user: response.user, token: response.token } 
      });
    } catch (error) {
      dispatch({ type: 'LOGIN_ERROR' });
      throw error;
    }
  };

  const logout = () => {
    authService.logout();
    dispatch({ type: 'LOGOUT' });
  };

  const value: AuthContextType = {
    user: state.user,
    token: state.token,
    login,
    logout,
    isLoading: state.isLoading,
    isAuthenticated: state.isAuthenticated,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
```

**Cómo funciona**: Los componentes se suscriben al contexto y se actualizan automáticamente cuando cambia el estado de autenticación.

---

### 7. **Template Method Pattern (Formularios)**

**Descripción**: Define el esqueleto de un algoritmo en una clase base.

**Ubicación**: `frontend/src/components/Boleta/CreateBoletaForm.tsx`

**Ejemplo**:
```110:122:frontend/src/components/Boleta/CreateBoletaForm.tsx
const onSubmit = async (data: FormData) => {
  setIsLoading(true);
  setError(null);

  try {
    const boleta = await boletaService.createBoleta(data);
    onSuccess(boleta);
  } catch (error: any) {
    setError(error.response?.data?.message || 'Error al crear la boleta');
  } finally {
    setIsLoading(false);
  }
};
```

**Cómo funciona**: Todos los formularios siguen el mismo patrón: validar → enviar → manejar respuesta/error.

---

## ⚛️ PATRONES DE REACT

### 8. **Custom Hooks Pattern**

**Descripción**: Encapsula lógica reutilizable en hooks personalizados.

**Ubicación**: `frontend/src/hooks/useInfraccionMontos.ts`

**Ejemplo**:
```22:120:frontend/src/hooks/useInfraccionMontos.ts
export function useInfraccionMontos() {
  const [montos, setMontos] = useState<{ [key: string]: number }>({});
  const [version, setVersion] = useState(0); // Para forzar re-renders

  // Cargar montos al inicializar
  useEffect(() => {
    const cargarMontos = () => {
      const montosGuardados = localStorage.getItem('infraccionMontos');
      if (montosGuardados) {
        try {
          const parsedMontos = JSON.parse(montosGuardados);
          // Convertir array a objeto
          const montosObj = parsedMontos.reduce((acc: { [key: string]: number }, item: InfraccionMonto) => {
            acc[item.tipo] = item.monto;
            return acc;
          }, {});
          setMontos(montosObj);
        } catch {
          setMontos(montosDefault);
        }
      } else {
        setMontos(montosDefault);
      }
    };
    
    cargarMontos();
  }, []);

  // Escuchar cambios en localStorage
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'infraccionMontos' && e.newValue) {
        try {
          const parsedMontos = JSON.parse(e.newValue);
          const montosObj = parsedMontos.reduce((acc: { [key: string]: number }, item: InfraccionMonto) => {
            acc[item.tipo] = item.monto;
            return acc;
          }, {});
          setMontos(montosObj);
          setVersion(prev => prev + 1);
        } catch (error) {
          // Error al procesar cambio en localStorage
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Obtener monto para un tipo específico
  const getMonto = (tipo: string): number => {
    const monto = montos[tipo] || montosDefault[tipo] || 5000;
    return monto;
  };

  // Actualizar montos
  const updateMontos = useCallback((nuevosMontos: InfraccionMonto[]) => {
    const montosObj = nuevosMontos.reduce((acc, item) => {
      acc[item.tipo] = item.monto;
      return acc;
    }, {} as { [key: string]: number });

    setMontos(montosObj);
    localStorage.setItem('infraccionMontos', JSON.stringify(nuevosMontos));
  }, []);

  // Actualizar un monto específico
  const updateMonto = useCallback((tipo: string, monto: number) => {
    setMontos(prevMontos => {
      const nuevosMontos = { ...prevMontos, [tipo]: monto };
      
      // Convertir a array para guardar en localStorage
      const montosArray = Object.entries(nuevosMontos).map(([tipo, monto]) => ({
        tipo,
        monto
      }));
      localStorage.setItem('infraccionMontos', JSON.stringify(montosArray));
      
      return nuevosMontos;
    });
    setVersion(prev => prev + 1); // Incrementar versión para forzar re-render
  }, []);

  // Restaurar montos por defecto
  const resetMontos = () => {
    setMontos(montosDefault);
    localStorage.removeItem('infraccionMontos');
  };

  return {
    montos,
    version,
    getMonto,
    updateMontos,
    updateMonto,
    resetMontos
  };
}
```

**Cómo funciona**: Encapsula la lógica de gestión de montos de infracción, permitiendo reutilización en múltiples componentes.

---

### 9. **Context API Pattern (State Management)**

**Descripción**: Proporciona un estado global sin necesidad de prop drilling.

**Ubicación**: `frontend/src/context/AuthContext.tsx`

**Ejemplo**: (Ver patrón Observer #6)

**Cómo funciona**: El contexto mantiene el estado de autenticación y lo comparte con todos los componentes hijos.

---

### 10. **Container/Presentational Pattern**

**Descripción**: Separa componentes en contenedores (lógica) y presentacionales (UI).

**Ubicación**:
- **Contenedores**: `frontend/src/pages/Boletas/BoletasPage.tsx`
- **Presentacionales**: `frontend/src/components/Boleta/BoletaList.tsx`

**Ejemplo**:
```16:117:frontend/src/pages/Boletas/BoletasPage.tsx
export function BoletasPage({ onBack }: BoletasPageProps) {
  const { user } = useAuth();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showMontoModal, setShowMontoModal] = useState(false);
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
    </div>
  );
}
```

**Cómo funciona**: `BoletasPage` maneja la lógica y estado, mientras que `BoletaList` solo se encarga de renderizar.

---

### 11. **Render Props Pattern (Implícito en React Hook Form)**

**Descripción**: Comparte código entre componentes usando una prop que es una función.

**Ubicación**: `frontend/src/components/Boleta/CreateBoletaForm.tsx`

**Ejemplo**:
```36:48:frontend/src/components/Boleta/CreateBoletaForm.tsx
const {
  register,
  handleSubmit,
  formState: { errors },
  setValue,
  watch
} = useForm<FormData>({
  defaultValues: {
    estado: 'pendiente',
    fecha_emision: new Date().toISOString().split('T')[0],
    fecha_vencimiento: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  }
});
```

**Cómo funciona**: `react-hook-form` usa internamente render props para compartir lógica de formularios.

---

## 🌐 PATRONES DE BACKEND

### 12. **Middleware Pattern**

**Descripción**: Intercepta y procesa requests antes de llegar a los controladores.

**Ubicación**: `backend/src/middleware/auth.ts`

**Ejemplo**:
```16:31:backend/src/middleware/auth.ts
export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Token de acceso requerido' });
  }

  jwt.verify(token, process.env.JWT_SECRET!, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Token inválido' });
    }
    req.user = user as JwtPayload;
    next();
  });
};
```

**Cómo funciona**: Se ejecuta antes de cada request protegida, validando el token JWT.

**Uso**:
```15:16:backend/src/routes/boletas.ts
// Todas las rutas requieren autenticación
router.use(authenticateToken);
```

---

### 13. **Service Layer Pattern**

**Descripción**: Encapsula la lógica de negocio en servicios reutilizables.

**Ubicación**: `frontend/src/services/`

**Ejemplo**:
```4:33:frontend/src/services/authService.ts
export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', credentials);
    return response.data;
  },

  async getProfile(): Promise<User> {
    const response = await api.get<User>('/auth/profile');
    return response.data;
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getStoredToken(): string | null {
    return localStorage.getItem('token');
  },

  getStoredUser(): User | null {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  storeAuth(token: string, user: User) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  }
};
```

**Cómo funciona**: Abstrae las llamadas a la API y el manejo de localStorage.

---

### 14. **Repository Pattern (Implícito)**

**Descripción**: Abstrae el acceso a datos.

**Ubicación**: `backend/src/controllers/` (los controladores actúan como repositorios)

**Ejemplo**:
```18:21:backend/src/controllers/authController.ts
const result = await pool.query(
  'SELECT * FROM public.usuario WHERE usuario = $1 AND activo = true',
  [usuario]
);
```

**Cómo funciona**: Los controladores encapsulan las consultas a la base de datos.

---

### 15. **Interceptor Pattern (Axios)**

**Descripción**: Intercepta requests/responses para agregar funcionalidad.

**Ubicación**: `frontend/src/services/apiClient.ts`

**Ejemplo**:
```12:34:frontend/src/services/apiClient.ts
// Attach Authorization header if token exists
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    (config.headers as any).Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/') {
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);
```

**Cómo funciona**: 
- **Request Interceptor**: Agrega automáticamente el token de autenticación
- **Response Interceptor**: Maneja errores 401 globalmente

---

## 🎯 PATRONES DE DISEÑO DE COMPORTAMIENTO

### 16. **State Reducer Pattern**

**Descripción**: Maneja estado complejo usando reducers.

**Ubicación**: `frontend/src/context/AuthContext.tsx`

**Ejemplo**:
```26:52:frontend/src/context/AuthContext.tsx
function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN_START':
      return { ...state, isLoading: true };
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isLoading: false,
        isAuthenticated: true,
      };
    case 'LOGIN_ERROR':
      return { ...state, isLoading: false };
    case 'LOGOUT':
      return { ...initialState };
    case 'RESTORE_AUTH':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
      };
    default:
      return state;
  }
}
```

**Cómo funciona**: Centraliza la lógica de actualización de estado en un reducer.

---

### 17. **Compound Components Pattern**

**Descripción**: Componentes que trabajan juntos como una unidad.

**Ubicación**: `frontend/src/components/Layout/Layout.tsx` + `Navbar.tsx`

**Ejemplo**:
```10:18:frontend/src/components/Layout/Layout.tsx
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
```

**Cómo funciona**: `Layout` y `Navbar` trabajan juntos para crear la estructura de la aplicación.

---

### 18. **Controlled Components Pattern**

**Descripción**: El estado del formulario es controlado por React.

**Ubicación**: `frontend/src/components/Boleta/CreateBoletaForm.tsx`

**Ejemplo**:
```36:48:frontend/src/components/Boleta/CreateBoletaForm.tsx
const {
  register,
  handleSubmit,
  formState: { errors },
  setValue,
  watch
} = useForm<FormData>({
  defaultValues: {
    estado: 'pendiente',
    fecha_emision: new Date().toISOString().split('T')[0],
    fecha_vencimiento: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  }
});
```

**Cómo funciona**: React Hook Form controla el estado de los inputs del formulario.

---

## 🔒 PATRONES DE SEGURIDAD

### 19. **Authentication Middleware Pattern**

**Descripción**: Protege rutas verificando autenticación.

**Ubicación**: `backend/src/middleware/auth.ts` y uso en rutas

**Ejemplo**: (Ver patrón #12 - Middleware)

---

### 20. **Role-Based Access Control (RBAC)**

**Descripción**: Controla acceso basado en roles de usuario.

**Ubicación**: `backend/src/controllers/userController.ts`

**Ejemplo**:
```8:18:backend/src/controllers/userController.ts
export const getAllUsers = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'No autenticado' });
    }
    // Verificar que el usuario es admin
    if (req.user.rol !== 'admin') {
      return res.status(403).json({ 
        message: 'No tienes permisos para ver todos los usuarios' 
      });
    }
```

**Cómo funciona**: Verifica el rol del usuario antes de permitir operaciones sensibles.

---

## 📦 PATRONES DE ORGANIZACIÓN

### 21. **Module Pattern (ES6 Modules)**

**Descripción**: Organiza código en módulos exportables.

**Ubicación**: Todo el proyecto

**Ejemplo**:
```1:9:backend/src/routes/boletas.ts
import express from 'express';
import { authenticateToken } from '../middleware/auth';
import {
  getAllBoletas,
  getBoletaById,
  createBoleta,
  updateBoleta,
  deleteBoleta,
  getBoletaStats,
  markAsPaid
} from '../controllers/boletaController';
```

**Cómo funciona**: Cada archivo exporta funcionalidades específicas que se importan donde se necesitan.

---

### 22. **Separation of Concerns**

**Descripción**: Cada módulo tiene una responsabilidad única.

**Ubicación**: Estructura completa del proyecto

**Ejemplo**:
- `services/` - Lógica de comunicación con API
- `components/` - Componentes de UI
- `types/` - Definiciones TypeScript
- `hooks/` - Lógica reutilizable
- `context/` - Estado global

---

## 📊 RESUMEN DE PATRONES POR CATEGORÍA

### Arquitectura
1. ✅ Arquitectura en Capas
2. ✅ MVC

### Creacionales (GoF)
3. ✅ Singleton
4. ✅ Factory

### Estructurales (GoF)
5. ✅ Strategy (implícito)

### Comportamiento (GoF)
6. ✅ Observer (Context API)
7. ✅ Template Method

### React Patterns
8. ✅ Custom Hooks
9. ✅ Context API
10. ✅ Container/Presentational
11. ✅ Render Props (implícito)
12. ✅ State Reducer
13. ✅ Compound Components
14. ✅ Controlled Components

### Backend Patterns
15. ✅ Middleware
16. ✅ Service Layer
17. ✅ Repository (implícito)
18. ✅ Interceptor

### Seguridad
19. ✅ Authentication Middleware
20. ✅ RBAC

### Organización
21. ✅ Module Pattern
22. ✅ Separation of Concerns

---

## 🎓 CONCLUSIÓN

El proyecto utiliza **22 patrones de diseño** diferentes, combinando:
- Patrones clásicos de GoF (Singleton, Factory, Observer, Strategy)
- Patrones específicos de React (Hooks, Context API, Container/Presentational)
- Patrones de arquitectura (MVC, Layered Architecture)
- Patrones de seguridad (Middleware, RBAC)

Esta combinación proporciona:
- ✅ Código mantenible y escalable
- ✅ Separación clara de responsabilidades
- ✅ Reutilización de código
- ✅ Facilidad de testing
- ✅ Seguridad robusta

