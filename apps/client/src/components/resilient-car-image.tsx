'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

const RETRY_DELAYS_MS = [2000, 5000, 10000];

type ResilientCarImageProps = {
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  src: string;
};

export function ResilientCarImage({
  alt,
  className = '',
  priority = false,
  sizes,
  src,
}: ResilientCarImageProps) {
  const [retryCount, setRetryCount] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setRetryCount(0);
    setFailed(false);
  }, [src]);

  useEffect(() => {
    if (!failed || retryCount >= RETRY_DELAYS_MS.length) return;

    const timer = window.setTimeout(() => {
      setFailed(false);
      setRetryCount((current) => current + 1);
    }, RETRY_DELAYS_MS[retryCount]);

    return () => window.clearTimeout(timer);
  }, [failed, retryCount]);

  const effectiveSrc =
    retryCount > 0 ? `${src}${src.includes('?') ? '&' : '?'}retry=${retryCount}` : src;

  if (failed && retryCount < RETRY_DELAYS_MS.length) {
    return <div aria-label={alt} className="absolute inset-0 animate-pulse bg-field" role="img" />;
  }

  return (
    <Image
      alt={alt}
      className={`object-cover ${className}`}
      decoding="async"
      fetchPriority={priority ? 'high' : undefined}
      fill
      onError={() => setFailed(true)}
      priority={priority}
      quality={70}
      sizes={sizes}
      src={effectiveSrc}
      unoptimized
    />
  );
}
