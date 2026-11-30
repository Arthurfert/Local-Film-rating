import { notFound } from 'next/navigation';
import { ArrowLeft, Star, Film, Tv, Loader2, Pencil } from 'lucide-react';
import { getMovieDetails, getTVShowDetails } from '@/lib/tmdb.server';
import { getPosterUrl } from '@/lib/tmdb';
import { getReviewByTmdbId } from '@/lib/db';
import { WatchClientLazy as WatchClient } from './DynamicWatchClient';
import { Suspense } from 'react';

interface WatchPageProps {
  params: Promise<{ type: string; id: string }>;
}

export default async function WatchPage({ params }: WatchPageProps) {
  const resolvedParams = await params;
  const { type, id } = resolvedParams;
  const mediaId = parseInt(id, 10);

  if (isNaN(mediaId) || (type !== 'movie' && type !== 'tv')) {
    notFound();
  }

  let media: any;
  try {
    if (type === 'movie') {
      media = await getMovieDetails(mediaId);
    } else {
      media = await getTVShowDetails(mediaId);
    }
  } catch (error) {
    console.error('Error fetching media:', error);
    notFound();
  }

  const existingReview = await getReviewByTmdbId(mediaId, type as 'movie' | 'tv');
  const title = media.title || media.name;
  const releaseDate = media.release_date || media.first_air_date;

  const seasons = type === 'tv' && media.seasons
    ? media.seasons
        .filter((s: { season_number: number; episode_count: number }) => s.season_number >= 1 && s.episode_count > 0)
        .sort((a: { season_number: number }, b: { season_number: number }) => a.season_number - b.season_number)
        .map((s: { season_number: number; episode_count: number }) => ({
          seasonNumber: s.season_number,
          episodeCount: s.episode_count,
        }))
    : undefined;

  return (
    <div className="min-h-screen bg-ink">
      {/* Header */}
      <div className="fixed top-0 left-0 w-full z-50 p-4 lg:p-6 flex justify-between items-start pointer-events-none">
        <a
          href={`/media/${type}/${id}`}
          aria-label="Retour à la fiche"
          className="flex items-center text-cream/80 hover:text-cream transition-colors pointer-events-auto bg-black/40 hover:bg-black/60 border border-white/10 backdrop-blur-md p-2.5 rounded-full"
        >
          <ArrowLeft className="w-5 h-5" />
        </a>
      </div>

      {/* Player Section */}
      <div className="w-full bg-ink pt-16">
        <div className="max-w-7xl mx-auto px-0 lg:px-4 py-4">
          <Suspense fallback={
            <div className="aspect-video bg-surface rounded-lg flex flex-col items-center justify-center gap-4 border border-line">
              <div className="relative">
                <Film className="w-10 h-10 text-faint/40" />
                <Loader2 className="w-5 h-5 text-accent absolute -bottom-1 -right-1 animate-spin" />
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="text-sm text-muted font-medium">Chargement du lecteur</span>
                <span className="text-xs text-faint">Récupération du flux en cours…</span>
              </div>
            </div>
          }>
            <WatchClient
              type={type as 'movie' | 'tv'}
              id={mediaId}
              title={title}
              poster={media.poster_path ? getPosterUrl(media.poster_path, 'w342') : undefined}
              seasons={seasons}
            />
          </Suspense>
        </div>
      </div>

      {/* Media Info */}
      <div className="max-w-7xl mx-auto px-5 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-4 mb-2">
              <h1 className="font-display text-4xl md:text-5xl leading-none text-cream flex-1 min-w-0">
                {title}
              </h1>
              {existingReview ? (
                <a
                  href={`/media/${type}/${id}?edit=1`}
                  className="flex items-center gap-2 px-5 py-2.5 bg-white/[0.08] hover:bg-white/[0.13] text-cream border border-line rounded-full transition-colors text-sm shrink-0"
                >
                  <Pencil className="w-4 h-4" />
                  Modifier ma note
                </a>
              ) : (
                <a
                  href={`/media/${type}/${id}?edit=1`}
                  className="flex items-center gap-2 px-5 py-2.5 bg-cream hover:bg-white text-ink rounded-full transition-colors text-sm font-medium shrink-0"
                >
                  <Star className="w-4 h-4" fill="currentColor" />
                  Noter
                </a>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-muted mb-4">
              <span className="flex items-center gap-1.5">
                {type === 'movie' ? (
                  <Film className="w-4 h-4" />
                ) : (
                  <Tv className="w-4 h-4" />
                )}
                {type === 'movie' ? 'Film' : 'Série'}
              </span>

              {media.vote_average > 0 && (
                <span className="flex items-center gap-1.5 font-number">
                  <Star className="w-4 h-4 text-accent" fill="currentColor" />
                  {media.vote_average.toFixed(1)}
                </span>
              )}

              {releaseDate && (
                <span>{releaseDate.split('-')[0]}</span>
              )}

              {type === 'tv' && media.number_of_seasons && (
                <span className="font-number">{media.number_of_seasons}S / {media.number_of_episodes}E</span>
              )}
            </div>

            {media.overview && (
              <p className="text-cream/70 text-sm md:text-base leading-relaxed max-w-3xl">
                {media.overview}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
