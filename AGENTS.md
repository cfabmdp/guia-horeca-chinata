# AGENTS.md — HORECA

Guía operativa para agentes y desarrolladores que trabajen en el repositorio **HORECA**.

---

## 1. Principio general y fuente de verdad

- Antes de implementar cualquier funcionalidad o cambio estructural, revisa la especificación correspondiente en `specs/`.
- Si no existe una spec para el alcance pedido, define o actualiza primero el documento en `specs/` antes de escribir código de producción.
- Mantén los cambios estrictamente acotados a lo solicitado.
- **Prototipo inicial provisional**: los datos e imágenes del prototipo inicial son **provisionales hasta validación posterior**. No deben asumirse como definitivos ni acoplar lógica productiva o integraciones reales sin especificación y validación previa.

---

## 2. Stack web moderno y despliegue

- **Gestor de paquetes**: `npm` (`package-lock.json` como lockfile único).
- **Lenguaje**: TypeScript en modo estricto (`"strict": true`). Evitar `any` y aserciones inseguras.
- **Frontend**: Vite + React + Tailwind CSS.
- **Despliegue**: Orientado a despliegue estático en **Netlify** (artefacto de build generado en `dist/`).
- **Calidad de código**: ESLint + Prettier con configuración consistente.
- **Testing**:
  - **Unitario e integración**: Vitest (y Testing Library para componentes cuando aplique).
  - **End-to-End (E2E)**: Playwright para flujos críticos de usuario.

> Cualquier cambio sobre este stack base debe quedar reflejado previamente en `specs/` y en este archivo.

---

## 3. Reglas de commits pequeños

1. **Un cambio lógico por commit**: cada commit debe ser pequeño, atómico y revisable de forma independiente.
2. **No mezclar propósitos**: no combines nuevas funcionalidades con refactors no relacionados, cambios de formato masivos ni limpieza ajena a la tarea.
3. **Formato Conventional Commits**:
   - `feat:` nueva funcionalidad
   - `fix:` corrección de error
   - `docs:` documentación o especificaciones (`AGENTS.md`, `specs/`, `README.md`)
   - `test:` añadir o ajustar pruebas
   - `refactor:` reestructuración sin cambio de comportamiento
   - `chore:` configuración, dependencias o mantenimiento
4. **Revisión previa**: ejecuta `git status` y `git diff` antes de confirmar cambios.
5. **Higiene del repositorio**: nunca hagas commit de secretos, archivos `.env*` con credenciales, dependencias (`node_modules/`), salidas de build (`dist/`) ni artefactos generados o temporales.

---

## 4. Verificación obligatoria antes de cerrar tareas

Ninguna tarea puede darse por terminada sin completar y reportar las comprobaciones aplicables tras la **última** modificación realizada:

1. **Comprobaciones automáticas** (cuando exista código fuente y scripts configurados en `package.json`):
   - Comprobación de tipos (`npm run typecheck` o `npx tsc --noEmit`).
   - Linter (`npm run lint`).
   - Tests relevantes pasando sin omitir ni relajar aserciones (`npm test` / Playwright según aplique).
   - Build de producción estático sin errores (`npm run build`, comprobando la generación limpia de `dist/`).
2. **Verificación funcional y revisión visual**:
   - Para cambios de UI o flujos web, comprobar visualmente el resultado real en navegador (layout, responsive, consola sin errores, estados de carga/error).
3. **Criterios de aceptación**:
   - Contrastar explícitamente el resultado final contra cada criterio de aceptación de la spec en `specs/`.
4. **Reporte honesto**:
   - Indicar qué comandos o comprobaciones se ejecutaron, su resultado exacto y cualquier limitación o paso pendiente si no aplicó alguno (por ejemplo, en fases sin código fuente todavía).
