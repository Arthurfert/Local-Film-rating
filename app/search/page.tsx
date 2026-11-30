import SearchBar from '@/components/SearchBar';

const STEPS = [
  {
    title: 'Cherchez un titre',
    text: 'Films et séries, par nom français ou original.',
  },
  {
    title: 'Choisissez la fiche',
    text: 'Vérifiez l’affiche et l’année avant d’ouvrir la fiche.',
  },
  {
    title: 'Notez quatre critères',
    text: 'Scénario, visuel, musique et acting composent la note globale.',
  },
];

export default function SearchPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-5 sm:px-8 pt-28 sm:pt-36 pb-16">
      <section className="relative z-40 max-w-2xl mx-auto text-center animate-hero-in">
        <h1 className="font-display text-5xl sm:text-6xl md:text-7xl leading-[0.95] tracking-tight text-cream">
          Chercher un film
        </h1>
        <p className="mt-4 text-[15px] sm:text-base text-muted">
          Trouvez un film ou une série, puis ajoutez-le à votre collection.
        </p>

        <div className="relative mt-8 sm:mt-10 z-50">
          <SearchBar />
        </div>
      </section>

      <section className="mt-20 sm:mt-28 pt-10 border-t border-line">
        <div className="grid sm:grid-cols-3 gap-8 sm:gap-10">
          {STEPS.map((step, index) => (
            <div key={step.title}>
              <span className="text-xs text-faint tabular-nums">{index + 1}</span>
              <h2 className="mt-2 text-[15px] font-medium text-cream">{step.title}</h2>
              <p className="mt-1 text-sm text-muted leading-relaxed">{step.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
