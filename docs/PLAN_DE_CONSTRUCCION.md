# Plan de construcción — AutoFinanzas

> Plan de acción para construir la aplicación **AutoFinanzas** (gestión de finanzas personales).
> Tecnología: **Angular 22** (standalone, signals), **TailwindCSS 4**, **Vitest** para pruebas.
> Estado del documento: **implementación completa de las fases 0–7**.

---

## 1. Objetivo y alcance

Construir una SPA que permita al usuario:

1. **Autenticarse** (login) y proteger las rutas internas.
2. **Gestionar finanzas** a través de apartados dedicados:
   - **Ingresos**
   - **Egresos/ Gastos**
   - **Tipos de gastos** (categorías)
   - **Resumen total de gastos**
3. **Registrar y visualizar** la información mediante **formularios** y **grillas** (tablas).

### Funcionalidades principales

| Apartado       | Funcionalidad                                     |
| -------------- | ------------------------------------------------- |
| Login          | Autenticación, sesión persistente, guard de rutas |
| Dashboard      | Resumen general, sitios distintas/totales         |
| Ingresos       | Alta/edición/borrado, grilla, total               |
| Egresos        | Alta/edición/borrado, grilla, total               |
| Tipos de gasto | Crud de categorías, asociadas a los egresos       |
| Resumen        | Suma total de gastos, agrupación por tipo         |

---

## 2. Stack y convenciones

- **Framework:** Angular 22 (standalone components, sin NgModules).
- **Estado:** signals (`signal`, `computed`, `linkedSignal`) y Signal Forms.
- **Estilos:** TailwindCSS 4 (ya configurado con PostCSS).
- **Moneda global:** Peso chileno (**CLP**), formateado mediante el pipe compartido `ClpPipe` en `shared/pipes` y usado de forma global en el proyecto.
- **Tests:** Vitest (`ng test`), accesibilidad con reglas de `angular-eslint`.
- **Calidad:** `pnpm lint`, `pnpm format`, `pnpm build`, CI en GitHub.
- **Package manager:** pnpm.

> Consultar `AGENTS.md` para las guías de estilo y buenas prácticas obligatorias.

---

## 3. Arquitectura propuesta

```
src/app/
├── core/               # servicios y guards globales
│   ├── auth/
│   │   ├── auth.service.ts
│   │   └── auth.guard.ts
│   └── services/
├── shared/             # componentes/pipes reutilizables
│   ├── components/     # grilla, campo de formulario, etc.
│   └── pipes/
├── features/           # módulos por apartado (lazy-loading)
│   ├── auth/
│   │   └── login/      # LoginComponent, login.routes.ts
│   ├── dashboard/       # Resumen general
│   ├── ingresos/
│   ├── egresos/
│   └── tipos-gasto/
├── models/             # interfaces y tipos de dominio
├── data/               # acceso a datos (servicios, mock/persistencia)
├── app.routes.ts       # rutas raíz con lazy-loading
└── app.ts
```

**Rutas propuestas:**

| Ruta           | Guard       | Descripción               |
| -------------- | ----------- | ------------------------- |
| `/login`       | no          | Formulario de acceso      |
| `/`            | `AuthGuard` | Dashboard                 |
| `/ingresos`    | `AuthGuard` | Gestión de ingresos       |
| `/egresos`     | `AuthGuard` | Gestión de egresos        |
| `/tipos-gasto` | `AuthGuard` | Gestión de tipos de gasto |

Todas las rutas de características se cargan de forma **lazy**.

---

## 4. Modelo de datos

```ts
export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  password: string; // solo mock; en producción usar backend con hash
}

export interface TipoGasto {
  id: string;
  nombre: string;
  color?: string;
}

export interface Ingreso {
  id: string;
  concepto: string;
  monto: number;
  fecha: string; // ISO
}

export interface Egreso {
  id: string;
  concepto: string;
  monto: number;
  fecha: string; // ISO
  tipoGastoId: string;
}
```

### Persistencia

Fase inicial: **`localStorage`** con servicios que simulan una API.
Fase posterior: sustituible por un servicio HTTP real (interfaz común).

---

## 5. Plan de construcción por fases

### Fase 0 — Cimientos

- [x] Configurar herramienta de calidad (ESLint, Prettier, scripts, CI).
- [x] Definir `core/services` base y modelo de datos (`Fase 4`).

### Fase 1 — Autenticación (Login)

- [x] `AuthService` (login, logout, estado de sesión) con signals.
- [x] `LoginComponent` con Signal Form y validaciones.
- [x] `AuthGuard` que redirija a `/login` si no hay sesión.
- [x] Rutas `/login` y protección de rutas internas.
- [x] Persistencia de sesión en `localStorage`.
- [x] Tests del servicio y del guard.

### Fase 2 — Layout principal

- [x] Componente `Dashboard` con shell (header, nav, outlet).
- [x] Menú de navegación de los distintos apartados.
- [x] Reglas de lazy-loading de los módulos.

### Fase 3 — Tipos de gasto

- [x] `TipoGastoService` (CRUD sobre `localStorage`).
- [x] Grilla de tipos y formulario de alta/edición.
- [x] Tests unitarios.

### Fase 4 — Ingresos

- [x] `IngresoService` (CRUD).
- [x] Formulario de ingreso (señal, validación de montos).
- [x] Grilla de ingresos con orden y total.
- [x] Tests unitarios.

### Fase 5 — Egresos

- [x] `EgresoService` (CRUD) asociado a `TipoGasto`.
- [x] Formulario de egreso con **selector de tipo de gasto**.
- [x] Grilla de egresos con total.
- [x] Tests unitarios.

### Fase 6 — Resumen e informes

- [x] **Suma total de gastos** computada por signals.
- [x] Totales agrupados por **tipo de gasto**.
- [x] Vista de resumen en el dashboard (tarjetas de totales y tendencia).
- [x] Tests de los cómputos derivados (`computed`).

### Fase 7 — Pulido y accesibilidad

- [x] Auditoría AXE y WCAG AA (foco, contraste, ARIA).
- [x] Validaciones de formularios consistentes y mensajes de error.
- [x] Estados vacíos y de carga en las grillas.
- [ ] Pruebas e2e (opcional).

---

## 6. Buenas prácticas clave aplicables

- **Signals** para estado y estado derivado con `computed`.
- **Signal Forms** (`@angular/forms/signals`) para los formularios.
- **Componentes pequeños** enfocados en una sola responsabilidad.
- **Lazy-loading** de cada `feature`.
- Uso de `input()` / `output()` / `model()` en vez de `@Input`/`@Output`.
- Para tablas, un componente de **grilla reutilizable** en `shared`.
- **Sin `ngClass`/`ngStyle`**: bindings de clase/estilo directos.
- Control de flujo nativo (`@if`, `@for`, `@switch`).
- Accesible por defecto: `label` asociado, `aria-describedby` para errores, `aria-live` para totales/cambios.

---

## 7. Criterios de aceptación (definidos antes de empezar)

1. Disponer de un usuario demo que permite ingresar al sistema.
2. Sin sesión activa, todas las rutas internas redirigen a `/login`.
3. Permitir dar de alta, editar y eliminar ingresos, egresos y tipos de gasto.
4. Mostrar la **suma total de gastos** correctamente calculada.
5. Permitir **filtrar/agrupar** gastos por tipo de gasto.
6. Todos los formularios validan y muestran errores accesibles.
7. `pnpm quality` pasa en verde.
8. Cumplir plenamente con `angular-eslint` sin warnings.

---

## 8. Entregables al final de cada fase

- Código en la rama correspondiente.
- Test unitarios de servicios, guards y cómputos.
- Actualización opcional de este plano si cambia el alcance.
- Un PR por feature (con descripción, cambios y verificación).
