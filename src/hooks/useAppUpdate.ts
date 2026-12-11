import { useEffect, useRef, useState, useCallback } from 'react';
import { registerSW } from 'virtual:pwa-register';
import { VERSION } from '../version';

const CHECK_INTERVAL_MS = 10 * 60 * 1000; // Check every 10 minutes

export function useAppUpdate() {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [latestVersion, setLatestVersion] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const updateSWRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null);
  const swRegRef = useRef<ServiceWorkerRegistration | null>(null);

  const checkRemoteVersion = useCallback(async () => {
    try {
      const res = await fetch(`/version.json?t=${Date.now()}`, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache' }
      });
      if (!res.ok) return;
      const data = (await res.json()) as { version?: string };
      if (data.version && data.version !== VERSION) {
        setLatestVersion(data.version);
        setUpdateAvailable(true);
      }
    } catch {
      // Offline or unreachable; ignore silently
    }
  }, []);

  useEffect(() => {
    const updateSW = registerSW({
      immediate: true,
      onRegisteredSW(_swUrl, registration) {
        if (registration) {
          swRegRef.current = registration;
        }
      },
      onNeedRefresh() {
        setUpdateAvailable(true);
      },
      onOfflineReady() {
        console.log('[PWA] App ready to work offline');
      }
    });

    updateSWRef.current = updateSW;

    // Initial check + periodic check + check when user returns to tab
    const runCheck = () => {
      if (navigator.onLine) {
        swRegRef.current?.update().catch(() => {});
        void checkRemoteVersion();
      }
    };

    const initialTimer = setTimeout(runCheck, 4000);
    const interval = setInterval(runCheck, CHECK_INTERVAL_MS);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        runCheck();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [checkRemoteVersion]);

  const applyUpdate = useCallback(async () => {
    try {
      if (updateSWRef.current) {
        await updateSWRef.current(true);
      }
    } catch {
      // Fall back to hard reload below
    }
    window.location.reload();
  }, []);

  const dismissUpdate = useCallback(() => {
    setDismissed(true);
  }, []);

  return {
    showUpdateBanner: updateAvailable && !dismissed,
    latestVersion,
    applyUpdate,
    dismissUpdate
  };
}
