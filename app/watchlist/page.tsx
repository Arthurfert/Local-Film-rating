'use client';

import { useState, useEffect } from 'react';
import OptimizedImage from '@/components/OptimizedImage';
import Link from 'next/link';
import { Search, X, Trash2, Tv } from 'lucide-react';
import type { WatchlistItem } from '@/lib/types';
import { getPosterUrl } from '@/lib/tmdb';
import SearchBar from '@/components/SearchBar';

type MediaFilter = 'all' | 'movie' | 'animation' | 'tv';

export default function WatchlistPage() {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>('all');

  useEffect(() => {
    fetchWatchlist();
  }, []);

  const fetchWatchlist = async () => {
    try {
      const res = await fetch('/api/watchlist');
      if (res.ok) {
        const data = await res.json();
        setWatchlist(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const removeFromWatchlist = async (id: string) => {
    try {
      const res = await fetch(`/api/watchlist/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setWatchlist(prev => prev.filter(item => item.id !== id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Helper pour détecter les films d'animation (genre ID 16 dans TMDB)
  const isAnimation = (item: WatchlistItem) => item.media_type !== 'tv' && item.genre_ids?.includes(16);
  const isClassicMovie = (item: WatchlistItem) => item.media_type !== 'tv' && !item.genre_ids?.includes(16);

  // Compter les items
  const classicMovieCount = watchlist.filter(isClassicMovie).length;
  const animationCount = watchlist.filter(isAnimation).length;
  const tvCount = watchlist.filter((item) => item.media_type === 'tv').length;

  // Filtrer par type de média
  const mediaFilteredWatchlist = mediaFilter === 'all'
    ? watchlist
    : watchlist.filter((item) => {
        if (mediaFilter === 'movie') return isClassicMovie(item);
        if (mediaFilter === 'animation') return isAnimation(item);
        return item.media_type === 'tv';
      });

  // Filtrer par recherche
  const filteredWatchlist = searchQuery.trim()
    ? mediaFilteredWatchlist.filter((item) =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : mediaFilteredWatchlist;

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center gap-3 text-muted text-sm">
        <div className="w-5 h-5 rounded-full border-2 border-line border-t-muted animate-spin" />
        Chargement de la watchlist…
      </div>
    );
  }

  const filters: { id: MediaFilter; label: string; shortLabel?: string; count: number }[] = [
    { id: 'all', label: 'Tout', count: watchlist.length },
    { id: 'movie', label: 'Films', count: classicMovieCount },
    { id: 'animation', label: 'Animation', shortLabel: 'Anim.', count: animationCount },
    { id: 'tv', label: 'Séries', count: tvCount },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 pt-28 sm:pt-36 pb-16">
      <section className="relative z-40 max-w-3xl mx-auto text-center mb-12 sm:mb-16 animate-hero-in">
        <h1 className="font-display text-5xl sm:text-6xl md:text-7xl leading-[0.95] tracking-tight text-cream">
          Votre watchlist
        </h1>
        <p className="mt-4 text-[15px] sm:text-base text-muted">
          Les films et séries que vous voulez voir.
        </p>

        <div className="relative mt-8 sm:mt-10 z-50 max-w-2xl mx-auto">
          <SearchBar onWatchlistChange={fetchWatchlist} />
        </div>
      </section>

      <section>
        {watchlist.length > 0 && (
        <div className="flex flex-col gap-4 mb-7">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <h2 className="font-display text-3xl sm:text-4xl leading-none">
              À voir{' '}
              <span className="ml-2 font-sans text-sm font-normal text-faint align-middle">
                {watchlist.length}
              </span>
            </h2>

            {watchlist.length > 0 && (
              <div className="relative w-full sm:w-auto">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-faint" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filtrer…"
                  aria-label="Filtrer la watchlist"
                  className="h-10 w-full sm:w-56 pl-9 pr-8 bg-surface border border-line rounded-full text-[13px] text-cream placeholder:text-faint focus:outline-none focus:border-accent/60 focus:ring-4 focus:ring-accent/10 transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    aria-label="Effacer le filtre"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-faint hover:text-cream transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {watchlist.length > 0 && (
            <div className="grid grid-cols-4 sm:inline-flex sm:self-start rounded-full border border-line bg-surface p-1">
              {filters.map((filter) => {
                const isActive = mediaFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    onClick={() => setMediaFilter(filter.id)}
                    aria-pressed={isActive}
                    className={`rounded-full px-2 sm:px-3.5 py-1.5 text-[11px] sm:text-[13px] transition-colors ${
                      isActive
                        ? 'bg-white/[0.08] text-cream'
                        : 'text-muted hover:text-cream'
                    }`}
                  >
                    {filter.shortLabel ? (
                      <>
                        <span className="min-[380px]:hidden">{filter.shortLabel}</span>
                        <span className="hidden min-[380px]:inline">{filter.label}</span>
                      </>
                    ) : (
                      filter.label
                    )}{' '}
                    <span className={`ml-1 tabular-nums ${isActive ? 'text-muted' : 'text-faint'}`}>
                      {filter.count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
        )}

        {watchlist.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-12 h-12 rounded-full border border-line grid place-items-center mb-4">
              <Search className="w-5 h-5 text-faint" />
            </div>
            <h3 className="text-lg font-medium text-cream mb-1">
              Votre liste est vide
            </h3>
            <p className="text-sm text-muted max-w-sm">
              Cherchez un film ou une série ci-dessus pour l&apos;ajouter.
            </p>
          </div>
        ) : filteredWatchlist.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-12 h-12 rounded-full border border-line grid place-items-center mb-4">
              <Search className="w-5 h-5 text-faint" />
            </div>
            <h3 className="text-lg font-medium text-cream mb-1">Aucun résultat</h3>
            <p className="text-sm text-muted max-w-sm">
              Changez de filtre ou cherchez un autre titre.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-4 gap-y-7">
            {filteredWatchlist.map((item) => {
              const duration = item.media_type === 'tv' && item.number_of_seasons
                ? `${item.number_of_seasons} saison${item.number_of_seasons > 1 ? 's' : ''}`
                : item.runtime
                  ? `${Math.floor(item.runtime / 60)} h ${(item.runtime % 60).toString().padStart(2, '0')}`
                  : null;

              return (
                <div key={item.id} className="poster-card group relative rounded-lg">
                  <Link
                    href={`/media/${item.media_type || 'movie'}/${item.tmdb_id}`}
                    className="block rounded-lg focus-visible:outline-offset-4"
                  >
                    <div className="relative aspect-[2/3] overflow-hidden rounded-lg bg-surface-2">
                      {item.poster_path ? (
                        <OptimizedImage
                          src={getPosterUrl(item.poster_path, 'w342')}
                          alt={item.title}
                          fill
                          className="poster-image object-cover"
                          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 16vw"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-sm text-faint">Pas d&apos;affiche</span>
                        </div>
                      )}

                      {item.media_type === 'tv' && (
                        <div className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/60 backdrop-blur-sm px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-white/80">
                          <Tv className="w-3 h-3" />
                          Série
                        </div>
                      )}
                    </div>

                    <div className="pt-2.5">
                      <h3 className="text-[13px] sm:text-sm font-medium text-cream truncate" title={item.title}>
                        {item.title}
                      </h3>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-faint tabular-nums">
                        {item.release_date && <span>{new Date(item.release_date).getFullYear()}</span>}
                        {item.release_date && duration && <span aria-hidden>·</span>}
                        {duration && <span>{duration}</span>}
                      </p>
                    </div>
                  </Link>

                  <button
                    onClick={() => removeFromWatchlist(item.id)}
                    aria-label={`Retirer ${item.title} de la watchlist`}
                    title="Retirer de la liste"
                    className="absolute right-2.5 top-2.5 z-10 grid place-items-center w-8 h-8 rounded-full bg-black/60 backdrop-blur-sm text-white/70 hover:text-accent transition-all opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
