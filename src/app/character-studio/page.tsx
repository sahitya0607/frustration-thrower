'use client';

import React, { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { CharacterPreviewCanvas } from '@/components/three/CharacterPreviewCanvas';
import { CharacterCustomizer } from '@/components/character/CharacterCustomizer';
import { DEFAULT_PLAYER_CONFIG } from '@/config/characterPresets';
import type { CharacterConfig } from '@/types/game';
import { useGameStore } from '@/stores/useGameStore';

export default function CharacterStudioPage() {
  const { playerCharacter, setPlayerCharacter } = useGameStore();
  const [draft, setDraft] = useState<CharacterConfig>(
    playerCharacter ?? DEFAULT_PLAYER_CONFIG
  );
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (playerCharacter) {
      setDraft(playerCharacter);
    }
  }, [playerCharacter]);

  const handleSave = async () => {
    const cleaned = {
      ...draft,
      name: draft.name.trim() || 'Striker',
      id: draft.id || `player-${Date.now()}`,
    };
    await setPlayerCharacter(cleaned);
    setSavedNotice('Saved to local IndexedDB');
    setTimeout(() => setSavedNotice(null), 2500);
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="border-b border-zinc-800/80 pb-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-red-500">
            Player Studio
          </p>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Customize Your Avatar
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Real-time 3D character customization persisted locally in IndexedDB.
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
              mode="player"
              value={draft}
              onChange={setDraft}
              onSave={handleSave}
              saveLabel="Save Player Character"
              savedNotice={savedNotice}
            />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
