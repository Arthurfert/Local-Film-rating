'use client';

import { useState } from 'react';
import OptimizedImage from '@/components/OptimizedImage';
import { Calendar, Star, ChevronDown, ChevronUp, Check, Film, Tv } from 'lucide-react';
import type { TMDBMediaItem, Review, WatchlistItem } from '@/lib/types';
import { getPosterUrl } from '@/lib/tmdb';

interface SearchResultsProps {
  results: TMDBMediaItem[];
  existingReviews: Review[];
  watchlist?: WatchlistItem[];
  onSelect: (media: TMDBMediaItem) => void;
  onClose: () => void;
  onWatchlistChange?: () => void;
}

const INITIAL_RESULTS = 8;
const LOAD_MORE_COUNT = 8;

export default function SearchResults({
  results,
  existingReviews,
  watchlist = [],
  onSelect,
  onClose,
  onWatchlistChange
}: SearchResultsProps) {
  const [visibleCount, setVisibleCount] = useState(INITIAL_RESULTS);
  const [localWatchlist, setLocalWatchlist] = useState<Set<string>>(
    new Set(watchlist.map(item => `${item.media_type}-${item.tmdb_id}`))
  );

  const handleAddToWatchlist = async (e: React.MouseEvent, media: TMDBMediaItem) => {
    e.stopPropagation();
    try {
      const res = await fetch('/api/watchlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tmdb_id: media.id,
          media_type: media.media_type || 'movie',
          title: media.title,
          poster_path: media.poster_path,
          release_date: media.release_date,
          genre_ids: media.genre_ids || []
        })
      });
      if (res.ok) {
        setLocalWatchlist(prev => {
          const next = new Set(prev);
          next.add(`${media.media_type || 'movie'}-${media.id}`);
          return next;
        });
        if (onWatchlistChange) {
          onWatchlistChange();
        }
      }
    } catch (err) {
      console.error('Failed to add to watchlist', err);
    }
  };

  // Créer un map pour trouver rapidement si un média est déjà noté
  // La clé combine tmdb_id et media_type pour distinguer un film d'une série avec le même ID
  const reviewsByKey = new Map(
    existingReviews.map((r) => [`${r.media_type || 'movie'}-${r.tmdb_id}`, r])
  );

  const showMore = () => {
    setVisibleCount((prev) => Math.min(prev + LOAD_MORE_COUNT, results.length));
  };

  const showLess = () => {
    setVisibleCount(INITIAL_RESULTS);
  };

  const visibleResults = results.slice(0, visibleCount);
  const remainingCount = results.length - visibleCount;

  return (
    <div className="absolute w-full mt-2 bg-surface border border-line rounded-xl shadow-2xl overflow-hidden z-40 max-h-[70vh] overflow-y-auto">
      <ul className="divide-y divide-line/60">
        {visibleResults.map((media) => {
          const reviewKey = `${media.media_type}-${media.id}`;
          const existingReview = reviewsByKey.get(reviewKey);
          const isRated = !!existingReview;
          const isTV = media.media_type === 'tv';

          return (
            <li key={`${media.media_type}-${media.id}`} className="relative group">
              <div className="w-full p-3 sm:p-4 flex gap-4 transition-colors text-left group-hover:bg-white/[0.03]">
                {/* Poster */}
                <div className="flex-shrink-0 w-16 h-24 sm:w-20 sm:h-28 relative rounded-md overflow-hidden bg-surface-2">
                  {media.poster_path ? (
                    <OptimizedImage
                      src={getPosterUrl(media.poster_path, 'w92')}
                      alt={media.title}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-faint">
                      <span className="text-xs text-center px-1">Pas d&apos;affiche</span>
                    </div>
                  )}

                  {/* Badge "Déjà noté" ou "Watchlist" sur le poster */}
                  {isRated ? (
                    <div className="absolute top-0 right-0 bg-accent text-ink p-1" title="Déjà noté">
                      <Check className="w-3 h-3" />
                    </div>
                  ) : localWatchlist.has(reviewKey) ? (
                    <div className="absolute top-0 right-0 bg-white/90 text-ink p-1" title="Dans la watchlist">
                      <Check className="w-3 h-3" />
                    </div>
                  ) : null}
                </div>

                {/* Infos */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="font-medium text-cream truncate text-[15px] sm:text-base">
                      {media.title}
                    </h4>

                    {/* Note personnelle si déjà noté */}
                    {isRated && existingReview && (
                      <div className="flex-shrink-0 flex items-center gap-1 text-sm font-number text-accent">
                        <Star className="w-3.5 h-3.5" fill="currentColor" />
                        {existingReview.rating_global.toFixed(1)}
                      </div>
                    )}
                  </div>

                  {media.original_title !== media.title && (
                    <p className="text-sm text-faint truncate">
                      {media.original_title}
                    </p>
                  )}

                  <div className="flex items-center gap-3 mt-1.5 text-[13px] text-muted flex-wrap">
                    <span className="flex items-center gap-1.5">
                      {isTV ? <Tv className="w-3.5 h-3.5" /> : <Film className="w-3.5 h-3.5" />}
                      {isTV ? 'Série' : 'Film'}
                    </span>

                    {media.release_date && (
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(media.release_date).getFullYear()}
                      </span>
                    )}

                    {media.vote_average > 0 && (
                      <span className="flex items-center gap-1.5 font-number">
                        <Star className="w-3.5 h-3.5 text-accent/80" />
                        {media.vote_average.toFixed(1)}
                      </span>
                    )}

                    {isRated && (
                      <span className="text-accent/90 font-medium">
                        Déjà noté
                      </span>
                    )}

                    {!isRated && localWatchlist.has(reviewKey) && (
                      <span className="text-muted flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        Watchlist
                      </span>
                    )}
                  </div>

                  {/* Overview tronqué */}
                  {media.overview && (
                    <p className="mt-1.5 text-[13px] text-faint line-clamp-2 leading-relaxed">
                      {media.overview}
                    </p>
                  )}

                  {/* Ajout rapide à la watchlist */}
                  {!isRated && !localWatchlist.has(reviewKey) && (
                    <button
                      type="button"
                      onClick={(e) => handleAddToWatchlist(e, media)}
                      className="relative z-20 mt-2 text-xs font-medium text-muted hover:text-cream transition-colors"
                    >
                      + Watchlist
                    </button>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelect(media)}
                aria-label={`Voir ${media.title}${media.release_date ? ` (${new Date(media.release_date).getFullYear()})` : ''}`}
                className="absolute inset-0 z-10 cursor-pointer rounded-none focus-visible:outline-offset-[-2px]"
              />
            </li>
          );
        })}
      </ul>

      {/* Footer avec boutons voir plus/moins */}
      {results.length > INITIAL_RESULTS && (
        <div className="p-2 border-t border-line bg-surface">
          {remainingCount > 0 ? (
            <button
              onClick={showMore}
              className="w-full p-3 text-sm text-muted hover:text-cream hover:bg-white/[0.03] rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <ChevronDown className="w-4 h-4" />
              Voir {Math.min(remainingCount, LOAD_MORE_COUNT)} autres résultats
              {remainingCount > LOAD_MORE_COUNT && ` (${remainingCount} restants)`}
            </button>
          ) : (
            <button
              onClick={showLess}
              className="w-full p-3 text-sm text-muted hover:text-cream hover:bg-white/[0.03] rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <ChevronUp className="w-4 h-4" />
              Réduire la liste
            </button>
          )}
        </div>
      )}
    </div>
  );
}
