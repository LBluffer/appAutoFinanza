# Guía de contribución

Gracias por querer contribuir a **AutoFinanzas**. Este documento describe el flujo de trabajo y las herramientas de calidad de código que se usan en el proyecto.

## Configuración del entorno

Requisitos previos:

- [Node.js](https://nodejs.org/) >= 20
- [pnpm](https://pnpm.io/) (package manager del proyecto)

Instalar dependencias:

```bash
pnpm install
```

## Scripts de calidad

El proyecto incluye un conjunto de scripts que se ejecutan de forma encadenada con el comando `quality`:

| Comando             | Descripción                                               |
| ------------------- | --------------------------------------------------------- |
| `pnpm lint`         | Ejecuta ESLint con las reglas de `angular-eslint`.        |
| `pnpm format`       | Formatea el código automáticamente con Prettier.          |
| `pnpm format:check` | Verifica que el código ya está formateado.                |
| `pnpm test`         | Ejecuta los tests unitarios (Vitest) en modo watch.       |
| `pnpm test:ci`      | Ejecuta los tests unitarios una sola vez (para CI/local). |
| `pnpm build`        | Compila la aplicación en modo producción.                 |
| `pnpm quality`      | Ejecuta `lint`, `test:ci` y `build` de forma consecutiva. |

Antes de abrir un Pull Request, asegúrate de que `pnpm quality` pasa sin errores.

## Flujo de trabajo con git

1. Crea una rama a partir de `main` con un nombre descriptivo:

   ```bash
   git checkout -b feat/nombre-de-la-feature
   ```

2. Realiza tus cambios siguiendo las guías de estilo de `AGENTS.md`.
3. Formatea y verifica el código:

   ```bash
   pnpm format && pnpm quality
   ```

4. Crea un commit con un mensaje claro y conciso.
5. Abre un Pull Request dirigido a `main`.
