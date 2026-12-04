'use client';

import { useEffect } from 'react';
import { useApp } from '@/lib/store';

export function StoreBoot() {
  const refreshDaily = useApp((s) => s.refreshDaily);

  useEffect(() => {
    useApp.persist.rehydrate();
  }, []);

  useEffect(() => {
    const unsub = useApp.subscribe((s) => {
      if (s.hydrated) refreshDaily();
    });
    return () => unsub();
  }, [refreshDaily]);

  return null;
}
