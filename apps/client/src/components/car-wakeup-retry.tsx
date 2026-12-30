'use client';

import { Loader2, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'https://carsale-1.onrender.com/api';
const healthUrl = `${apiUrl.replace(/\/api\/?$/, '')}/health`;
const MAX_AUTO_ATTEMPTS = 15;
const RETRY_INTERVAL_MS = 4000;

export function CarWakeupRetry({ carId }: { carId: string }) {
  const router = useRouter();
  const [attempt, setAttempt] = useState(1);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;

    async function probeAndRefresh() {
      if (cancelled) return;
      setRetrying(true);
      try {
        const response = await fetch(healthUrl, {
          cache: 'no-store',
          signal: AbortSignal.timeout(10_000),
        });
        if (!cancelled && (response.ok || response.status === 429)) {
          router.refresh();
          return;
        }
      } catch {
        // Backend still waking up.
      } finally {
        if (!cancelled) setRetrying(false);
      }

      if (!cancelled && attempt < MAX_AUTO_ATTEMPTS) {
        timer = window.setTimeout(() => {
          setAttempt((current) => current + 1);
        }, RETRY_INTERVAL_MS);
      }
    }

    timer = window.setTimeout(probeAndRefresh, attempt === 1 ? 1500 : RETRY_INTERVAL_MS);

    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [attempt, carId, router]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-line bg-surface text-signal shadow-soft">
        <Loader2 className="animate-spin" size={26} />
      </div>
      <h1 className="mt-5 text-3xl font-black text-foreground">Loading vehicle details…</h1>
      <p className="mt-3 text-sm leading-6 text-muted">
        Our inventory server is waking up. This usually takes a few seconds and the page will refresh automatically.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          className="bg-brand-gradient inline-flex h-11 items-center gap-2 rounded-panel px-5 text-sm font-black text-white shadow-theme hover:opacity-90 disabled:opacity-60"
          disabled={retrying}
          onClick={() => router.refresh()}
          type="button"
        >
          <RefreshCw className={retrying ? 'animate-spin' : undefined} size={16} />
          Retry now
        </button>
        <Link
          className="inline-flex h-11 items-center rounded-panel border border-line bg-surface px-5 text-sm font-black text-foreground hover:border-signal"
          href="/dashboard"
        >
          Back to cars
        </Link>
      </div>
    </div>
  );
}
