import type { BlockId } from '../types/horeca.ts';

interface BlockIconProps {
  readonly blockId: BlockId;
  readonly className?: string;
}

export function BlockIcon({ blockId, className = 'h-12 w-12' }: BlockIconProps) {
  switch (blockId) {
    case 'conoce-malpartida':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6" />
        </svg>
      );
    case 'que-hacer':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l5.447 2.724A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
        </svg>
      );
    case 'donde-comer-y-beber':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 3v7a4 4 0 004 4v7m4-18v18m4-18h2a2 2 0 012 2v5a4 4 0 01-4 4v7" />
        </svg>
      );
    case 'donde-dormir':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 18v-7a2 2 0 012-2h14a2 2 0 012 2v7M3 15h18M7 9V7a2 2 0 012-2h6a2 2 0 012 2v2" />
        </svg>
      );
  }
}
