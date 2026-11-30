'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { Review, ReviewFormData } from '@/lib/types';
import { fetchProgress, computeNextEpisode, type SeriesProgress } from '@/lib/seriesProgress';
import RatingForm from '@/components/RatingForm';
import MediaActionsClient from './MediaActionsClient';
import {
  Play,
  Star,
  Calendar,
  Heart,
  Plus,
  Check,
  Pencil,
} from 'lucide-react';

interface MediaContentProps {
  media: any;
  mediaType: 'movie' | 'tv';
  mediaId: number;
  existingReview?: Review | null;
  tmdbRating?: number;
  releaseDate?: string;
  title: string;
  genres?: { id: number; name: string }[];
  overview?: string;
}

export default function MediaContent({
  media,
  mediaType,
  mediaId,
  existingReview,
  tmdbRating,
  releaseDate,
  title,
  genres,
  overview,
}: MediaContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const showEdit = searchParams.get('edit') === '1';
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [watchlistLoading, setWatchlistLoading] = useState(true);
  const [nextEpisode, setNextEpisode] = useState<SeriesProgress | null>(null);

  useEffect(() => {
    if (mediaType === 'tv') {
      fetchProgress(mediaId).then((progress) => {
        if (progress && media.seasons) {
          setNextEpisode(computeNextEpisode(progress, media.seasons));
        }
      });
    }
  }, [mediaType, mediaId, media.seasons]);

  useEffect(() => {
    const checkWatchlist = async () => {
      try {
        const res = await fetch('/api/watchlist');
        if (res.ok) {
          const watchlist = await res.json();
          const found = watchlist.some(
            (item: any) => item.tmdb_id === mediaId && item.media_type === mediaType
          );
          setIsInWatchlist(found);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setWatchlistLoading(false);
      }
    };
    checkWatchlist();
  }, [mediaId, mediaType]);

  const handleAddToWatchlist = async () => {
    try {
      const res = await fetch('/api/watchlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tmdb_id: mediaId,
          media_type: mediaType,
          title: media.title || media.name,
          poster_path: media.poster_path,
          release_date: media.release_date || media.first_air_date,
          genre_ids: media.genres?.map((g: any) => g.id) || [],
        }),
      });
      if (res.ok) {
        setIsInWatchlist(true);
        router.refresh();
      }
    } catch (err) {
      console.error('Failed to add to watchlist', err);
    }
  };

  const handleRemoveFromWatchlist = async () => {
    try {
      const res = await fetch(`/api/watchlist/${mediaId}?mediaType=${mediaType}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setIsInWatchlist(false);
        router.refresh();
      }
    } catch (err) {
      console.error('Failed to remove from watchlist', err);
    }
  };

  const openForm = () => {
    router.push(`?edit=1`, { scroll: false });
  };

  const closeForm = () => {
    router.push(window.location.pathname, { scroll: false });
  };

  // Adapt media for TV shows (RatingForm expects TMDBMovieDetails shape)
  const adaptedMedia =
    mediaType === 'tv'
      ? {
          ...media,
          title: media.name,
          original_title: media.original_name,
          release_date: media.first_air_date,
          runtime:
            media.episode_run_time?.length > 0
              ? Math.round(
                  media.episode_run_time.reduce((a: number, b: number) => a + b, 0) /
                    media.episode_run_time.length
                )
              : 0,
          media_type: 'tv' as const,
        }
      : media;

  const handleSubmit = async (data: ReviewFormData) => {
    try {
      const url = existingReview ? `/api/reviews/${existingReview.id}` : '/api/reviews';
      const method = existingReview ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la sauvegarde');
      }

      router.refresh();
      closeForm();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex-1 space-y-5 lg:space-y-6 max-w-4xl w-full">
      <h1 className="font-display text-[2.75rem] md:text-6xl lg:text-7xl leading-[1.02] text-cream">
        {title}
      </h1>

      {/* Meta info + Action buttons */}
      <div className="flex flex-wrap items-center gap-3 lg:gap-4 text-sm font-medium text-muted">
        <span>{mediaType === 'movie' ? 'Film' : 'Série'}</span>

        {tmdbRating && tmdbRating > 0 && (
          <span className="flex items-center gap-1.5 font-number">
            <Star className="w-4 h-4 text-accent" fill="currentColor" />
            {tmdbRating.toFixed(1)}
          </span>
        )}

        {releaseDate && <span>{releaseDate.split('-')[0]}</span>}

        {/* Regarder - always visible */}
        <a
          href={
            mediaType === 'tv' && nextEpisode
              ? `/watch/${mediaType}/${mediaId}?season=${nextEpisode.seasonNumber}&ep=${nextEpisode.episodeNumber}`
              : `/watch/${mediaType}/${mediaId}`
          }
          className="flex items-center gap-2 px-5 py-2.5 bg-white/[0.08] hover:bg-white/[0.13] text-cream border border-line rounded-full transition-colors text-sm"
        >
          <Play className="w-4 h-4" fill="currentColor" />
          {mediaType === 'tv' && nextEpisode
            ? `Continuer (S${nextEpisode.seasonNumber} E${nextEpisode.episodeNumber})`
            : 'Regarder'}
        </a>

        {/* Modifier / Noter */}
        {existingReview && !showEdit && (
          <button
            onClick={openForm}
            className="flex items-center gap-2 px-5 py-2.5 bg-white/[0.08] hover:bg-white/[0.13] text-cream border border-line rounded-full transition-colors text-sm"
          >
            <Pencil className="w-4 h-4" />
            Modifier ma note
          </button>
        )}

        {!existingReview && !showEdit && (
          <button
            onClick={openForm}
            className="flex items-center gap-2 px-5 py-2.5 bg-cream hover:bg-white text-ink rounded-full transition-colors text-sm font-medium"
          >
            <Star className="w-4 h-4" fill="currentColor" />
            Noter
          </button>
        )}

        {/* Watchlist - only for unrated */}
        {!existingReview && !watchlistLoading && !isInWatchlist && (
          <button
            onClick={handleAddToWatchlist}
            className="flex items-center gap-2 px-5 py-2.5 bg-white/[0.08] hover:bg-white/[0.13] text-cream border border-line rounded-full transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            Watchlist
          </button>
        )}

        {!existingReview && !watchlistLoading && isInWatchlist && (
          <button
            onClick={handleRemoveFromWatchlist}
            className="flex items-center gap-2 px-5 py-2.5 bg-accent/10 hover:bg-accent/15 text-accent border border-accent/30 rounded-full transition-colors text-sm"
          >
            <Check className="w-4 h-4" />
            Dans la watchlist
          </button>
        )}
      </div>

      {/* Watched date & Favorite (only for rated films) */}
      {existingReview && (
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted">
          {existingReview.watched_date && (
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              Vu le {new Date(existingReview.watched_date).toLocaleDateString('fr-FR')}
            </span>
          )}
          {existingReview.is_favorite && (
            <span className="flex items-center gap-1.5 text-accent">
              <Heart className="w-4 h-4 fill-accent" />
              Favori
            </span>
          )}
        </div>
      )}

      {/* Genres */}
      {genres && genres.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {genres.map((genre: any) => (
            <span
              key={genre.id}
              className="px-3 py-1 bg-white/[0.04] border border-line rounded-full text-xs font-medium text-muted"
            >
              {genre.name}
            </span>
          ))}
        </div>
      )}

      {/* Synopsis */}
      {overview && (
        <p className="text-cream/75 text-sm md:text-base leading-relaxed max-w-2xl py-1">
          {overview}
        </p>
      )}

      {/* Form / Ratings Display */}
      {showEdit ? (
        <div className="mt-8 lg:mt-10 pt-4 w-full animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl text-cream">
              {existingReview ? 'Modifier ma note' : 'Noter ' + (mediaType === 'movie' ? 'ce film' : 'cette série')}
            </h2>
            <button
              onClick={closeForm}
              className="text-sm text-muted hover:text-cream transition-colors"
            >
              Annuler
            </button>
          </div>
          <div className="w-full bg-ink/85 backdrop-blur-xl border border-line rounded-2xl p-5 md:p-8">
            <RatingForm
              movie={adaptedMedia}
              mediaType={mediaType}
              initialData={existingReview ? {
                tmdb_id: existingReview.tmdb_id,
                media_type: mediaType,
                title: existingReview.title,
                rating_scenario: existingReview.rating_scenario,
                rating_visual: existingReview.rating_visual,
                rating_music: existingReview.rating_music,
                rating_acting: existingReview.rating_acting,
                review_text: existingReview.review_text || undefined,
                watched_date: existingReview.watched_date || undefined,
                is_favorite: existingReview.is_favorite,
              } : undefined}
              onSubmit={handleSubmit}
              isEditing={!!existingReview}
            />
          </div>
        </div>
      ) : existingReview ? (
        <div className="mt-8 lg:mt-10 pt-4 w-full">
          <MediaActionsClient
            media={adaptedMedia}
            mediaType={mediaType}
            existingReview={existingReview}
          />
        </div>
      ) : null}
    </div>
  );
}
