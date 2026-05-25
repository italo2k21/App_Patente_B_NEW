'use client';

import { useSyncExternalStore } from 'react';
import { useAppStore } from '@/lib/store';

const emptySubscribe = () => () => {};

/**
 * Hook that returns true once the Zustand store has rehydrated from localStorage.
 * Uses useSyncExternalStore to avoid the setState-in-effect lint issue.
 */
export function useHydrated(): boolean {
  const hasHydrated = useAppStore((s) => s._hasHydrated);
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  return mounted && hasHydrated;
}
