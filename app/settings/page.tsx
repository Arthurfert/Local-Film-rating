'use client';

import { useEffect, useState } from 'react';

interface StreamProviderConfig {
  name: string;
  type: 'embed' | 'direct';
  movieUrlPattern: string;
  tvUrlPattern: string;
}

interface ConfigForm {
  tmdbApiKey: string;
  tmdbApiReadAccessToken: string;
  streamProvider: string;
  streamMovieUrlPattern: string;
  streamTvUrlPattern: string;
  streamProviders: StreamProviderConfig[];
}

export default function SettingsPage() {
  const [config, setConfig] = useState<ConfigForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetch('/api/config')
      .then((r) => {
        if (!r.ok) throw new Error('config unavailable');
        return r.json();
      })
      .then((c) => setConfig({ ...c, streamProviders: c.streamProviders || [] }))
      .catch(() => setMessage({ type: 'error', text: 'Impossible de charger la configuration' }));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!config) return;
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch('/api/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Erreur lors de la sauvegarde');
      }

      setMessage({ type: 'success', text: 'Configuration sauvegardée' });
    } catch (err) {
      setMessage({ type: 'error', text: (err as Error).message });
    } finally {
      setSaving(false);
    }
  }

  function addProvider() {
    if (!config) return;
    setConfig({
      ...config,
      streamProviders: [
        ...config.streamProviders,
        { name: '', type: 'embed', movieUrlPattern: '', tvUrlPattern: '' },
      ],
    });
  }

  function removeProvider(idx: number) {
    if (!config) return;
    setConfig({
      ...config,
      streamProviders: config.streamProviders.filter((_, i) => i !== idx),
    });
  }

  function updateProvider(idx: number, field: keyof StreamProviderConfig, value: string) {
    if (!config) return;
    const updated = [...config.streamProviders];
    updated[idx] = { ...updated[idx], [field]: value };
    setConfig({ ...config, streamProviders: updated });
  }

  if (!config) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-6 h-6 rounded-full border-2 border-line border-t-muted animate-spin" />
          <div className="text-muted text-sm">Chargement…</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 sm:pt-32 pb-16 px-5 sm:px-8 max-w-2xl mx-auto">

      <div className="text-center mb-10">
        <h1 className="font-display text-5xl sm:text-6xl leading-none tracking-tight text-cream mb-3">
          Paramètres
        </h1>
        <p className="text-muted text-sm sm:text-base max-w-lg mx-auto">
          Configurez vos clés API et vos sources de streaming
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        <section className="border border-line bg-surface rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-medium text-cream">API TMDB</h2>
            <p className="text-sm text-muted mt-1">
              Obligatoire pour rechercher des films et séries. Obtenez vos clés sur{' '}
              <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener noreferrer"
                 className="text-accent hover:text-cream underline underline-offset-4 transition-colors">
                themoviedb.org
              </a>
            </p>
          </div>

          <Field
            label="Clé API (API Key)"
            value={config.tmdbApiKey}
            onChange={(v) => setConfig({ ...config, tmdbApiKey: v })}
            placeholder="Entrez votre clé API TMDB"
          />

          <Field
            label="Jeton d'accès (Read Access Token)"
            value={config.tmdbApiReadAccessToken}
            onChange={(v) => setConfig({ ...config, tmdbApiReadAccessToken: v })}
            placeholder="Entrez votre jeton d'accès TMDB"
          />
        </section>

        <section className="border border-line bg-surface rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-base font-medium text-cream">Sources de streaming</h2>
            <button
              type="button"
              onClick={addProvider}
              className="shrink-0 px-4 py-2 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-line text-cream text-[13px] font-medium transition-colors"
            >
              + Ajouter
            </button>
          </div>
          <p className="text-sm text-muted -mt-2">
            Ajoutez un ou plusieurs fournisseurs. Vous pourrez basculer entre eux sur la page de lecture.
          </p>

          {config.streamProviders.length === 0 && (
            <div className="text-center py-8 text-faint text-sm">
              Aucun fournisseur configuré. Cliquez sur « + Ajouter » pour en créer un.
            </div>
          )}

          {config.streamProviders.map((p, idx) => (
            <div key={idx} className="border border-line rounded-xl p-4 space-y-4 bg-ink/40">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-faint uppercase tracking-wider">
                  Fournisseur #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeProvider(idx)}
                  className="text-faint hover:text-red-400 text-xs font-medium transition-colors"
                >
                  Supprimer
                </button>
              </div>

              <Field
                label="Nom"
                value={p.name}
                onChange={(v) => updateProvider(idx, 'name', v)}
                placeholder="Choisissez un nom pour ce fournisseur"
              />

              <SelectField
                label="Type"
                value={p.type}
                onChange={(v) => updateProvider(idx, 'type', v)}
                options={[
                  { value: 'embed', label: 'Embed (iframe)' },
                  { value: 'direct', label: 'Direct (URL directe)' },
                ]}
              />

              <Field
                label="Pattern URL Films"
                value={p.movieUrlPattern}
                onChange={(v) => updateProvider(idx, 'movieUrlPattern', v)}
                placeholder="ex: https://provider/movie/{id}"
                hint="Utilisez {'{id}'} pour l'ID du film"
              />

              <Field
                label="Pattern URL Séries"
                value={p.tvUrlPattern}
                onChange={(v) => updateProvider(idx, 'tvUrlPattern', v)}
                placeholder="ex: https://provider/tv/{id}/{season}/{ep}"
                hint="Utilisez {'{id}'}, {'{season}'}, {'{ep}'}"
              />
            </div>
          ))}
        </section>

        {message && (
          <div className={`px-4 py-3 rounded-xl text-sm border ${
            message.type === 'success'
              ? 'bg-accent/10 text-accent border-accent/30'
              : 'bg-red-500/10 text-red-400 border-red-500/30'
          }`}>
            {message.text}
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full h-12 px-6 rounded-full bg-cream text-ink font-medium hover:bg-white
                     transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {saving ? 'Sauvegarde…' : 'Sauvegarder'}
        </button>
      </form>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm text-muted mb-1.5 block">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-11 bg-ink/60 border border-line rounded-lg px-3.5
                   text-cream text-sm placeholder:text-faint outline-none
                   focus:border-accent/60 focus:ring-4 focus:ring-accent/10 transition-all"
      />
      {hint && <span className="text-xs text-faint mt-1.5 block">{hint}</span>}
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block">
      <span className="text-sm text-muted mb-1.5 block">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-11 bg-ink/60 border border-line rounded-lg px-3.5
                   text-cream text-sm outline-none cursor-pointer
                   focus:border-accent/60 focus:ring-4 focus:ring-accent/10 transition-all"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-surface">
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
