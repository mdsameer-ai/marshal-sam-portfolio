import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'ms_perf_mode';

function readInitialLiteMode(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'lite';
  } catch {
    return false;
  }
}

export function useLiteMode() {
  const [liteMode, setLiteMode] = useState<boolean>(readInitialLiteMode);

  useEffect(() => {
    document.documentElement.classList.toggle('lite-mode', liteMode);
    try {
      window.localStorage.setItem(STORAGE_KEY, liteMode ? 'lite' : 'full');
    } catch {
      // Ignore storage failures in private browsing.
    }
  }, [liteMode]);

  const toggleLiteMode = useCallback(() => {
    setLiteMode((prev) => !prev);
  }, []);

  return { liteMode, toggleLiteMode };
}
