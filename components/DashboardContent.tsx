'use client';

import { useEffect, useRef, useState } from 'react';
import { Search, X, ChevronDown } from 'lucide-react';
import type { Review } from '@/lib/types';
import MovieGrid from './MovieGrid';

type SortOption = 'recent' | 'top-rated' | 'favorites';
type MediaFilter = 'all' | 'movie' | 'animation' | 'tv';

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'recent', label: 'Plus récents' },
  { value: 'top-rated', label: 'Mieux notés' },
  { value: 'favorites', label: 'Favoris' },
];

interface DashboardContentProps {
  initialReviews: Review[];
}

export default function DashboardContent({ initialReviews }: DashboardContentProps) {
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [sortOpen, setSortOpen] = useState(false);
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sortOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        setSortOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [sortOpen]);

  const currentSortLabel = SORT_OPTIONS.find((option) => option.value === sortBy)?.label;

  // Helper pour détecter les films d'animation
  const isAnimation = (r: Review) => r.media_type !== 'tv' && r.genres?.includes('Animation');
  const isClassicMovie = (r: Review) => r.media_type !== 'tv' && !r.genres?.includes('Animation');

  // Compter les films, animations et séries
  const classicMovieCount = reviews.filter(isClassicMovie).length;
  const animationCount = reviews.filter(isAnimation).length;
  const tvCount = reviews.filter((r) => r.media_type === 'tv').length;

  // Filtrer par type de média
  const mediaFilteredReviews = mediaFilter === 'all'
    ? reviews
    : reviews.filter((r) => {
        if (mediaFilter === 'movie') return isClassicMovie(r);
        if (mediaFilter === 'animation') return isAnimation(r);
        return r.media_type === 'tv';
      });

  // Filtrer par recherche
  const filteredReviews = searchQuery.trim()
    ? mediaFilteredReviews.filter((r) =>
        r.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : mediaFilteredReviews;

  // Trier les reviews selon l'option sélectionnée
  const sortedReviews = [...filteredReviews].sort((a, b) => {
    switch (sortBy) {
      case 'top-rated':
        return b.rating_global - a.rating_global;
      case 'favorites':
        // Favoris en premier, puis par note
        if (a.is_favorite && !b.is_favorite) return -1;
        if (!a.is_favorite && b.is_favorite) return 1;
        return b.rating_global - a.rating_global;
      case 'recent':
      default:
        return new Date(b.watched_date || b.created_at).getTime() - new Date(a.watched_date || a.created_at).getTime();
    }
  });

  // Filtrer pour n'afficher que les favoris si l'option est sélectionnée
  const displayedReviews =
    sortBy === 'favorites'
      ? sortedReviews.filter((r) => r.is_favorite)
      : sortedReviews;

  const handleFavoriteToggle = (reviewId: string, isFavorite: boolean) => {
    // Mettre à jour localement l'état
    setReviews((prevReviews) =>
      prevReviews.map((r) =>
        r.id === reviewId ? { ...r, is_favorite: isFavorite } : r
      )
    );
  };

  const filters: { id: MediaFilter; label: string; shortLabel?: string; count: number }[] = [
    { id: 'all', label: 'Tout', count: reviews.length },
    { id: 'movie', label: 'Films', count: classicMovieCount },
    { id: 'animation', label: 'Animation', shortLabel: 'Anim.', count: animationCount },
    { id: 'tv', label: 'Séries', count: tvCount },
  ];

  return (
    <section>
      <div className="flex flex-col gap-4 mb-7">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <h2 className="font-display text-3xl sm:text-4xl leading-none">
            Ma collection{' '}
            <span className="ml-2 font-number text-sm text-faint align-middle">
              {initialReviews.length}
            </span>
          </h2>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Recherche dans la collection */}
            <div className="relative flex-1 sm:flex-none">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-faint" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher…"
                aria-label="Filtrer la collection"
                className="h-10 w-full sm:w-44 pl-9 pr-8 bg-surface border border-line rounded-full text-[13px] text-cream placeholder:text-faint focus:outline-none focus:border-accent/60 focus:ring-4 focus:ring-accent/10 transition-all"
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

            {/* Tri */}
            <div
              ref={sortRef}
              className="relative"
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setSortOpen(false);
                  sortRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
                }
              }}
            >
              <button
                type="button"
                onClick={() => setSortOpen((open) => !open)}
                aria-haspopup="listbox"
                aria-expanded={sortOpen}
                className="h-10 flex items-center gap-2 bg-surface border border-line rounded-full pl-4 pr-3 text-[13px] text-muted hover:text-cream cursor-pointer focus:outline-none focus:border-accent/60 focus:ring-4 focus:ring-accent/10 transition-colors"
              >
                <span className="sr-only">Trier la collection :</span>
                {currentSortLabel}
                <ChevronDown className={`w-3.5 h-3.5 text-faint transition-transform duration-200 ${sortOpen ? 'rotate-180' : ''}`} />
              </button>

              {sortOpen && (
                <div
                  role="listbox"
                  aria-label="Trier la collection"
                  className="absolute right-0 top-full z-50 mt-1.5 w-44 overflow-hidden rounded-xl border border-line bg-surface py-1 shadow-2xl animate-fade-in"
                >
                  {SORT_OPTIONS.map((option) => {
                    const isActive = option.value === sortBy;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        onClick={() => {
                          setSortBy(option.value);
                          setSortOpen(false);
                        }}
                        className={`block w-full px-3.5 py-2 text-left text-[13px] transition-colors ${
                          isActive
                            ? 'bg-accent/10 text-cream'
                            : 'text-muted hover:bg-white/[0.04] hover:text-cream'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Filtres par type de média */}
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
                <span className={`ml-1 font-number ${isActive ? 'text-muted' : 'text-faint'}`}>
                  {filter.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Message si aucun résultat */}
      {displayedReviews.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-12 h-12 rounded-full border border-line grid place-items-center mb-4">
            <Search className="w-5 h-5 text-faint" />
          </div>
          <h3 className="text-lg font-medium text-cream mb-1">
            {searchQuery
              ? 'Aucun résultat'
              : sortBy === 'favorites'
                ? 'Aucun favori'
                : mediaFilter === 'tv'
                  ? 'Aucune série notée'
                  : mediaFilter === 'movie'
                    ? 'Aucun film noté'
                    : mediaFilter === 'animation'
                      ? 'Aucun film d’animation noté'
                      : 'Votre collection est vide'}
          </h3>
          <p className="text-sm text-muted max-w-sm">
            {searchQuery
              ? `Rien ne correspond à « ${searchQuery} ».`
              : initialReviews.length === 0
                ? 'Cherchez un titre ci-dessus et ajoutez votre première note.'
                : 'Changez de filtre ou cherchez un autre titre.'}
          </p>
        </div>
      )}

      <MovieGrid
        reviews={displayedReviews}
        onFavoriteToggle={handleFavoriteToggle}
      />
    </section>
  );
}
