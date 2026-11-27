# 00 - Setup inicial de HORECA

## Objetivo

Establecer la base documental, técnica y de flujo de trabajo del repositorio **HORECA** (plataforma web para el sector de Hostelería, Restauración y Catering) antes de iniciar la implementación de código.

En concreto, esta fase inicial fija:
- Las reglas operativas del proyecto en `AGENTS.md` (stack web moderno con `npm`, disciplina de commits pequeños y verificación obligatoria previa al cierre de tareas).
- La carpeta `specs/` como punto de partida para especificar cada bloque de trabajo de forma incremental y verificable.

---

## No-objetivos

Queda explícitamente **fuera de alcance** en `00-setup`:
- Inicializar el proyecto Node/Next.js (`package.json`, `node_modules/`, configuración de bundler o framework).
- Diseñar o implementar modelos de datos, base de datos, autenticación, roles o lógica de negocio de HORECA.
- Construir pantallas, componentes de interfaz, rutas API o integraciones externas (TPV, ERP, facturación, proveedores, pasarelas de pago).
- Configurar pipelines de CI/CD, contenedores o entornos de despliegue.

---

## Criterios de aceptación

- [x] Existe `AGENTS.md` en la raíz del proyecto con:
  - Definición del stack web moderno usando `npm` como gestor de paquetes.
  - Reglas claras de commits pequeños y atómicos.
  - Checklist de verificación obligatoria antes de cerrar cualquier tarea.
- [x] Existe la carpeta `specs/` con el archivo `specs/00-setup.md`.
- [x] `specs/00-setup.md` documenta de forma clara y verificable el **Objetivo**, los **No-objetivos** y los **Criterios de aceptación** para HORECA.
- [x] Ambos documentos son consistentes entre sí y no introducen dependencias ni código fuera del alcance de esta fase.
- [x] El estado de Git contiene únicamente los archivos previstos (`AGENTS.md` y `specs/00-setup.md`), listos para revisión y commit inicial.
