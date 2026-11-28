'use client';

import { useEffect } from 'react';
import { withBasePath } from '@/lib/base-path';

function isStaleChunkError(err: Error & { digest?: string }) {
  const msg = `${err?.name || ''} ${err?.message || ''}`;
  return /ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module|Importing a module script failed|not find module/i.test(
    msg,
  );
}

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (!isStaleChunkError(error)) return;
    try {
      const guardKey = `rslpred2_chunk_reload_${window.location.pathname}`;
      const lastReload = Number(sessionStorage.getItem(guardKey) || '0');
      if (Date.now() - lastReload > 15_000) {
        sessionStorage.setItem(guardKey, String(Date.now()));
        window.location.reload();
      }
    } catch {
      window.location.reload();
    }
  }, [error]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <section className="space-y-4 border-t border-[var(--line)] pt-6">
        <p className="sci-kicker">Application Recovery</p>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">
          Interface update detected — reload required
        </h1>
        <p className="text-base leading-relaxed text-[var(--ink-secondary)]">
          A newer release of RSLpred-2.0 was deployed while this browser tab remained open, or a
          temporary network interruption occurred during navigation. Reloading fetches the current
          application cleanly.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-primary"
          >
            Reload Page
          </button>
          <button type="button" onClick={() => reset()} className="btn-outline">
            Try Again
          </button>
          <a href={withBasePath('/prediction')} className="btn-outline">
            Open Prediction Workspace →
          </a>
        </div>
      </section>
    </div>
  );
}
