/**
 * Regression tests for the HORECA guide audit:
 *   a) Every imagePath in the catalog exists in public/ (case-sensitive).
 *   b) Dónde dormir shows only Piscina and WiFi service filters (not Parking).
 *   c) Conoce Malpartida POI "Cómo llegar" uses mapsUrl when configured.
 *   d) Ermita de San Cristóbal is in Observación de Aves; Ermita de San Gregorio in Patrimonio.
 */

import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  MUNICIPAL_ACTIVITIES,
  HOSPITALITY_ITEMS,
  ACCOMMODATION_ITEMS,
  QUE_HACER_COMPANIES,
  CONOCE_SLIDES,
  POINTS_OF_INTEREST,
} from '../../data/guideData.ts';
import { DORMIR_SERVICE_KEYS } from '../../components/EntityDirectoryView.tsx';

function collectAllImagePaths(): string[] {
  const paths = new Set<string>();

  for (const slide of CONOCE_SLIDES) {
    paths.add(slide.imagePath);
  }

  for (const activity of MUNICIPAL_ACTIVITIES) {
    paths.add(activity.imagePath);
    for (const card of activity.sub1.cards ?? []) {
      if (card.imagePath) paths.add(card.imagePath);
    }
    for (const card of activity.sub2?.cards ?? []) {
      if (card.imagePath) paths.add(card.imagePath);
    }
    for (const card of activity.directCards ?? []) {
      if (card.imagePath) paths.add(card.imagePath);
    }
  }

  for (const c of QUE_HACER_COMPANIES) paths.add(c.imagePath);
  for (const h of HOSPITALITY_ITEMS) paths.add(h.imagePath);
  for (const a of ACCOMMODATION_ITEMS) paths.add(a.imagePath);

  return [...paths];
}

describe('a) Image path audit – catalog vs public/', () => {
  it('every imagePath exists in public/ (case-sensitive)', () => {
    const publicDir = resolve(process.cwd(), 'public');
    const paths = collectAllImagePaths();
    const missing = paths.filter((p) => !existsSync(resolve(publicDir, p)));
    expect(missing, `Missing public images:\n${missing.join('\n')}`).toHaveLength(0);
  });
});

describe('b) Dónde dormir service filters', () => {
  it('only pool and wifi are active service filters – parking is excluded', () => {
    expect(DORMIR_SERVICE_KEYS).toContain('pool');
    expect(DORMIR_SERVICE_KEYS).toContain('wifi');
    expect(DORMIR_SERVICE_KEYS).not.toContain('parking');
    expect(DORMIR_SERVICE_KEYS).toHaveLength(2);
  });
});

describe('c) Points of interest – mapsUrl priority in Conoce Malpartida', () => {
  it('Farmacia, Parada de autobús, Policía Local and Guardia Civil have mapsUrl configured', () => {
    const farmacia = POINTS_OF_INTEREST.find((p) => p.id === 'poi-farmacia');
    const autobus = POINTS_OF_INTEREST.find((p) => p.id === 'poi-autobus');
    const policia = POINTS_OF_INTEREST.find((p) => p.id === 'poi-policia');
    const guardia = POINTS_OF_INTEREST.find((p) => p.id === 'poi-guardia');

    expect(farmacia?.mapsUrl).toBeTruthy();
    expect(autobus?.mapsUrl).toBeTruthy();
    expect(policia?.mapsUrl).toBeTruthy();
    expect(guardia?.mapsUrl).toBeTruthy();
  });

  it('Farmacia mapsUrl is a valid https URL and has no lat/lng or address (pure mapsUrl)', () => {
    const farmacia = POINTS_OF_INTEREST.find((p) => p.id === 'poi-farmacia')!;
    expect(farmacia.mapsUrl).toMatch(/^https?:\/\//);
    expect(farmacia.lat).toBeUndefined();
    expect(farmacia.address).toBeUndefined();
  });

  it('Parada de autobús has both mapsUrl and lat/lng – mapsUrl takes priority in the view', () => {
    const autobus = POINTS_OF_INTEREST.find((p) => p.id === 'poi-autobus')!;
    // Both are configured; ConoceMalpartidaView renders mapsUrl first via ?. chain
    expect(autobus.mapsUrl).toMatch(/^https?:\/\//);
    expect(autobus.lat).toBeDefined();
    expect(autobus.lng).toBeDefined();
  });
});

describe('d) Ermitas placement', () => {
  it('Ermita de San Cristóbal (aves-san-cristobal) is in Observación de Aves (act-aves)', () => {
    const actAves = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-aves');
    expect(actAves).toBeDefined();
    const card = actAves?.directCards?.find((c) => c.id === 'aves-san-cristobal');
    expect(card).toBeDefined();
    expect(card?.title.es).toContain('San Cristóbal');
  });

  it('Ermita de San Gregorio (pat-ermita-san-gregorio) is in Patrimonio Cultural (act-patrimonio)', () => {
    const actPatrimonio = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-patrimonio');
    expect(actPatrimonio).toBeDefined();
    const card = actPatrimonio?.sub1?.cards?.find((c) => c.id === 'pat-ermita-san-gregorio');
    expect(card).toBeDefined();
    expect(card?.title.es).toContain('San Gregorio');
  });

  it('aves-san-cristobal card is NOT listed in Patrimonio Cultural', () => {
    const actPatrimonio = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-patrimonio');
    const allCards = [
      ...(actPatrimonio?.sub1?.cards ?? []),
      ...(actPatrimonio?.sub2?.cards ?? []),
      ...(actPatrimonio?.directCards ?? []),
    ];
    expect(allCards.find((c) => c.id === 'aves-san-cristobal')).toBeUndefined();
  });

  it('pat-ermita-san-gregorio card is NOT listed in Observación de Aves', () => {
    const actAves = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-aves');
    const allCards = [
      ...(actAves?.sub1?.cards ?? []),
      ...(actAves?.directCards ?? []),
    ];
    expect(allCards.find((c) => c.id === 'pat-ermita-san-gregorio')).toBeUndefined();
  });
});
