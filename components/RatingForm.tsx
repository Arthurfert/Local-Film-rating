'use client';

import { useState } from 'react';
import { BookOpen, Eye, Music, Users, Star, Heart, Save, Loader2 } from 'lucide-react';
import type { TMDBMovieDetails, MovieRating, ReviewFormData, MediaType } from '@/lib/types';
import RatingSlider from './RatingSlider';

interface ExtendedMovieDetails extends TMDBMovieDetails {
  media_type?: MediaType;
  number_of_seasons?: number;
  number_of_episodes?: number;
}

interface RatingFormProps {
  movie: ExtendedMovieDetails;
  mediaType?: MediaType;
  initialData?: Partial<ReviewFormData>;
  onSubmit: (data: ReviewFormData) => Promise<void>;
  isEditing?: boolean;
}

const RATING_ICONS = {
  scenario: BookOpen,
  visual: Eye,
  music: Music,
  acting: Users,
};

const RATING_LABELS = {
  scenario: 'Scénario',
  visual: 'Visuel',
  music: 'Musique',
  acting: 'Acting',
};

const RATING_DESCRIPTIONS = {
  scenario: "Qualité de l'histoire, intrigue, dialogues",
  visual: 'Cinématographie, effets visuels, direction artistique',
  music: 'Bande originale, sound design, ambiance sonore',
  acting: 'Performance des acteurs, casting',
};

export default function RatingForm({
  movie,
  mediaType = 'movie',
  initialData,
  onSubmit,
  isEditing = false,
}: RatingFormProps) {
  const [ratings, setRatings] = useState<MovieRating>({
    scenario: initialData?.rating_scenario ?? 5,
    visual: initialData?.rating_visual ?? 5,
    music: initialData?.rating_music ?? 5,
    acting: initialData?.rating_acting ?? 5,
  });
  const [reviewText, setReviewText] = useState(initialData?.review_text ?? '');
  const [watchedDate, setWatchedDate] = useState(
    initialData?.watched_date ?? new Date().toISOString().split('T')[0]
  );
  const [isFavorite, setIsFavorite] = useState(initialData?.is_favorite ?? false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calcul de la note globale
  const globalRating =
    (ratings.scenario + ratings.visual + ratings.music + ratings.acting) / 4;

  const handleRatingChange = (key: keyof MovieRating, value: number) => {
    setRatings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const formData: ReviewFormData = {
        tmdb_id: movie.id,
        media_type: mediaType,
        title: movie.title,
        original_title: movie.original_title,
        poster_path: movie.poster_path ?? undefined,
        backdrop_path: movie.backdrop_path ?? undefined,
        release_date: movie.release_date,
        overview: movie.overview,
        genres: movie.genres.map((g) => g.name),
        runtime: movie.runtime,
        number_of_seasons: movie.number_of_seasons,
        number_of_episodes: movie.number_of_episodes,
        rating_scenario: ratings.scenario,
        rating_visual: ratings.visual,
        rating_music: ratings.music,
        rating_acting: ratings.acting,
        review_text: reviewText || undefined,
        watched_date: watchedDate,
        is_favorite: isFavorite,
      };

      await onSubmit(formData);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Note Globale */}
      <div className="text-center p-6 bg-surface border border-line rounded-xl">
        <p className="text-xs uppercase tracking-wider text-muted mb-3">Note globale</p>
        <div className="flex items-baseline justify-center gap-2">
          <Star className="w-5 h-5 text-accent self-center" fill="currentColor" />
          <span className="font-display text-6xl leading-none text-cream tabular-nums">
            {globalRating.toFixed(1)}
          </span>
          <span className="text-lg text-faint">/10</span>
        </div>
        <p className="text-xs text-faint mt-3">
          Calculée automatiquement à partir des 4 critères
        </p>
      </div>

      {/* Critères de notation */}
      <div className="space-y-5">
        <h3 className="text-xs font-medium uppercase tracking-wider text-muted">
          Critères de notation
        </h3>

        <div className="grid gap-3">
          {(Object.keys(RATING_ICONS) as Array<keyof MovieRating>).map((key) => {
            const Icon = RATING_ICONS[key];
            return (
              <div
                key={key}
                className="p-4 bg-surface rounded-xl border border-line"
              >
                <div className="flex items-start justify-between mb-3 gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/[0.04] border border-line rounded-lg">
                      <Icon className="w-4 h-4 text-muted" />
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-cream">{RATING_LABELS[key]}</h4>
                      <p className="text-xs text-faint">
                        {RATING_DESCRIPTIONS[key]}
                      </p>
                    </div>
                  </div>
                  <span className="font-display text-2xl leading-none text-cream tabular-nums">
                    {ratings[key].toFixed(1)}
                  </span>
                </div>
                <RatingSlider
                  value={ratings[key]}
                  onChange={(value) => handleRatingChange(key, value)}
                  label={RATING_LABELS[key]}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Commentaire */}
      <div className="space-y-2">
        <label htmlFor="review" className="block text-sm font-medium text-muted">
          Votre avis <span className="text-faint">(optionnel)</span>
        </label>
        <textarea
          id="review"
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          placeholder={mediaType === 'tv' ? 'Qu\'avez-vous pensé de cette série ?' : 'Qu\'avez-vous pensé de ce film ?'}
          rows={4}
          className="w-full p-4 bg-surface border border-line rounded-xl text-cream text-[15px]
                   placeholder:text-faint focus:outline-none focus:border-accent/60 focus:ring-4
                   focus:ring-accent/10 resize-none transition-all"
        />
      </div>

      {/* Date de visionnage et Favori */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <label htmlFor="watchedDate" className="block text-sm font-medium text-muted mb-2">
            Date de visionnage
          </label>
          <input
            type="date"
            id="watchedDate"
            value={watchedDate}
            onChange={(e) => setWatchedDate(e.target.value)}
            className="w-full h-12 px-4 bg-surface border border-line rounded-xl text-cream text-sm
                     focus:outline-none focus:border-accent/60 focus:ring-4 focus:ring-accent/10
                     transition-all"
          />
        </div>

        <div className="flex-1">
          <span className="block text-sm font-medium text-muted mb-2">Favori</span>
          <button
            type="button"
            onClick={() => setIsFavorite(!isFavorite)}
            aria-pressed={isFavorite}
            className={`w-full h-12 rounded-xl border transition-colors flex items-center justify-center gap-2 text-sm font-medium ${
              isFavorite
                ? 'bg-accent/10 border-accent/40 text-accent'
                : 'bg-surface border-line text-muted hover:border-white/20 hover:text-cream'
            }`}
          >
            <Heart
              className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`}
            />
            {isFavorite ? 'Dans mes favoris' : 'Ajouter aux favoris'}
          </button>
        </div>
      </div>

      {/* Bouton de soumission */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full h-12 bg-cream text-ink rounded-full
                 font-medium hover:bg-white transition-colors disabled:opacity-50
                 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Enregistrement…
          </>
        ) : (
          <>
            <Save className="w-4 h-4" />
            {isEditing ? 'Modifier ma note' : 'Enregistrer ma note'}
          </>
        )}
      </button>
    </form>
  );
}
