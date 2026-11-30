'use client';

import { useState } from 'react';
import Link from 'next/link';
import OptimizedImage from '@/components/OptimizedImage';
import { Star, Heart, Tv } from 'lucide-react';
import type { Review } from '@/lib/types';
import { getPosterUrl } from '@/lib/tmdb';
import { formatRelativeTime } from '@/lib/utils';

interface MovieCardProps {
  review: Review;
  onFavoriteToggle?: (reviewId: string, isFavorite: boolean) => void;
}

export default function MovieCard({ review, onFavoriteToggle }: MovieCardProps) {
  const isTV = review.media_type === 'tv';
  const [isFavorite, setIsFavorite] = useState(review.is_favorite);
  const [isTogglingFavorite, setIsTogglingFavorite] = useState(false);

  const handleFavoriteClick = async () => {
    if (isTogglingFavorite) return;

    setIsTogglingFavorite(true);
    const newFavoriteState = !isFavorite;

    try {
      const response = await fetch(`/api/reviews/${review.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          is_favorite: newFavoriteState,
        }),
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la mise à jour');
      }

      setIsFavorite(newFavoriteState);
      onFavoriteToggle?.(review.id, newFavoriteState);
    } catch (error) {
      console.error('Erreur lors du toggle favori:', error);
    } finally {
      setIsTogglingFavorite(false);
    }
  };

  const duration = isTV && review.number_of_seasons
    ? `${review.number_of_seasons} saison${review.number_of_seasons > 1 ? 's' : ''}`
    : review.runtime
      ? `${Math.floor(review.runtime / 60)} h ${(review.runtime % 60).toString().padStart(2, '0')}`
      : null;

  return (
    <div className="poster-card group relative rounded-lg">
      <Link
        href={`/media/${review.media_type}/${review.tmdb_id}`}
        className="block rounded-lg focus-visible:outline-offset-4"
      >
        {/* Poster */}
        <div className="relative aspect-[2/3] overflow-hidden rounded-lg bg-surface-2">
          {review.poster_path ? (
            <OptimizedImage
              src={getPosterUrl(review.poster_path, 'w342')}
              alt={review.title}
              fill
              className="poster-image object-cover"
              sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 16vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-sm text-faint">Pas d&apos;affiche</span>
            </div>
          )}

          {/* Badge Série */}
          {isTV && (
            <div className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/60 backdrop-blur-sm px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-white/80">
              <Tv className="w-3 h-3" />
              Série
            </div>
          )}

          {/* Note globale */}
          <div className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/65 backdrop-blur-sm px-2 py-1 text-xs font-semibold text-cream tabular-nums">
            <Star className="w-3 h-3 text-accent" fill="currentColor" />
            {review.rating_global.toFixed(1)}
          </div>

          {/* Overlay au survol : notes détaillées et avis */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            <div className="absolute bottom-0 left-0 right-0 p-3.5 space-y-2.5">
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px]">
                {[
                  ['Scénario', review.rating_scenario],
                  ['Visuel', review.rating_visual],
                  ['Musique', review.rating_music],
                  ['Acting', review.rating_acting],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-baseline justify-between gap-2">
                    <span className="text-white/50">{label}</span>
                    <span className="font-medium text-white tabular-nums">{Number(value).toFixed(1)}</span>
                  </div>
                ))}
              </div>

              {review.review_text && (
                <p className="text-[11px] leading-relaxed text-white/65 line-clamp-3 border-t border-white/10 pt-2">
                  {review.review_text}
                </p>
              )}

              <p className="text-[10px] text-white/55">
                Vu {formatRelativeTime(review.watched_date || review.created_at)}
              </p>
            </div>
          </div>
        </div>

        {/* Infos */}
        <div className="pt-2.5">
          <h3 className="text-[13px] sm:text-sm font-medium text-cream truncate" title={review.title}>
            {review.title}
          </h3>

          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-faint tabular-nums">
            {review.release_date && <span>{new Date(review.release_date).getFullYear()}</span>}
            {review.release_date && duration && <span aria-hidden>·</span>}
            {duration && <span>{duration}</span>}
          </p>
        </div>
      </Link>

      {/* Favori */}
      <button
        onClick={handleFavoriteClick}
        disabled={isTogglingFavorite}
        aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
        aria-pressed={isFavorite}
        title={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
        className={`absolute right-2.5 top-11 z-10 grid place-items-center w-8 h-8 rounded-full backdrop-blur-sm transition-all ${
          isFavorite
            ? 'bg-black/60 text-accent opacity-100'
            : 'bg-black/60 text-white/70 opacity-0 hover:text-cream group-hover:opacity-100 focus-visible:opacity-100'
        }`}
      >
        <Heart className="w-4 h-4" fill={isFavorite ? 'currentColor' : 'none'} />
      </button>
    </div>
  );
}
