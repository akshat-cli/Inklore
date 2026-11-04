import React from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RatingStarsProps {
  rating: number;
  reviewCount?: number;
  size?: 'sm' | 'md' | 'lg';
  showNumber?: boolean;
}

export function RatingStars({
  rating,
  reviewCount,
  size = 'sm',
  showNumber = true,
}: RatingStarsProps) {
  const starSizes = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  const textSizes = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  return (
    <div className="flex items-center gap-1.5" aria-label={`Rating: ${rating} out of 5 stars`}>
      <div className="flex items-center text-amber-600">
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = rating >= star;
          const half = !filled && rating >= star - 0.5;
          return (
            <Star
              key={star}
              className={cn(
                starSizes[size],
                filled
                  ? 'fill-amber-500 text-amber-500'
                  : half
                  ? 'fill-amber-200 text-amber-500'
                  : 'text-stone-300'
              )}
              aria-hidden="true"
            />
          );
        })}
      </div>
      {showNumber && (
        <span className={cn('font-medium text-charcoal', textSizes[size])}>
          {rating.toFixed(1)}
        </span>
      )}
      {reviewCount !== undefined && (
        <span className={cn('text-secondaryText', textSizes[size])}>
          ({reviewCount})
        </span>
      )}
    </div>
  );
}
