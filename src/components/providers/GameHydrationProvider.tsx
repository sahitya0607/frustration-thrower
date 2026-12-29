'use client';

import React, { useEffect } from 'react';
import { useGameStore } from '@/stores/useGameStore';

export function GameHydrationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const hydrate = useGameStore((s) => s.hydrate);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return <>{children}</>;
}
