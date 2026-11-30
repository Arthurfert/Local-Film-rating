'use client';

import { useEffect } from 'react';

const RETRY_KEY = 'session-bootstrap';
const RETRY_COOLDOWN_MS = 60_000;

function getLastAttempt(): number {
  try {
    return Number(sessionStorage.getItem(RETRY_KEY)) || 0;
  } catch {
    return 0;
  }
}

function markAttempt(): void {
  try {
    sessionStorage.setItem(RETRY_KEY, String(Date.now()));
  } catch {
    // Stockage indisponible : le garde-fou est perdu, mais le login reste tenté.
  }
}

function clearAttempt(): void {
  try {
    sessionStorage.removeItem(RETRY_KEY);
  } catch {
    // Rien à faire.
  }
}

/**
 * Rend la session transparente : si le cookie a expiré ou a été refusé,
 * on recrée une session puis on recharge une fois. Évite de devoir passer
 * par /settings pour débloquer toutes les routes API.
 */
export default function SessionBootstrap() {
  useEffect(() => {
    let cancelled = false;
    let checking = false;

    const ensureSession = async () => {
      if (checking) return;
      checking = true;

      try {
        const res = await fetch('/api/auth/check', { cache: 'no-store' });
        if (!res.ok) return;
        const { authenticated } = await res.json();
        if (cancelled) return;

        if (authenticated) {
          clearAttempt();
          return;
        }

        // Pas plus d'un essai par minute : évite une boucle de rechargement
        // si le navigateur refuse tous les cookies.
        if (Date.now() - getLastAttempt() < RETRY_COOLDOWN_MS) return;
        markAttempt();

        const login = await fetch('/api/auth/auto-login', { method: 'POST' });
        if (login.ok && !cancelled) {
          window.location.reload();
        }
      } catch {
        // Réseau indisponible : la prochaine vérification réessaiera.
      } finally {
        checking = false;
      }
    };

    // Au chargement, puis quand on revient sur l'onglet après une longue pause.
    ensureSession();
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') ensureSession();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return null;
}
