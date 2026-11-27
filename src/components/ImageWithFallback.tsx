import { useState } from 'react';
import { FALLBACK_IMAGE_RELATIVE_PATH, resolvePublicAsset } from '../utils/assets.ts';

interface ImageWithFallbackProps {
  readonly src: string;
  readonly alt: string;
  readonly className?: string;
}

export function ImageWithFallback({ src, alt, className = '' }: ImageWithFallbackProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const isBroken = failedSrc === src || src.trim().length === 0;
  const resolvedSrc = isBroken
    ? resolvePublicAsset(FALLBACK_IMAGE_RELATIVE_PATH)
    : resolvePublicAsset(src);

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (!isBroken) {
          setFailedSrc(src);
        }
      }}
      className={className}
    />
  );
}
