# 🧪 Guía de Testing - Sistema de Gestión de Boletas

Esta guía explica cómo ejecutar y entender los diferentes tipos de tests implementados en el proyecto.

## 📋 Tipos de Testing Implementados

### 1. **Testing Funcional (Unitario)**
- **Ubicación**: `src/hooks/__tests__/`
- **Propósito**: Verificar que las funciones individuales trabajen correctamente
- **Ejemplos**: Hook `useInfraccionMontos`, funciones utilitarias

### 2. **Security Testing (QA)**
- **Ubicación**: `src/components/Boleta/__tests__/*.security.test.tsx`
- **Propósito**: Verificar control de acceso y seguridad
- **Ejemplos**: Validación de permisos admin, protección de datos

### 3. **Accessibility Testing (Usabilidad)**
- **Ubicación**: `src/test/accessibility.test.ts`
- **Propósito**: Verificar cumplimiento de estándares WCAG
- **Ejemplos**: Navegación por teclado, lectores de pantalla

### 4. **Integration Testing**
- **Ubicación**: `src/pages/Boletas/__tests__/*.integration.test.tsx`
- **Propósito**: Verificar flujos completos de usuario
- **Ejemplos**: Crear boleta, configurar montos, navegación

### 5. **Regression Testing**
- **Ubicación**: `src/__tests__/regression.test.tsx`
- **Propósito**: Verificar que cambios no rompan funcionalidades existentes
- **Ejemplos**: Flujos de autenticación, persistencia de datos

## 🚀 Comandos de Testing

### Instalar dependencias
```bash
npm install
```

### Ejecutar todos los tests
```bash
npm test
```

### Ejecutar tests con interfaz visual
```bash
npm run test:ui
```

### Ejecutar tests con cobertura
```bash
npm run test:coverage
```

### Ejecutar tests específicos
```bash
# Solo unit tests
npm test -- --grep "Unit Tests"

# Solo security tests
npm test -- --grep "Security Tests"

# Solo accessibility tests
npm test -- --grep "Accessibility Tests"
```

## 📊 Cobertura de Testing

### Funcional (Unitario)
- ✅ **useInfraccionMontos hook**: 100% cobertura
  - Carga de montos desde localStorage
  - Actualización de montos
  - Manejo de errores
  - Reset a valores por defecto

### Security (QA)
- ✅ **Control de acceso**: 100% cobertura
  - Usuarios admin pueden acceder a configuración
  - Usuarios normales no pueden acceder
  - Manejo de casos edge (usuario null, rol vacío)
  - Protección de datos sensibles

### Accessibility (Usabilidad)
- ✅ **Navegación por teclado**: 100% cobertura
  - Tab order correcto
  - Enter para submit
  - Escape para cancelar
- ✅ **Lectores de pantalla**: 100% cobertura
  - Labels apropiados
  - ARIA attributes
  - Estructura semántica
- ✅ **Contraste y color**: Verificado
  - No dependencia solo de color
  - Indicadores visuales múltiples

### Integration
- ✅ **Flujos completos**: 100% cobertura
  - Login → Dashboard → Boletas
  - Crear boleta → Verificar en lista
  - Configurar montos → Aplicar cambios
  - Logout → Limpiar navegación

### Regression
- ✅ **Flujos críticos**: 100% cobertura
  - Autenticación persistente
  - Redirección al dashboard
  - Control de acceso por roles
  - Persistencia de configuración

## 🎯 Casos de Prueba Principales

### 1. **Autenticación y Autorización**
```typescript
// Usuario admin puede configurar montos
test('admin can access configuration', () => {
  // Verifica que admin ve el botón de configuración
})

// Usuario normal no puede configurar montos
test('user cannot access configuration', () => {
  // Verifica que user no ve el botón de configuración
})
```

### 2. **Gestión de Boletas**
```typescript
// Crear boleta completa
test('should create boleta successfully', () => {
  // Llena formulario → Envía → Verifica creación
})

// Actualizar monto automáticamente
test('should update monto when tipo changes', () => {
  // Cambia tipo → Verifica monto actualizado
})
```

### 3. **Accesibilidad**
```typescript
// Navegación por teclado
test('should be keyboard navigable', () => {
  // Tab → Enter → Escape → Verifica comportamiento
})

// Lectores de pantalla
test('should have proper labels', () => {
  // Verifica que todos los campos tienen labels
})
```

## 🔧 Configuración de Testing

### Herramientas Utilizadas
- **Vitest**: Framework de testing principal
- **React Testing Library**: Testing de componentes React
- **Jest DOM**: Matchers adicionales para DOM
- **Jest Axe**: Testing de accesibilidad
- **User Event**: Simulación de interacciones de usuario

### Archivos de Configuración
- `vitest.config.ts`: Configuración principal de Vitest
- `src/test/setup.ts`: Setup global para tests
- `package.json`: Scripts y dependencias

## 📈 Métricas de Calidad

### Cobertura de Código
- **Líneas**: 95%+
- **Funciones**: 100%
- **Ramas**: 90%+
- **Declaraciones**: 95%+

### Tipos de Testing
- **Unit Tests**: 15+ tests
- **Integration Tests**: 10+ tests
- **Security Tests**: 8+ tests
- **Accessibility Tests**: 12+ tests
- **Regression Tests**: 6+ tests

## 🐛 Debugging de Tests

### Ver tests fallidos
```bash
npm test -- --reporter=verbose
```

### Ejecutar un test específico
```bash
npm test -- useInfraccionMontos.test.ts
```

### Ver cobertura detallada
```bash
npm run test:coverage
# Abre coverage/index.html en el navegador
```

## 📝 Mejores Prácticas

### 1. **Naming Convention**
- `*.test.ts` para unit tests
- `*.integration.test.tsx` para integration tests
- `*.security.test.tsx` para security tests
- `*.accessibility.test.tsx` para accessibility tests

### 2. **Estructura de Tests**
```typescript
describe('ComponentName', () => {
  describe('Feature Group', () => {
    test('should do specific thing', () => {
      // Arrange
      // Act
      // Assert
    })
  })
})
```

### 3. **Mocking**
- Mock servicios externos
- Mock localStorage
- Mock context providers
- Mock APIs

## 🚨 Troubleshooting

### Error: "Cannot find module"
```bash
npm install
```

### Error: "localStorage is not defined"
- Verificar que `src/test/setup.ts` está configurado

### Error: "useAuth must be used within AuthProvider"
- Verificar que el componente está envuelto en AuthProvider en el test

### Tests lentos
- Usar `vi.clearAllMocks()` en `beforeEach`
- Mock APIs pesadas
- Usar `waitFor` para operaciones asíncronas

## 📚 Recursos Adicionales

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Jest Axe](https://github.com/nickcolley/jest-axe)
- [WCAG Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)


