import { useState } from 'react';
import { MUNICIPAL_ACTIVITIES, QUE_HACER_COMPANIES } from '../data/guideData.ts';
import type { UiDictionary } from '../data/i18n.ts';
import type { ActivitySubSection, LanguageCode } from '../types/horeca.ts';
import { BlockIcon } from './BlockIcon.tsx';
import { ImageWithFallback } from './ImageWithFallback.tsx';
import { PlacePhotoCard } from './PlacePhotoCard.tsx';
import { RecommenderModal } from './RecommenderModal.tsx';

interface QueHacerViewProps {
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly favoriteIds: readonly string[];
  readonly onToggleFavorite: (id: string) => void;
}

type QueHacerFilter =
  | 'all'
  | 'turismo-activo'
  | 'centro-hipico'
  | 'rutas-naturaleza'
  | 'patrimonio-cultura';

function SubSectionContent({
  sub,
  language,
  copy,
}: {
  readonly sub: ActivitySubSection;
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
}) {
  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-[#2d3e2f]">
      {sub.summary && <p>{sub.summary[language]}</p>}

      {sub.bullets && (
        <ul className="list-disc space-y-1 pl-5">
          {sub.bullets[language].map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      )}

      {sub.links && (
        <div className="space-y-2.5 pt-1">
          {sub.links.map((link, idx) => {
            const href =
              link.externalUrl ??
              (link.lat !== undefined && link.lng !== undefined
                ? `https://www.google.com/maps/dir/?api=1&destination=${link.lat},${link.lng}`
                : undefined);

            return (
              <div key={idx} className="rounded-xl bg-white p-3 shadow-2xs">
                <p className="font-bold text-[#1f2a24]">{link.label[language]}</p>
                {link.detail && (
                  <p className="text-xs text-stone-600">{link.detail[language]}</p>
                )}
                {href && (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 rounded-[40px] bg-[#2e5c3d] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1e4029]"
                  >
                    {copy.actionViewRoute}
                  </a>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function QueHacerView({
  language,
  copy,
  favoriteIds,
  onToggleFavorite,
}: QueHacerViewProps) {
  const [filter, setFilter] = useState<QueHacerFilter>('all');
  const [isRecommenderOpen, setIsRecommenderOpen] = useState(false);
  const [openActivities, setOpenActivities] = useState<Record<string, boolean>>({});
  const [openSubs, setOpenSubs] = useState<Record<string, boolean>>({});

  const visibleCompanies = QUE_HACER_COMPANIES.filter(
    (company) => filter === 'all' || company.categoryKey === filter
  );

  const visibleActivities = MUNICIPAL_ACTIVITIES.filter(
    (activity) => filter === 'all' || activity.categoryKey === filter
  );

  const toggleActivity = (id: string) => {
    setOpenActivities((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSub = (key: string) => {
    setOpenSubs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-4">
      {/* Tarjeta blanca introductoria */}
      <div className="flex items-center gap-4 rounded-[20px] bg-white px-5 py-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
        <BlockIcon blockId="que-hacer" className="h-10 w-10 shrink-0 text-[#7A8C3E]" />
        <p className="text-sm leading-snug text-[#5a6b5e]">{copy.queHacerIntro}</p>
      </div>

      {/* Botón del recomendador inteligente */}
      <button
        type="button"
        onClick={() => setIsRecommenderOpen(true)}
        className="flex w-full items-center justify-center gap-2 rounded-[60px] bg-gradient-to-br from-[#2e5c3d] to-[#1e4029] px-5 py-3 text-base font-bold text-white shadow-[0_4px_12px_rgba(0,0,0,0.15)] transition hover:-translate-y-0.5 hover:from-[#1e4029] hover:to-[#0f2a1a]"
      >
        <span>{copy.recommenderButton}</span>
      </button>

      {/* Filtro rápido de categoría */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-white px-4 py-3 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
        <span className="text-xs font-bold uppercase tracking-wider text-[#5a6b5e]">
          {copy.queHacerSectionTitle}
        </span>
        <select
          aria-label={copy.queHacerSectionTitle}
          value={filter}
          onChange={(event) => setFilter(event.target.value as QueHacerFilter)}
          className="rounded-[40px] border border-stone-300 bg-[#f8f9f5] px-4 py-2 text-xs font-semibold text-[#1f2a24] focus:border-[#2e5c3d] focus:outline-none sm:text-sm"
        >
          <option value="all">{copy.queHacerFilters.all}</option>
          <option value="turismo-activo">{copy.queHacerFilters.turismoActivo}</option>
          <option value="centro-hipico">{copy.queHacerFilters.centrosHipicos}</option>
          <option value="rutas-naturaleza">{copy.queHacerFilters.rutasNaturaleza}</option>
          <option value="patrimonio-cultura">{copy.queHacerFilters.patrimonioCultura}</option>
        </select>
      </div>

      {/* Tarjetas visuales de Turismo Activo y Centros Hípicos */}
      {visibleCompanies.length > 0 && (
        <section className="space-y-3">
          <h2 className="px-1 text-xs font-bold uppercase tracking-wider text-[#5a6b5e]">
            {copy.queHacerCompaniesTitle}
          </h2>
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {visibleCompanies.map((company) => (
              <PlacePhotoCard
                key={company.id}
                item={company}
                language={language}
                copy={copy}
                isFavorite={favoriteIds.includes(company.id)}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        </section>
      )}

      {/* Acordeones de actividades, rutas y patrimonio */}
      {visibleActivities.length > 0 && (
        <section className="space-y-3">
          <h2 className="px-1 text-xs font-bold uppercase tracking-wider text-[#5a6b5e]">
            {copy.queHacerActivitiesTitle}
          </h2>

          <div className="space-y-3">
            {visibleActivities.map((activity) => {
              const isOpen = Boolean(openActivities[activity.id]);
              return (
                <div
                  key={activity.id}
                  id={activity.id}
                  className="overflow-hidden rounded-[20px] bg-white shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => toggleActivity(activity.id)}
                    aria-expanded={isOpen}
                    className="relative flex w-full items-center justify-between gap-4 overflow-hidden px-6 py-5 text-left text-lg font-extrabold text-white"
                  >
                    <ImageWithFallback
                      src={activity.imagePath}
                      alt={activity.title[language]}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div
                      className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/20"
                      aria-hidden="true"
                    />
                    <span className="relative z-10 drop-shadow">{activity.title[language]}</span>
                    <span
                      aria-hidden="true"
                      className={`relative z-10 text-2xl transition-transform duration-200 ${
                        isOpen ? 'rotate-90' : ''
                      }`}
                    >
                      ›
                    </span>
                  </button>

                  {isOpen && (
                    <div className="space-y-3 p-4">
                      {[
                        { key: `${activity.id}-sub1`, sub: activity.sub1 },
                        { key: `${activity.id}-sub2`, sub: activity.sub2 },
                      ].map(({ key, sub }) => {
                        const subOpen = Boolean(openSubs[key]);
                        return (
                          <div
                            key={key}
                            className="overflow-hidden rounded-2xl border border-[#e2e8e0] bg-[#f9faf7]"
                          >
                            <button
                              type="button"
                              onClick={() => toggleSub(key)}
                              aria-expanded={subOpen}
                              className="flex w-full items-center justify-between bg-white px-4 py-3 text-left text-sm font-bold text-[#1f2a24] transition hover:bg-[#f1f5ef]"
                            >
                              <span>{sub.title[language]}</span>
                              <span
                                aria-hidden="true"
                                className={`text-lg transition-transform duration-200 ${
                                  subOpen ? 'rotate-90' : ''
                                }`}
                              >
                                ›
                              </span>
                            </button>

                            {subOpen && (
                              <div className="border-t border-stone-200/80 px-4 py-3">
                                <SubSectionContent sub={sub} language={language} copy={copy} />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <RecommenderModal
        isOpen={isRecommenderOpen}
        language={language}
        copy={copy}
        onClose={() => setIsRecommenderOpen(false)}
        onSelectRecommendation={(rec) => {
          setIsRecommenderOpen(false);
          setFilter('all');
          setOpenActivities((prev) => ({ ...prev, [rec.targetActivityId]: true }));
        }}
      />
    </div>
  );
}
