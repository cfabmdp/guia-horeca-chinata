import type { LanguageCode } from '../types/horeca.ts';
import {
  ACCOMMODATION_ITEMS,
  HOSPITALITY_ITEMS,
  MUNICIPAL_ACTIVITIES,
  POINTS_OF_INTEREST,
  QUE_HACER_COMPANIES,
} from '../data/guideData.ts';

export function buildCatalogContext(language: LanguageCode): string {
  const hospitality = HOSPITALITY_ITEMS.map((item) => ({
    id: item.id,
    nombre: item.name,
    categoria: item.categoryKey,
    descripcion: item.description[language],
    ...(item.phone !== undefined ? { telefono: item.phone } : {}),
    ...(item.address !== undefined ? { direccion: item.address } : {}),
    ...(item.webUrl !== undefined ? { web: item.webUrl } : {}),
    ...(item.services !== undefined && Object.keys(item.services).length > 0
      ? { servicios: item.services }
      : {}),
  }));

  const accommodation = ACCOMMODATION_ITEMS.map((item) => ({
    id: item.id,
    nombre: item.name,
    categoria: item.categoryKey,
    descripcion: item.description[language],
    ...(item.phone !== undefined ? { telefono: item.phone } : {}),
    ...(item.address !== undefined ? { direccion: item.address } : {}),
    ...(item.webUrl !== undefined ? { web: item.webUrl } : {}),
    ...(item.services !== undefined && Object.keys(item.services).length > 0
      ? { servicios: item.services }
      : {}),
  }));

  const companies = QUE_HACER_COMPANIES.map((item) => ({
    id: item.id,
    nombre: item.name,
    categoria: item.categoryKey,
    descripcion: item.description[language],
    ...(item.phone !== undefined ? { telefono: item.phone } : {}),
    ...(item.address !== undefined ? { direccion: item.address } : {}),
    ...(item.webUrl !== undefined ? { web: item.webUrl } : {}),
  }));

  const activities = MUNICIPAL_ACTIVITIES.map((act) => ({
    id: act.id,
    titulo: act.title[language],
    resumen: act.sub1.summary?.[language] ?? act.sub1.title[language],
  }));

  const pois = POINTS_OF_INTEREST.map((poi) => ({
    id: poi.id,
    nombre: poi.name[language],
    icono: poi.icon,
  }));

  return JSON.stringify({
    hosteleria: hospitality,
    alojamiento: accommodation,
    turismo_activo_hipica: companies,
    actividades: activities,
    puntos_de_interes: pois,
  });
}
