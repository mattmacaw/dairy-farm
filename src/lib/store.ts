import { useCallback, useEffect, useState } from 'react';
import { type AppState, initialState } from './ladder';

// All data lives in this browser only. Nothing is ever sent to a server.
const KEY = 'dairy-farm-v1';

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...initialState(), ...(JSON.parse(raw) as AppState) };
  } catch {
    // Corrupt or unavailable storage: start fresh rather than crash.
  }
  return initialState();
}

export function useAppState() {
  const [state, setState] = useState<AppState>(load);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    // Ask the browser not to clear our data under storage pressure.
    void navigator.storage?.persist?.();
  }, []);

  const update = useCallback((fn: (s: AppState) => AppState) => setState(fn), []);
  const replace = useCallback((s: AppState) => setState(s), []);
  return { state, update, replace };
}

export function downloadBackup(state: AppState) {
  const name = (state.profile?.name || 'dairy-farm').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${name}-milk-ladder-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
