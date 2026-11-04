'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { BookOpen } from 'lucide-react';

interface BookCoverProps {
  src: string;
  alt: string;
  title?: string;
  author?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

export function BookCover({
  src,
  alt,
  title,
  author,
  fill = false,
  width,
  height,
  className = '',
  sizes,
  priority = false,
}: BookCoverProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  if (hasError || !src) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-between p-3 sm:p-4 text-center bg-stone-100 border border-subtleBorder select-none relative overflow-hidden ${className}`}
      >
        {/* Subtle decorative top bar */}
        <div className="w-full h-1 bg-burgundy/80 rounded-full mb-2" />

        <div className="flex-1 flex flex-col items-center justify-center my-auto px-1">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-parchment-light/60 flex items-center justify-center text-burgundy mb-2">
            <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>

          {title && (
            <p className="font-serif text-xs sm:text-sm font-semibold text-charcoal line-clamp-3 leading-snug">
              {title}
            </p>
          )}

          {author && (
            <p className="text-[10px] sm:text-xs text-secondaryText line-clamp-2 mt-1">
              {author}
            </p>
          )}
        </div>

        {/* Branded Inklore Archive seal */}
        <div className="text-[9px] uppercase tracking-widest text-parchment-dark font-medium pt-2 border-t border-subtleBorder/60 w-full">
          Inklore Archive
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full overflow-hidden ${isLoading ? 'bg-stone-200/50' : ''}`}>
      {/* Loading Skeleton */}
      {isLoading && (
        <div
          className="absolute inset-0 bg-stone-200/60 animate-pulse pointer-events-none z-0"
          aria-hidden="true"
        />
      )}

      {fill ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes || '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw'}
          priority={priority}
          onLoad={() => setIsLoading(false)}
          onError={() => {
            setIsLoading(false);
            setHasError(true);
          }}
          className={`object-cover transition-opacity duration-300 ${
            isLoading ? 'opacity-0' : 'opacity-100'
          } ${className}`}
        />
      ) : (
        <Image
          src={src}
          alt={alt}
          width={width || 200}
          height={height || 300}
          priority={priority}
          onLoad={() => setIsLoading(false)}
          onError={() => {
            setIsLoading(false);
            setHasError(true);
          }}
          className={`object-cover transition-opacity duration-300 ${
            isLoading ? 'opacity-0' : 'opacity-100'
          } ${className}`}
        />
      )}
    </div>
  );
}
