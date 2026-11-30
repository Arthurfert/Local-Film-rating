import SearchBar from '@/components/SearchBar';
import DashboardContent from '@/components/DashboardContent';
import { getAllReviews, getStats } from '@/lib/db';

// Forcer le rendu dynamique (pas de cache)
export const dynamic = 'force-dynamic';

// Page principale - Server Component
export default async function DashboardPage() {
  // Charger les données côté serveur
  const reviews = await getAllReviews();
  const stats = await getStats();

  return (
    <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 pt-28 sm:pt-36 pb-16">
      {/* Hero Section */}
      <section className="relative z-40 max-w-3xl mx-auto text-center mb-14 sm:mb-20 animate-hero-in">
        <h1 className="font-display text-[clamp(2rem,10vw,2.5rem)] sm:text-6xl md:text-7xl leading-[1.02] tracking-tight text-cream">
          Votre journal
          <br className="sm:hidden" />
          {' '}cinématographique
        </h1>
        <p className="mt-4 text-[15px] sm:text-base text-muted">
          Notez ce que vous avez vu, gardez ce qui vous attend.
        </p>

        {/* Barre de recherche */}
        <div className="relative mt-8 sm:mt-10 z-50 max-w-2xl mx-auto">
          <SearchBar />
        </div>

        {/* Statistiques */}
        <p className="mt-6 flex items-center justify-center gap-x-4 gap-y-1 flex-wrap text-sm text-muted">
          <span>
            <strong className="font-number text-cream">{stats.total_reviews}</strong> titres
          </span>
          <span className="hidden min-[380px]:inline text-line" aria-hidden>·</span>
          <span>
            <strong className="font-number text-cream">
              {stats.total_reviews > 0 ? stats.avg_rating.toFixed(1) : '–'}
            </strong>{' '}
            de moyenne
          </span>
          <span className="hidden min-[380px]:inline text-line" aria-hidden>·</span>
          <span>
            <strong className="font-number text-cream">{stats.favorites_count}</strong> favoris
          </span>
        </p>
      </section>

      {/* Grille des films avec filtres */}
      <DashboardContent initialReviews={reviews} />
    </div>
  );
}
