'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { CharacterPreviewCanvas } from '@/components/three/CharacterPreviewCanvas';
import { CharacterCustomizer } from '@/components/character/CharacterCustomizer';
import {
  DEFAULT_PLAYER_CONFIG,
  createRandomFictionalRival,
} from '@/config/characterPresets';
import type { CharacterConfig } from '@/types/game';
import { useGameStore } from '@/stores/useGameStore';

export default function RivalStudioPage() {
  const router = useRouter();
  const initialized = useGameStore((state) => state.initialized);
  const tempRival = useGameStore((state) => state.tempRival);
  const setTempRival = useGameStore((state) => state.setTempRival);
  const [draftOverride, setDraftOverride] = useState<CharacterConfig | null>(null);
  const [defaultRival] = useState<CharacterConfig>(() => ({
    ...DEFAULT_PLAYER_CONFIG,
    id: 'rival-initial',
    name: 'Vexor Vance',
  }));
  const draft = draftOverride ?? (initialized ? tempRival ?? defaultRival : defaultRival);

  const handleRandomize = () => {
    setDraftOverride(createRandomFictionalRival());
  };

  const handleSaveAndContinue = () => {
    const cleaned: CharacterConfig = {
      ...draft,
      name: draft.name.trim() || 'Vexor Vance',
      updatedAt: Date.now(),
    };
    setTempRival(cleaned);
    router.push('/game');
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="border-b border-zinc-800/80 pb-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-red-500">
            Fictional Rival Studio
          </p>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Create Fictional Rival
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Design or randomize a fictional sparring rival. Stored strictly as
            temporary session data.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <CharacterPreviewCanvas
              config={draft}
              className="h-[480px] w-full sticky top-6"
            />
          </div>
          <div className="lg:col-span-7 rounded-xl border border-zinc-800 bg-[#0b0b0f] p-6">
            <CharacterCustomizer
              mode="rival"
              value={draft}
              onChange={setDraftOverride}
              onRandomize={handleRandomize}
              onSave={handleSaveAndContinue}
              saveLabel="Save Rival & Continue"
            />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
