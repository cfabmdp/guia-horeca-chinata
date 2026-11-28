# 01 - MVP Base de Guía HORECA Chinata

## Objetivo

Definir la base estable del MVP web de **Guía HORECA Chinata** sobre el stack `Vite + React + TypeScript (strict: true) + Tailwind CSS` con `npm`, orientado a **despliegue estático en Netlify** (`dist/`).

Esta especificación establece la arquitectura funcional, las capacidades base de interfaz y los contratos mínimos necesarios para construir un prototipo navegable, multilingüe y resiliente usando **datos e imágenes provisionales hasta validación posterior** (según `AGENTS.md`).

---

## Alcance funcional (`01-mvp`)

### 1. Los 4 bloques principales de la guía

La estructura de navegación y contenido del MVP se organiza exactamente en **4 bloques**:

1. **Conoce Malpartida**: contexto local, historia, patrimonio, entorno natural y puntos de interés de Malpartida de Plasencia y su entorno Chinata.
2. **¿Qué hacer?**: rutas, actividades culturales, naturaleza y experiencias en la zona.
3. **¿Dónde comer y beber?**: restaurantes, bares, tapeo, gastronomía local y oferta vinculada al producto de la zona.
4. **¿Dónde dormir?**: opciones de alojamiento (hoteles, casas rurales, apartamentos turísticos y similares).

Cada bloque debe permitir navegar desde la cuadrícula principal hacia una vista interior de detalle con cabecera del color del bloque, filtro de subcategoría, lectura por voz (`Leer`) del contenido visible activo en el idioma seleccionado (cancelando la locución previa al detener o cambiar de vista) y tarjetas visuales de fichas provisionales.

### 1.1 Estructura de pantallas y estética del prototipo

1. **Pantalla inicial de selección de idioma**:
   - Vista a pantalla completa con fondo local de Malpartida y tarjeta central translúcida (`backdrop-blur`), logotipo `GUÍA HORECA CHINATA - MALPARTIDA DE PLASENCIA`, texto `Select your language`, cuadrícula 2x2 de banderas circulares (`ES`, `EN`, `FR`, `PT`) y tira de logos institucionales en la parte inferior.
   - Se muestra **siempre al abrir o recargar la aplicación**; al seleccionar un idioma se accede a la pantalla principal (Home), pudiendo reabrir el selector desde la cabecera.
2. **Pantalla principal (Home)**:
   - Cabecera blanca sticky distribuida en 3 bloques horizontales sin título textual: logo de la app a la izquierda, píldora de clima (hoy y mañana) en el centro, y selector de idioma, compartir y favoritos con contador rojo a la derecha.
   - Hero centrado con logo enriquecido encima del título en verde (`#2e5c3d`) con salto de línea explícito (`Descubre` / `Malpartida de Plasencia`) y subtítulo.
   - Cuadrícula 2x2 de tarjetas grandes (`rounded-[20px]`), franja superior translúcida con icono Tabler blanco (`ti-map-pin`, `ti-compass`, `ti-chef-hat`, `ti-bed`) y franja inferior más intensa con título blanco en negrita y colores exactos por bloque: `Conoce Malpartida` (`#8AB0BE`), `¿Qué hacer?` (`#7A8C3E`), `¿Dónde comer y beber?` (`#C2603A`) y `¿Dónde dormir?` (`#e8c45a`).
   - Recomendador limpio y acceso a favoritos sin romper la jerarquía visual, además de footer blanco fijo inferior con la tira de logos institucionales provisionales (*Ayuntamiento*, *Espacios Digitalex*, *Red CIT Circular FAB*, *Diputación de Cáceres*).
3. **Pantallas interiores de cada bloque**:
   - **Conoce Malpartida** (`#8AB0BE`): carrusel táctil de 6 diapositivas con texto inferior translúcido e indicadores, más acordeón colapsable de puntos de interés con acceso a indicaciones.
   - **¿Qué hacer?** (`#7A8C3E`): tarjeta blanca introductoria, botón `"Recomendador inteligente"` (modal con 3 filtros) y organización homogénea mediante 6 acordeones desplegables en este orden exacto: `Centro de Visitantes Norte`, `Turismo activo` (con sus 3 empresas), `Hípica` (con sus 2 centros hípicos), `Patrimonio Cultural` (con fichas visuales compactas dentro de *Monumentos y yacimientos* y *Eventos y tradiciones*), `Senderismo` (sub-acordeón *Recomendaciones generales* seguido directamente de fichas visuales compactas de rutas) y `Avistamiento de Aves` (sub-acordeón *Recomendaciones generales* seguido directamente de fichas visuales compactas de puntos de observación).
   - **¿Dónde comer y beber?** (`#C2603A`): tarjeta introductoria, barra blanca de filtro por categoría (`Todos`, `Desayuno/Cafetería`, `Restaurante`, `Bar/Cafetería`, `Pub`) y tarjetas `.image-card` compactas con badges de tipo, favorito y acciones disponibles.
   - **¿Dónde dormir?** (`#e8c45a`): tarjeta introductoria, barra blanca de filtro por tipo/servicios (`Todos`, `Parking`, `WiFi`, `Piscina`, etc.) y tarjetas `.image-card` compactas con badges de tipo y servicios, favorito y acciones disponibles.
   - **Favoritos** (`#f8b195`): vista interior dedicada accesible desde la cabecera, con botón `"← Volver"`, `"Leer"` y tarjetas guardadas en `localStorage` o estado vacío claro.
   - **Regla de no invención de datos**: las fichas sin teléfono, web, horario o coordenadas verificadas en `specs/02-datos-horeca.md` no mostrarán datos inventados ni botones falsos; solo mostrarán su nombre, categoría, resumen prudente y estado pendiente de verificación.

### 2. Soporte multilingüe en 4 idiomas (`i18n`)

El MVP debe soportar exactamente **4 idiomas**, identificados por los códigos:

- `"es"` — Español (idioma por defecto)
- `"en"` — Inglés
- `"fr"` — Francés
- `"pt"` — Portugués

Requisitos de internacionalización:
- Selector de idioma accesible y visible en la cabecera o navegación principal.
- Cambio reactivo en toda la interfaz: navegación, títulos y descripciones de los 4 bloques, textos de interfaz, widget de clima, favoritos, recomendador y estados vacíos/error.
- Persistencia opcional de la preferencia de idioma en `localStorage` con validación de código permitido (`"es" | "en" | "fr" | "pt"`) y fallback seguro a `"es"` ante claves faltantes o valores inválidos.

### 3. Módulo de clima

- Mostrar la información meteorológica actual (y opcionalmente previsión resumida) para la zona de Malpartida de Plasencia / entorno Chinata.
- Utilizar una fuente compatible con frontend estático sin exponer claves privadas en el cliente (por ejemplo, Open-Meteo).
- Manejar de forma explícita los estados de **carga**, **datos disponibles** y **error/sin conexión**, ofreciendo un fallback degradado limpio que nunca bloquee ni rompa el resto de la página.
- Etiquetas, unidades y descripciones del estado meteorológico adaptadas a los 4 idiomas (`"es"`, `"en"`, `"fr"`, `"pt"`).

### 4. Favoritos persistentes en `localStorage`

- Permitir al usuario marcar y desmarcar elementos de la guía como favoritos desde las tarjetas y vistas de detalle.
- Ofrecer una vista o filtro dedicado para consultar los favoritos guardados, con indicador visual del estado guardado y un estado vacío claro cuando no haya ninguno.
- Persistir la lista de identificadores favoritos en `localStorage` bajo una clave específica y versionada del proyecto.
- Lectura y escritura defensiva: tolerar `localStorage` no disponible (modo privado/restricciones) o datos corruptos sin provocar errores en tiempo de ejecución.

### 5. Recomendador limpio

- Incluir un recomendador interactivo sencillo y libre de ruido visual para ayudar al visitante a decidir qué ver, hacer, comer o dónde alojarse.
- Basado en pocos criterios comprensibles (por ejemplo: bloque/tipo de plan, momento del día o duración, y preferencia o contexto meteorológico) que devuelva sugerencias acotadas, claras y explicables a partir de las fichas disponibles.
- Completamente traducido a los 4 idiomas (`"es"`, `"en"`, `"fr"`, `"pt"`) e integrado con las acciones de ver detalle y guardar en favoritos.

### 6. Diseño responsive (móvil, tablet y PC)

- Enfoque *mobile-first* con Tailwind CSS, garantizando una experiencia cómoda y legible en:
  - **Móvil** (pantallas estrechas, navegación táctil accesible y tarjetas en columna única sin desbordamientos horizontales).
  - **Tablet** (rejilla intermedia equilibrada y jerarquía clara).
  - **PC / Escritorio** (aprovechamiento del ancho máximo con rejillas multi-columna y navegación directa).
- Accesibilidad básica cuidada: contraste suficiente, foco visible en navegación por teclado, etiquetas semánticas y botones con tamaño táctil adecuado.

### 7. Estructura de imágenes locales en `public/images/` con fallback

- Todas las imágenes de tarjetas y fondos deben servirse de forma local como `.jpg` reales (con respaldo en `public/images/fallback/placeholder.svg`) desde `public/images/` para evitar enlaces externos rotos y garantizar un build estático autocontenido en Netlify.
- Convención de estructura recomendada bajo `public/images/`:
  - `public/images/conoce-malpartida/`
  - `public/images/que-hacer/`
  - `public/images/donde-comer-y-beber/`
  - `public/images/donde-dormir/`
  - `public/images/fallback/` (imagen o recursos de respaldo genéricos)
- Implementar un componente o patrón de imagen reutilizable que:
  - Resuelva correctamente la ruta relativa al `BASE_URL` de Vite.
  - Capture errores de carga (`onError`) o ausencia de imagen y muestre automáticamente una imagen local de fallback (evitando iconos rotos del navegador) sin entrar en bucles infinitos de reintento.
  - Incluya atributos `alt` descriptivos y traducidos.
- **Provisionalidad**: tanto las imágenes alojadas en `public/images/` como los textos, horarios o ubicaciones de ejemplo de esta fase son **provisionales hasta validación posterior**.

---

## No-objetivos (fuera de alcance en `01-mvp`)

Queda explícitamente **fuera de alcance** en esta especificación:

- **Datos definitivos de empresas y rutas verificadas**: la recopilación, verificación, fichas reales de negocios, contactos confirmados, horarios definitivos, tracks GPS validados y fotografía final quedan reservados para **`specs/02-datos-horeca.md`**.
- Backend propio, base de datos, autenticación de usuarios, roles o panel de administración/CMS.
- Reservas en línea, pasarelas de pago o integraciones que requieran credenciales secretas.
- Funcionalidades PWA avanzadas/offline completo o analítica de terceros no especificada.

---

## Requisitos técnicos y despliegue estático

- **Stack**: Vite + React + TypeScript (`"strict": true`, prohibido `any` y aserciones inseguras) + Tailwind CSS, gestionado con `npm` (`package-lock.json`).
- **Modelado tipado**: tipos estrictos en TypeScript para idiomas (`"es" | "en" | "fr" | "pt"`), identificadores de los 4 bloques, fichas provisionales, estado del clima y persistencia de favoritos.
- **Build estático en Netlify**: `npm run build` debe generar una salida limpia y autocontenida en `dist/`, sin rutas absolutas rotas ni dependencias de servidor Node en runtime.
- **Calidad y pruebas**: configuración consistente de ESLint + Prettier y pruebas unitarias/de integración con Vitest (cubriendo al menos lógica de favoritos en `localStorage`, i18n/fallback, recomendador y manejo resiliente de clima/imágenes).

---

## Criterios de aceptación

- [ ] Existen y son navegables exactamente los **4 bloques**: `Conoce Malpartida`, `¿Qué hacer?`, `¿Dónde comer y beber?` y `¿Dónde dormir?`.
- [ ] El selector de idioma permite cambiar entre **`"es"`**, **`"en"`**, **`"fr"`** y **`"pt"`**, actualizando interfaz, bloques, clima, favoritos y recomendador, con fallback seguro a `"es"`.
- [ ] El módulo de clima muestra datos meteorológicos de la zona cuando hay conexión y gestiona limpiamente los estados de carga y error sin romper la interfaz.
- [ ] Los favoritos se guardan en `localStorage`, persisten tras recargar la página, toleran `localStorage` inválido/no disponible y muestran un estado vacío claro cuando no hay elementos.
- [ ] El recomendador limpio permite filtrar/seleccionar criterios básicos y devuelve recomendaciones comprensibles en los 4 idiomas.
- [ ] La interfaz es responsive en **móvil, tablet y PC** sin desbordamiento horizontal ni errores de consola.
- [ ] Las imágenes locales siguen la estructura bajo `public/images/` y muestran un fallback limpio si un archivo falta o falla al cargar.
- [ ] Todos los datos e imágenes iniciales quedan documentados/identificados como **provisionales**, sin incluir datos definitivos de empresas ni rutas verificadas (reservados para `specs/02-datos-horeca.md`).
- [ ] Tras la última modificación de implementación, pasan sin errores `typecheck`, `lint`, tests relevantes (`npm test`), `npm run build` (generando `dist/`) y la revisión visual en navegador.

---

## Tareas pendientes identificadas en iteraciones posteriores

- [ ] **Imágenes individuales para Conoce Malpartida y Agenda**: Pendiente: introducir imágenes individuales para los eventos y los sitios/puntos de interés del pueblo (Conoce Malpartida / Agenda). Actualmente las fichas visuales de monumentos, eventos, rutas de senderismo y puntos de observación de aves reutilizan imágenes de categoría genéricas; cada ficha debería apuntar a su propia fotografía real una vez que se disponga de ellas.
