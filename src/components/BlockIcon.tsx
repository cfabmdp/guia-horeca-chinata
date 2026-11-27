import type { BlockId } from '../types/horeca.ts';

interface BlockIconProps {
  readonly blockId: BlockId;
  readonly className?: string;
}

/**
 * Iconos SVG fieles a Tabler Icons usados en docs/boceto-original.html:
 * ti-map-pin, ti-compass, ti-chef-hat, ti-bed (rejilla 24x24, strokeWidth 2).
 */
export function BlockIcon({ blockId, className = 'h-12 w-12' }: BlockIconProps) {
  switch (blockId) {
    case 'conoce-malpartida':
      // ti-map-pin
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" />
          <path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z" />
        </svg>
      );
    case 'que-hacer':
      // ti-compass
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M8 16l2 -6l6 -2l-2 6l-6 2" />
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3v2" />
          <path d="M12 19v2" />
          <path d="M3 12h2" />
          <path d="M19 12h2" />
        </svg>
      );
    case 'donde-comer-y-beber':
      // ti-chef-hat
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M12 3c1.918 0 3.52 1.35 3.91 3.151a4 4 0 0 1 2.09 7.723v7.126h-12v-7.126a4 4 0 1 1 2.092 -7.723a4 4 0 0 1 3.908 -3.151z" />
          <path d="M6.161 17.009l11.839 -.009" />
        </svg>
      );
    case 'donde-dormir':
      // ti-bed
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <circle cx="7" cy="9" r="2" />
          <path d="M22 17v-3h-20" />
          <path d="M2 8v9" />
          <path d="M12 14h10v-2a3 3 0 0 0 -3 -3h-7v5z" />
        </svg>
      );
  }
}
