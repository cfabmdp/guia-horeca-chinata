import type { BlockId } from '../types/horeca.ts';

interface BlockIconProps {
  readonly blockId: BlockId;
  readonly className?: string;
}

export function BlockIcon({ blockId, className = 'h-12 w-12' }: BlockIconProps) {
  switch (blockId) {
    case 'conoce-malpartida':
      // Marcador de ubicación (pin)
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 1113 0C18.5 15.4 12 21 12 21z"
          />
          <circle cx="12" cy="10.5" r="2.5" />
        </svg>
      );
    case 'que-hacer':
      // Brújula
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <polygon
            points="15.5,8.5 13.4,13.4 8.5,15.5 10.6,10.6"
            strokeLinejoin="round"
            fill="currentColor"
            fillOpacity="0.22"
          />
          <circle cx="12" cy="12" r="1" fill="currentColor" />
        </svg>
      );
    case 'donde-comer-y-beber':
      // Gorro de chef
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6.5 14.5C4.5 14.2 3.2 12.6 3.5 10.6c.3-1.8 1.9-3 3.7-2.9A4.4 4.4 0 0112 4.5a4.4 4.4 0 014.8 3.2c1.8-.1 3.4 1.1 3.7 2.9.3 2-1 3.6-3 3.9v4a1.5 1.5 0 01-1.5 1.5H8a1.5 1.5 0 01-1.5-1.5v-4z"
          />
          <path strokeLinecap="round" d="M6.5 16.5h11M10 10.5v2.5M14 10.5v2.5" />
        </svg>
      );
    case 'donde-dormir':
      // Cama clara y reconocible
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 18V7M21 18v-5a2 2 0 00-2-2H9v7M3 15h18" />
          <rect x="4.5" y="9" width="4" height="3.2" rx="1" fill="currentColor" fillOpacity="0.25" />
          <path strokeLinecap="round" d="M3 18v1.5M21 18v1.5" />
        </svg>
      );
  }
}
