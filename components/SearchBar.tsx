'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Search, X, Loader2 } from 'lucide-react';
import type { TMDBMediaItem, SearchMediaResponse, Review, WatchlistItem } from '@/lib/types';
import SearchResults from './SearchResults';

interface SearchBarProps {
  onWatchlistChange?: () => void;
}

export default function SearchBar({ onWatchlistChange }: SearchBarProps = {}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<TMDBMediaItem[]>([]);
  const [existingReviews, setExistingReviews] = useState<Review[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Annule la requête précédente à chaque nouvelle frappe pour éviter
  // les réponses hors ordre (course entre requêtes qui donne
  // l'impression d'une recherche lente / qui affiche de vieux résultats).
  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  // Charger les reviews existantes et la watchlist au montage
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [reviewsRes, watchlistRes] = await Promise.all([
          fetch('/api/reviews'),
          fetch('/api/watchlist')
        ]);

        if (reviewsRes.ok) {
          const data = await reviewsRes.json();
          setExistingReviews(data.reviews || []);
        }
        if (watchlistRes.ok) {
          const data = await watchlistRes.json();
          setWatchlist(data || []);
        }
      } catch (err) {
        console.error('Erreur lors du chargement des données:', err);
      }
    };
    fetchData();
  }, []);

  // Debounced search (films + séries)
  const searchMedia = useCallback(async (searchQuery: string) => {
    if (searchQuery.trim().length < 2) {
      abortRef.current?.abort();
      abortRef.current = null;
      setResults([]);
      setIsOpen(false);
      return;
    }

    // Annuler la requête en vol : seule la dernière frappe compte.
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const requestId = ++requestIdRef.current;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/search?query=${encodeURIComponent(searchQuery)}`,
        { signal: controller.signal }
      );

      if (!response.ok) {
        throw new Error('Erreur lors de la recherche');
      }

      const data: SearchMediaResponse = await response.json();
      // Ignorer les réponses arrivées après une frappe plus récente.
      if (requestIdRef.current !== requestId) return;
      setResults(data.results);
      setIsOpen(true);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
      setResults([]);
    } finally {
      if (requestIdRef.current === requestId) setIsLoading(false);
    }
  }, []);

  // Debounce effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchMedia(query);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query, searchMedia]);

  // Fermer les résultats si on clique en dehors
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.search-container')) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const clearSearch = () => {
    setQuery('');
    setResults([]);
    setIsOpen(false);
  };

  const handleSelectMedia = (media: TMDBMediaItem) => {
    setIsOpen(false);
    // Naviguer vers la nouvelle page de détails du média
    window.location.href = `/media/${media.media_type || 'movie'}/${media.id}`;
  };

  return (
    <div className="search-container relative w-full">
      <div className="relative">
        {/* Input de recherche */}
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-faint" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => results.length > 0 && setIsOpen(true)}
            placeholder="Rechercher un titre…"
            aria-label="Rechercher un film ou une série"
            className="w-full h-14 pl-12 pr-12 bg-surface border border-line rounded-full
                     text-cream text-[15px] placeholder:text-faint focus:outline-none
                     focus:border-accent/60 focus:ring-4 focus:ring-accent/10 transition-all"
          />

          {/* Icône de chargement ou bouton clear */}
          {isLoading ? (
            <div className="absolute right-5 top-1/2 -translate-y-1/2">
              <Loader2 className="w-5 h-5 text-muted animate-spin" />
            </div>
          ) : query && (
            <button
              onClick={clearSearch}
              aria-label="Effacer la recherche"
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 text-muted hover:text-cream hover:bg-white/[0.06] rounded-full transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Message d'erreur */}
        {error && (
          <p className="absolute mt-2 text-sm text-red-400">{error}</p>
        )}

        {/* Dropdown des résultats */}
        {isOpen && results.length > 0 && (
          <SearchResults
            results={results}
            existingReviews={existingReviews}
            watchlist={watchlist}
            onSelect={handleSelectMedia}
            onClose={() => setIsOpen(false)}
            onWatchlistChange={onWatchlistChange}
          />
        )}

        {/* Message si aucun résultat */}
        {isOpen && query.length >= 2 && results.length === 0 && !isLoading && (
          <div className="absolute w-full mt-2 p-4 bg-surface border border-line rounded-xl text-center text-sm text-muted">
            Aucun résultat trouvé pour « {query} »
          </div>
        )}
      </div>
    </div>
  );
}
