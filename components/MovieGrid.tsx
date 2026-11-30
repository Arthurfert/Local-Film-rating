'use client';

import type { Review } from '@/lib/types';
import MovieCard from './MovieCard';

interface MovieGridProps {
  reviews: Review[];
  onFavoriteToggle?: (reviewId: string, isFavorite: boolean) => void;
}

export default function MovieGrid({ reviews, onFavoriteToggle }: MovieGridProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-4 gap-y-7">
      {reviews.map((review) => (
        <MovieCard
          key={review.id}
          review={review}
          onFavoriteToggle={onFavoriteToggle}
        />
      ))}
    </div>
  );
}
