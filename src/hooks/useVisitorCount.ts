import { useState, useEffect } from 'react';

const COUNTER_NAMESPACE = 'align-studio-vaptechsol';
const COUNTER_KEY = 'visits';
const SESSION_KEY = 'align-studio-session-counted';
const CACHE_KEY = 'align-studio-visitor-cache';

export function useVisitorCount() {
  const [count, setCount] = useState<number | null>(() => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = parseInt(cached, 10);
        return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
      }
    } catch {
      // Ignore storage errors
    }
    return null;
  });

  useEffect(() => {
    let cancelled = false;

    const fetchVisitorCount = async () => {
      let alreadyCounted = false;
      try {
        alreadyCounted = sessionStorage.getItem(SESSION_KEY) === '1';
      } catch {
        // Ignore storage errors
      }

      const endpoint = alreadyCounted
        ? `https://api.counterapi.dev/v1/${COUNTER_NAMESPACE}/${COUNTER_KEY}`
        : `https://api.counterapi.dev/v1/${COUNTER_NAMESPACE}/${COUNTER_KEY}/up`;

      try {
        const res = await fetch(endpoint, { method: 'GET' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as { count?: number };

        if (!cancelled && typeof data.count === 'number' && Number.isFinite(data.count)) {
          setCount(data.count);
          try {
            localStorage.setItem(CACHE_KEY, String(data.count));
            if (!alreadyCounted) {
              sessionStorage.setItem(SESSION_KEY, '1');
            }
          } catch {
            // Ignore storage errors
          }
        }
      } catch {
        // Graceful offline/ad-blocker fallback using local cache
        if (!cancelled) {
          try {
            const cached = localStorage.getItem(CACHE_KEY);
            const base = cached ? parseInt(cached, 10) : 0;
            const next = alreadyCounted ? Math.max(1, base) : Math.max(1, (Number.isFinite(base) ? base : 0) + 1);
            setCount(next);
            localStorage.setItem(CACHE_KEY, String(next));
            if (!alreadyCounted) {
              sessionStorage.setItem(SESSION_KEY, '1');
            }
          } catch {
            setCount(1);
          }
        }
      }
    };

    fetchVisitorCount();

    return () => {
      cancelled = true;
    };
  }, []);

  return count;
}
