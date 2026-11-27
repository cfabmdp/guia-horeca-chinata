# 02 - Inventario Nominal y Verificación de Datos HORECA

## Objetivo

Definir el inventario nominal de empresas y entidades del proyecto **Guía HORECA Chinata** organizado por los sectores correspondientes a cada bloque de la aplicación, así como los criterios de validación necesarios antes de publicar datos de contacto, horarios, servicios o coordenadas definitivas.

> **Estado**: Inventario nominal incorporado. Los datos de contacto, horarios, servicios y coordenadas que no procedan de una fuente verificada permanecen marcados como **pendientes de verificación** y no deben inventarse en la interfaz.

---

## Inventario nominal por sector

### 1. Turismo Activo y Centros Hípicos (`¿Qué hacer?`)

- **Turismo Activo**:
  - En Ruta Rutas por Monfragüe
  - Monfragüe Treasure
  - Naturlingua
- **Centros Hípicos**:
  - Centro Hípico La Luz
  - Equitación San Cristóbal

### 2. Hostelería (`¿Dónde comer y beber?`)

- Bar Antares
- Bar IESO Quercus
- Bar Javi
- Bar Montecarlos I
- Bar Oryx
- Bar Piscina Municipal
- Camping Monfragüe
- Casa Bar El Moreno
- Churreria Los 3 chocolates
- I Love Pizza
- Pub Indhala
- Pub la Habana
- Pub Lord Byron
- Pub Oasis
- Restaurante Las Habazas
- Restaurante Venta el Caldero

### 3. Alojamientos Turísticos (`¿Dónde dormir?`)

- Alquiler de Caravanas El Encinar
- Camping Monfragüe
- Casa Rural Cielo de Monfragüe
- Casa Rural del Corral
- Casa Rural El Rincón de Monfragüe
- Casa Rural Encantos de Monfragüe
- Casa Rural Fuente Vieja
- Casa Rural La Solana
- Casa Rural Las Eras
- Casa Rural Posada de Amonaria
- Casa Rural Posada de Monfragüe
- Casa Rural Recuerdos de Monfragüe
- Casa Rural Tía Tomasa
- Hostal Rest. Los Rosales
- Hotel Rural Palacio Haza de la Concepción
- Nomadas de Monfragüe S.L.

---

## Criterios de verificación por ficha

Antes de considerar una ficha como verificada (`isVerified: true`), se validará:

1. **Identificación y categoría**: nombre comercial exacto y tipología confirmada.
2. **Descripción multilingüe**: texto contrastado en `"es"`, `"en"`, `"fr"` y `"pt"`.
3. **Servicios reales** (cuando aplique): `parking`, `wifi`, `pool` u otros atributos comprobados.
4. **Contacto y ubicación**: teléfono real, web oficial y coordenadas GPS verificadas (nunca ficticias).
5. **Fotografía local**: imagen optimizada y autorizada en `public/images/` con fallback seguro.
