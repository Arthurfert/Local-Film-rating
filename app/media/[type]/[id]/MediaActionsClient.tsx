'use client';

import type { Review } from '@/lib/types';
import {
  BookOpen,
  Eye,
  Music,
  Users,
  Star,
} from 'lucide-react';

interface MediaActionsClientProps {
  media: any;
  mediaType: 'movie' | 'tv';
  existingReview: Review;
}

function RatingCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="p-4 lg:p-5 rounded-xl border border-line bg-surface flex flex-col justify-center">
      <div className="flex items-center gap-2 text-muted">
        {icon}
        <span className="text-xs font-medium">{label}</span>
      </div>
      <p className="mt-1 font-display text-3xl leading-none text-cream tabular-nums">{value.toFixed(1)}</p>
      <div className="rating-bar mt-3" aria-hidden>
        <span style={{ width: `${value * 10}%` }} />
      </div>
    </div>
  );
}

export default function MediaActionsClient({
  media: _media,
  mediaType: _mediaType,
  existingReview,
}: MediaActionsClientProps) {
  return (
    <div className="animate-fade-in">
      {/* Ratings section */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 lg:gap-4">
        <div className="md:col-span-2 flex flex-col justify-center items-center gap-2 p-6 lg:p-8 rounded-xl bg-surface border border-line">
          <p className="text-xs text-muted font-medium tracking-wider uppercase">Note globale</p>
          <div className="flex items-center gap-2.5">
            <Star className="w-7 h-7 lg:w-9 lg:h-9 text-accent" fill="currentColor" />
            <p className="font-display text-6xl lg:text-7xl leading-none text-cream tabular-nums">
              {existingReview.rating_global.toFixed(1)}
            </p>
            <span className="text-lg text-faint self-end mb-1">/10</span>
          </div>
        </div>

        <div className="md:col-span-3 grid grid-cols-2 gap-3 lg:gap-4">
          <RatingCard
            icon={<BookOpen className="w-4 h-4" />}
            label="Scénario"
            value={existingReview.rating_scenario}
          />
          <RatingCard
            icon={<Eye className="w-4 h-4" />}
            label="Visuel"
            value={existingReview.rating_visual}
          />
          <RatingCard
            icon={<Music className="w-4 h-4" />}
            label="Musique"
            value={existingReview.rating_music}
          />
          <RatingCard
            icon={<Users className="w-4 h-4" />}
            label="Acting"
            value={existingReview.rating_acting}
          />
        </div>
      </div>

      {/* Review text */}
      {existingReview.review_text && (
        <div className="p-5 lg:p-6 bg-surface border border-line rounded-xl mt-3 lg:mt-4">
          <h3 className="text-xs font-medium uppercase tracking-wider text-muted mb-2">Mon avis</h3>
          <p className="text-cream/85 text-[15px] leading-relaxed whitespace-pre-wrap">{existingReview.review_text}</p>
        </div>
      )}
    </div>
  );
}
