import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import NavBar from '@/components/NavBar';
import SessionBootstrap from '@/components/SessionBootstrap';

// Allo (SIL OFL 1.1) : police variable poids 100-900 + axes ROND / opsz.
// Licence conservée dans public/fonts/Allo-OFL.txt.
const allo = localFont({
  src: '../node_modules/allo-font/fonts/webfonts/AlloVariable.woff2',
  variable: '--font-allo',
  weight: '100 900',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Local Film Rating',
  description: 'Notation de films et watchlist en local',
  keywords: ['films', 'notation', 'reviews', 'cinéma', 'collection'],
  icons: {
    icon: '/icon.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className={`${allo.variable} font-sans bg-ink text-cream antialiased`}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-cream focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ink"
        >
          Aller au contenu
        </a>
        <div className="min-h-screen flex flex-col">
          <SessionBootstrap />
          <NavBar />

          <main id="main" className="flex-1">{children}</main>

          <footer className="border-t border-line/70 py-8 mt-auto">
            <div className="container mx-auto px-6 max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-faint">
              <p>Local Film Rating © {new Date().getFullYear()}</p>
              <p>
                Données fournies par{' '}
                <a
                  href="https://www.themoviedb.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted hover:text-cream underline underline-offset-4 transition-colors"
                >
                  TMDB
                </a>
              </p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
