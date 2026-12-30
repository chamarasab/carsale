'use client';

import { RefreshCw, X } from 'lucide-react';
import { useEffect, useState } from 'react';

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'https://carsale-1.onrender.com/api';

export function SiteUpdateAlert() {
  const [updating, setUpdating] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkStatus() {
      try {
        const res = await fetch(`${apiUrl}/scraper/public-status`, {
          cache: 'no-store',
          signal: AbortSignal.timeout(5000),
        });
        if (!res.ok) return;
        const data = (await res.json()) as { updating?: boolean };
        if (active) setUpdating(Boolean(data.updating));
      } catch {
        // Ignore transient network errors while API is waking
      }
    }

    void checkStatus();
    const timer = window.setInterval(checkStatus, 30_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  if (!updating || dismissed) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 left-4 right-4 z-50 mx-auto max-w-md rounded-panel border border-brass/50 bg-jdm-panel/95 p-4 text-white shadow-2xl backdrop-blur sm:left-6 sm:right-auto"
      role="alert"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-brass/20 text-brass">
          <RefreshCw className="animate-spin" size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-black text-white">Site update is ongoing</p>
          <p className="mt-1 text-xs leading-5 text-white/80">
            We are refreshing our latest Japan auction listings. Please check back in 5 minutes.
          </p>
        </div>
        <button
          aria-label="Dismiss site update notice"
          className="grid size-8 shrink-0 place-items-center rounded-panel text-white/60 transition hover:bg-white/10 hover:text-white"
          onClick={() => setDismissed(true)}
          type="button"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
