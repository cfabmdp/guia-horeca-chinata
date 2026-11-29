import { useEffect, useState } from 'react';
import { MUNICIPAL_ACTIVITIES, QUE_HACER_COMPANIES } from '../data/guideData.ts';
import { shuffleItems } from '../utils/shuffle.ts';
import type { UiDictionary } from '../data/i18n.ts';
import type { ActivityBlock, ActivitySubSection, EntityCardItem, LanguageCode, VisualActivityCard } from '../types/horeca.ts';
import { ActivityDetailModal } from './ActivityDetailModal.tsx';
import { ActivityVisualCard } from './ActivityVisualCard.tsx';
import { BlockIcon } from './BlockIcon.tsx';
import { EntityDetailModal } from './EntityDetailModal.tsx';
import { ImageWithFallback } from './ImageWithFallback.tsx';
import { PlacePhotoCard } from './PlacePhotoCard.tsx';
import { RecommenderModal } from './RecommenderModal.tsx';

interface QueHacerViewProps {
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly favoriteIds: readonly string[];
  readonly onToggleFavorite: (id: string) => void;
  readonly scrollToActivityId?: string;
  readonly scrollToSubKey?: string;
  readonly onAskAssistant?: (query: string) => void;
}

function SubSectionContent({
  sub,
  language,
  copy,
  favoriteIds,
  onToggleFavorite,
  onOpenDetail,
}: {
  readonly sub: ActivitySubSection;
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly favoriteIds: readonly string[];
  readonly onToggleFavorite: (id: string) => void;
  readonly onOpenDetail?: (card: VisualActivityCard) => void;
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

      {sub.cards && (
        <div className="grid grid-cols-1 gap-3 pt-1 md:grid-cols-2">
          {sub.cards.map((card) => (
            <ActivityVisualCard
              key={card.id}
              card={card}
              language={language}
              copy={copy}
              isFavorite={favoriteIds.includes(card.id)}
              onToggleFavorite={onToggleFavorite}
              onOpenDetail={onOpenDetail}
            />
          ))}
        </div>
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
                {link.detail && <p className="text-xs text-stone-600">{link.detail[language]}</p>}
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

function AccordionHeader({
  title,
  icon,
  imagePath,
  isOpen,
  onToggle,
}: {
  readonly title: string;
  readonly icon?: string;
  readonly imagePath: string;
  readonly isOpen: boolean;
  readonly onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      className="relative flex w-full items-center justify-between gap-4 overflow-hidden px-6 py-5 text-left text-lg font-extrabold text-white"
    >
      <ImageWithFallback
        src={imagePath}
        alt={title}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/20"
        aria-hidden="true"
      />
      <span className="relative z-10 flex items-center gap-3 drop-shadow">
        {icon && <span aria-hidden="true">{icon}</span>}
        <span>{title}</span>
      </span>
      <span
        aria-hidden="true"
        className={`relative z-10 text-2xl transition-transform duration-200 ${
          isOpen ? 'rotate-90' : ''
        }`}
      >
        ›
      </span>
    </button>
  );
}

function CompanyAccordion({
  id,
  title,
  icon,
  imagePath,
  companies,
  isOpen,
  language,
  copy,
  favoriteIds,
  onToggle,
  onToggleFavorite,
  onOpenDetail,
}: {
  readonly id: string;
  readonly title: string;
  readonly icon: string;
  readonly imagePath: string;
  readonly companies: readonly EntityCardItem[];
  readonly isOpen: boolean;
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly favoriteIds: readonly string[];
  readonly onToggle: () => void;
  readonly onToggleFavorite: (id: string) => void;
  readonly onOpenDetail?: (item: EntityCardItem) => void;
}) {
  return (
    <div id={id} className="overflow-hidden rounded-[20px] bg-white shadow-xs">
      <AccordionHeader
        title={title}
        icon={icon}
        imagePath={imagePath}
        isOpen={isOpen}
        onToggle={onToggle}
      />

      {isOpen && (
        <div className="grid grid-cols-1 gap-3 p-3.5 md:grid-cols-2">
          {companies.map((company) => (
            <PlacePhotoCard
              key={company.id}
              item={company}
              language={language}
              copy={copy}
              isFavorite={favoriteIds.includes(company.id)}
              onToggleFavorite={onToggleFavorite}
              onOpenDetail={onOpenDetail}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ActivityAccordion({
  activity,
  isOpen,
  openSubs,
  language,
  copy,
  favoriteIds,
  onToggle,
  onToggleSub,
  onToggleFavorite,
  onOpenDetail,
}: {
  readonly activity: ActivityBlock;
  readonly isOpen: boolean;
  readonly openSubs: Readonly<Record<string, boolean>>;
  readonly language: LanguageCode;
  readonly copy: UiDictionary;
  readonly favoriteIds: readonly string[];
  readonly onToggle: () => void;
  readonly onToggleSub: (key: string) => void;
  readonly onToggleFavorite: (id: string) => void;
  readonly onOpenDetail?: (card: VisualActivityCard) => void;
}) {
  const subSections = [
    { key: `${activity.id}-sub1`, sub: activity.sub1 },
    ...(activity.sub2 ? [{ key: `${activity.id}-sub2`, sub: activity.sub2 }] : []),
  ];

  return (
    <div id={activity.id} className="overflow-hidden rounded-[20px] bg-white shadow-xs">
      <AccordionHeader
        title={activity.title[language]}
        imagePath={activity.imagePath}
        isOpen={isOpen}
        onToggle={onToggle}
      />

      {isOpen && (
        <div className="space-y-3 p-4">
          {subSections.map(({ key, sub }) => {
            const subOpen = Boolean(openSubs[key]);
            return (
              <div
                key={key}
                className="overflow-hidden rounded-2xl border border-[#e2e8e0] bg-[#f9faf7]"
              >
                <button
                  type="button"
                  onClick={() => onToggleSub(key)}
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
                    <SubSectionContent
                      sub={sub}
                      language={language}
                      copy={copy}
                      favoriteIds={favoriteIds}
                      onToggleFavorite={onToggleFavorite}
                      onOpenDetail={onOpenDetail}
                    />
                  </div>
                )}
              </div>
            );
          })}

          {activity.directCards && (
            <div className="grid grid-cols-1 gap-3 pt-1 md:grid-cols-2">
              {activity.directCards.map((card) => (
                <ActivityVisualCard
                  key={card.id}
                  card={card}
                  language={language}
                  copy={copy}
                  isFavorite={favoriteIds.includes(card.id)}
                  onToggleFavorite={onToggleFavorite}
                  onOpenDetail={onOpenDetail}
                />
              ))}
            </div>
          )}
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
  scrollToActivityId,
  scrollToSubKey,
  onAskAssistant,
}: QueHacerViewProps) {
  const [isRecommenderOpen, setIsRecommenderOpen] = useState(false);
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({});
  const [openSubs, setOpenSubs] = useState<Record<string, boolean>>({});
  const [shuffledCompanies] = useState(() => shuffleItems(QUE_HACER_COMPANIES));
  const [detailItem, setDetailItem] = useState<EntityCardItem | null>(null);
  const [activityDetail, setActivityDetail] = useState<VisualActivityCard | null>(null);

  useEffect(() => {
    if (!scrollToActivityId) return;
    setOpenAccordions((prev) => ({ ...prev, [scrollToActivityId]: true }));
    if (scrollToSubKey) {
      setOpenSubs((prev) => ({ ...prev, [scrollToSubKey]: true }));
    }
    window.setTimeout(() => {
      document.getElementById(scrollToActivityId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }, [scrollToActivityId, scrollToSubKey]);

  const turismoActivoCompanies = shuffledCompanies.filter(
    (c) => c.categoryKey === 'turismo-activo'
  );
  const hipicaCompanies = shuffledCompanies.filter((c) => c.categoryKey === 'centro-hipico');

  const patrimonio       = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-patrimonio');
  const centroVisitantes = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-centro-visitantes');
  const senderismo       = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-senderismo');
  const aves             = MUNICIPAL_ACTIVITIES.find((a) => a.id === 'act-aves');

  // Ficha sintética del Centro de Visitantes Norte derivada de los datos reales existentes
  const centroVisitantesCard: VisualActivityCard | null = centroVisitantes
    ? {
        id: centroVisitantes.id,
        title: centroVisitantes.title,
        badge: {
          es: 'Centro de Visitantes · Monfragüe',
          en: 'Visitor Centre · Monfragüe',
          fr: "Centre d'accueil · Monfragüe",
          pt: 'Centro de Visitantes · Monfragüe',
        },
        description: {
          es: 'Tu punto de partida para descubrir el Parque Nacional de Monfragüe: exposiciones, audiovisuales y equipo especializado para orientarte en rutas, avistamiento de aves rapaces y visitas guiadas.',
          en: 'Your starting point for exploring Monfragüe National Park: exhibitions, audiovisuals and specialist staff to guide you on trails, raptor watching and guided visits.',
          fr: "Votre point de départ pour découvrir le Parc National de Monfragüe : expositions, audiovisuels et équipe spécialisée pour préparer randonnées, observation des rapaces et visites guidées.",
          pt: 'O seu ponto de partida para explorar o Parque Nacional de Monfragüe: exposições, audiovisuais e equipa especializada para orientá-lo em trilhos, observação de aves de rapina e visitas guiadas.',
        },
        imagePath: centroVisitantes.imagePath,
        lat: centroVisitantes.sub1.links?.[0]?.lat,
        lng: centroVisitantes.sub1.links?.[0]?.lng,
        // Phone extracted from summary text: "Tel. 927 27 49 73"
        phone: '+34927274973',
        externalUrl: 'https://turismomonfrague.es/centro-interpretacion/centro-de-visitantes-norte/',
      }
    : null;

  const toggleAccordion = (id: string) => {
    setOpenAccordions((prev) => ({ ...prev, [id]: !prev[id] }));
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

      {/* Orden de secciones:
          1. Centro de Visitantes Norte (ficha directa)
          2. Patrimonio Cultural
          3. Turismo Activo
          4. Senderismo
          5. Observación de Aves
          6. Rutas a Caballo */}
      <section aria-label="Actividades" className="space-y-3">
        {/* Centro de Visitantes Norte: ficha directa en lugar de acordeón */}
        {centroVisitantesCard && (
          <div id="act-centro-visitantes">
            <ActivityVisualCard
              card={centroVisitantesCard}
              language={language}
              copy={copy}
              onOpenDetail={setActivityDetail}
            />
          </div>
        )}

        {patrimonio && (
          <ActivityAccordion
            activity={patrimonio}
            isOpen={Boolean(openAccordions[patrimonio.id])}
            openSubs={openSubs}
            language={language}
            copy={copy}
            favoriteIds={favoriteIds}
            onToggle={() => toggleAccordion(patrimonio.id)}
            onToggleSub={toggleSub}
            onToggleFavorite={onToggleFavorite}
            onOpenDetail={setActivityDetail}
          />
        )}

        <CompanyAccordion
          id="act-turismo-activo"
          title={copy.queHacerTurismoActivoTitle}
          icon="🧭"
          imagePath="images/que-hacer/turismo-activo.jpg"
          companies={turismoActivoCompanies}
          isOpen={Boolean(openAccordions['act-turismo-activo'])}
          language={language}
          copy={copy}
          favoriteIds={favoriteIds}
          onToggle={() => toggleAccordion('act-turismo-activo')}
          onToggleFavorite={onToggleFavorite}
          onOpenDetail={setDetailItem}
        />

        {senderismo && (
          <ActivityAccordion
            activity={senderismo}
            isOpen={Boolean(openAccordions[senderismo.id])}
            openSubs={openSubs}
            language={language}
            copy={copy}
            favoriteIds={favoriteIds}
            onToggle={() => toggleAccordion(senderismo.id)}
            onToggleSub={toggleSub}
            onToggleFavorite={onToggleFavorite}
            onOpenDetail={setActivityDetail}
          />
        )}

        {aves && (
          <ActivityAccordion
            activity={aves}
            isOpen={Boolean(openAccordions[aves.id])}
            openSubs={openSubs}
            language={language}
            copy={copy}
            favoriteIds={favoriteIds}
            onToggle={() => toggleAccordion(aves.id)}
            onToggleSub={toggleSub}
            onToggleFavorite={onToggleFavorite}
            onOpenDetail={setActivityDetail}
          />
        )}

        <CompanyAccordion
          id="act-hipica"
          title={copy.queHacerHipicaTitle}
          icon="🐎"
          imagePath="images/que-hacer/centro-hipico.jpg"
          companies={hipicaCompanies}
          isOpen={Boolean(openAccordions['act-hipica'])}
          language={language}
          copy={copy}
          favoriteIds={favoriteIds}
          onToggle={() => toggleAccordion('act-hipica')}
          onToggleFavorite={onToggleFavorite}
          onOpenDetail={setDetailItem}
        />
      </section>

      <RecommenderModal
        isOpen={isRecommenderOpen}
        language={language}
        copy={copy}
        onClose={() => setIsRecommenderOpen(false)}
        onSelectRecommendation={(rec) => {
          setIsRecommenderOpen(false);
          setOpenAccordions((prev) => ({ ...prev, [rec.targetActivityId]: true }));
          const subKey = rec.targetSubKey;
          if (subKey) {
            setOpenSubs((prev) => ({ ...prev, [subKey]: true }));
          }
          window.setTimeout(() => {
            document.getElementById(rec.targetActivityId)?.scrollIntoView?.({
              behavior: 'smooth',
              block: 'start',
            });
          }, 60);
        }}
      />

      <EntityDetailModal
        item={detailItem}
        language={language}
        copy={copy}
        onClose={() => setDetailItem(null)}
        onAskAssistant={onAskAssistant}
      />

      <ActivityDetailModal
        card={activityDetail}
        language={language}
        copy={copy}
        onClose={() => setActivityDetail(null)}
        onAskAssistant={onAskAssistant}
      />
    </div>
  );
}
