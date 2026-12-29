'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Flame, ArrowRight } from 'lucide-react';
import { DEFAULT_PLAYER_CONFIG } from '@/config/characterPresets';
import type { CharacterConfig } from '@/types/game';
import { useGameStore } from '@/stores/useGameStore';
import { CharacterPreviewCanvas } from '@/components/three/CharacterPreviewCanvas';
import { CharacterCustomizer } from '@/components/character/CharacterCustomizer';

export default function CreateProfilePage() {
  const router = useRouter();
  const existing = useGameStore((s) => s.playerCharacter);
  const setPlayerCharacter = useGameStore((s) => s.setPlayerCharacter);

  const [draft, setDraft] = useState<CharacterConfig>(
    existing ?? DEFAULT_PLAYER_CONFIG
  );

  const handleSaveAndContinue = async () => {
    const cleanedName = draft.name.trim() || 'Striker';
    const finalId =
      draft.id === 'player-default' ? `player-${Date.now()}` : draft.id;
    await setPlayerCharacter({ ...draft, id: finalId, name: cleanedName });
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#070709] text-zinc-100">
      <header className="border-b border-zinc-800/80 bg-[#0b0b0f]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600/20 border border-red-500/40 text-red-500">
              <Flame className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold tracking-wider uppercase">
              Frustration Thrower
            </span>
          </Link>
          {existing && (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white"
            >
              Skip to Dashboard
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Create Player Profile
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Configure your primary 3D avatar. Saved locally in your browser&apos;s
            IndexedDB.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <CharacterPreviewCanvas
              config={draft}
              className="h-[460px] w-full sticky top-6"
            />
          </div>
          <div className="lg:col-span-7 rounded-xl border border-zinc-800 bg-[#0b0b0f] p-6">
            <CharacterCustomizer
              mode="player"
              value={draft}
              onChange={setDraft}
              onSave={handleSaveAndContinue}
              saveLabel="Create Profile & Enter Hub"
            />
          </div>
        </div>
      </main>
    </div>
  );
}
