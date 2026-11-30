import { notFound } from 'next/navigation';
import Link from 'next/link';
import OptimizedImage from '@/components/OptimizedImage';
import { ArrowLeft } from 'lucide-react';
import { getMovieDetails, getTVShowDetails } from '@/lib/tmdb.server';
import { getPosterUrl, getBackdropUrl } from '@/lib/tmdb';
import { getReviewByTmdbId } from '@/lib/db';
import MediaContent from './MediaContent';

interface MediaPageProps {
  params: Promise<{ type: string; id: string }>;
}

export default async function MediaPage({ params }: MediaPageProps) {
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

  return (
    <div className="min-h-screen relative flex flex-col justify-end pb-12">
      {/* Backdrop */}
      <div className="fixed inset-0 z-0">
        {media.backdrop_path ? (
          <OptimizedImage
            src={getBackdropUrl(media.backdrop_path)}
            alt={title}
            fill
            className="object-cover object-top"
            priority
            sizes="100vw"
            fallbackSrc="/placeholder-backdrop.svg"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-surface to-ink" />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/85 to-ink/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-transparent to-transparent" />
      </div>

      {/* Header (Back button) */}
      <div className="fixed top-0 left-0 w-full z-50 p-4 sm:p-6 lg:p-8 flex justify-between items-start pointer-events-none">
        <Link
          href="/"
          aria-label="Retour à la collection"
          className="flex items-center text-cream/80 hover:text-cream transition-colors pointer-events-auto bg-black/40 hover:bg-black/60 border border-white/10 backdrop-blur-md p-2.5 rounded-full"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 pt-[32vh] md:pt-[44vh]">
        <div className="flex flex-col md:flex-row gap-8 lg:gap-12 items-start relative">
          {/* Poster */}
          <div className="hidden md:block w-48 lg:w-72 shrink-0 sticky top-24">
            <div className="aspect-[2/3] relative rounded-lg overflow-hidden shadow-[0_16px_40px_rgba(0,0,0,0.55)]">
              {media.poster_path ? (
                <OptimizedImage
                  // w342 comme les cartes : même URL que la page
                  // d'accueil -> hit du cache navigateur au lieu d'un
                  // 2e téléchargement. Le conteneur fait max 320px.
                  // Pas de priority : caché sur mobile (hidden md:block).
                  src={getPosterUrl(media.poster_path, 'w342')}
                  alt={title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 0vw, (max-width: 1280px) 288px, 320px"
                />
              ) : (
                <div className="w-full h-full bg-surface flex items-center justify-center">
                  <span className="text-faint text-sm">Pas d&apos;affiche</span>
                </div>
              )}
            </div>
          </div>

          {/* Info & Actions */}
          <MediaContent
            media={media}
            mediaType={type as 'movie' | 'tv'}
            mediaId={mediaId}
            existingReview={existingReview}
            tmdbRating={media.vote_average}
            releaseDate={releaseDate}
            title={title}
            genres={media.genres}
            overview={media.overview}
          />
        </div>
      </div>
    </div>
  );
}
