'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Settings } from 'lucide-react';

const LINKS = [
  { href: '/', label: 'Mes notes' },
  { href: '/watchlist', label: 'Watchlist' },
];

export default function NavBar() {
  const pathname = usePathname();

  // Cacher la barre de navigation sur les pages de notation et de vue de note
  const isHidden = pathname.startsWith('/rate') || pathname.startsWith('/watch/') || pathname.startsWith('/media');

  if (isHidden) {
    return null;
  }

  return (
    <div className="fixed top-4 sm:top-5 left-0 right-0 flex justify-center z-50 px-4">
      <div className="flex items-center gap-0.5 rounded-full border border-line bg-surface/90 backdrop-blur-xl p-1 shadow-[0_10px_40px_rgba(0,0,0,0.45)]">
        <nav className="flex items-center gap-0.5" aria-label="Navigation principale">
          {LINKS.map(({ href, label }) => {
            const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                className={`rounded-full px-3.5 sm:px-4 py-2 text-[13px] sm:text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-white/[0.08] text-cream'
                    : 'text-muted hover:text-cream'
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="mx-1 h-5 w-px bg-line" />
        <Link
          href="/settings"
          aria-label="Paramètres"
          title="Paramètres"
          className={`rounded-full p-2.5 transition-colors ${
            pathname.startsWith('/settings')
              ? 'bg-white/[0.08] text-cream'
              : 'text-muted hover:text-cream'
          }`}
        >
          <Settings size={16} />
        </Link>
      </div>
    </div>
  );
}
