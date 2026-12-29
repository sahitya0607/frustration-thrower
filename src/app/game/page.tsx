'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Play,
  Dices,
  UserCheck,
  Swords,
  Globe2,
  AlertCircle,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { CharacterPreviewCanvas } from '@/components/three/CharacterPreviewCanvas';
import { ENVIRONMENT_LIST, ENVIRONMENTS } from '@/config/environments';
import {
  DEFAULT_PLAYER_CONFIG,
  createRandomFictionalRival,
} from '@/config/characterPresets';
import { useGameStore } from '@/stores/useGameStore';
import { MedicalBillModal } from '@/components/game/MedicalBillModal';

export default function GameLauncherPage() {
  const router = useRouter();
  const {
    playerCharacter,
    setPlayerCharacter,
    tempRival,
    setTempRival,
    selectedEnvironment,
    setSelectedEnvironment,
    startSession,
    completedSessionSummary,
    clearCompletedSummary,
  } = useGameStore();

  const handleQuickSetupPlayer = async () => {
    await setPlayerCharacter({
      ...DEFAULT_PLAYER_CONFIG,
      id: `player-${Date.now()}`,
    });
  };

  const handleRandomizeRival = () => {
    setTempRival(createRandomFictionalRival());
  };

  const handleStartGame = async () => {
    if (!playerCharacter) {
      await handleQuickSetupPlayer();
    }
    if (!tempRival) {
      setTempRival(createRandomFictionalRival());
    }
    const session = startSession(selectedEnvironment);
    if (session) {
      router.push('/game/session');
    }
  };

  const env = ENVIRONMENTS[selectedEnvironment];

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800/80 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-red-500">
              Session Launcher
            </p>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              Prepare 3D Arena Session
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Verify your player avatar, fictional rival, and target environment
              before entering gameplay.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleStartGame()}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-6 py-3 text-sm font-bold text-white hover:bg-red-500 transition shadow-lg shadow-red-950/40"
          >
            <Play className="h-4 w-4 fill-current" />
            Enter 3D Gameplay
          </button>
        </div>

        {/* Checklist Grid */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Player Card */}
          <div className="rounded-xl border border-zinc-800 bg-[#0b0b0f] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                <UserCheck className="h-4 w-4 text-red-500" />
                1. Player Avatar
              </div>
              <Link
                href="/character-studio"
                className="text-xs font-medium text-red-400 hover:text-red-300"
              >
                Edit in Studio
              </Link>
            </div>

            {playerCharacter ? (
              <div className="space-y-3">
                <CharacterPreviewCanvas
                  config={playerCharacter}
                  className="h-[260px] w-full"
                  showLightingControls={false}
                />
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-white">
                    {playerCharacter.name}
                  </span>
                  <span className="text-xs text-zinc-400 capitalize">
                    {playerCharacter.bodyType} · {playerCharacter.upperClothing}
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-lg border border-amber-900/50 bg-amber-950/20 p-4 text-xs text-amber-200 space-y-3">
                <div className="flex items-center gap-2 font-semibold">
                  <AlertCircle className="h-4 w-4 text-amber-400" />
                  No saved player profile found
                </div>
                <p className="text-amber-200/80">
                  Create one in the studio or initialize the default Striker
                  preset automatically when you launch.
                </p>
                <button
                  type="button"
                  onClick={() => void handleQuickSetupPlayer()}
                  className="rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-1.5 font-semibold text-white hover:bg-zinc-800"
                >
                  Initialize Default Striker
                </button>
              </div>
            )}
          </div>

          {/* Fictional Rival Card */}
          <div className="rounded-xl border border-zinc-800 bg-[#0b0b0f] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                <Swords className="h-4 w-4 text-red-500" />
                2. Fictional Rival (Temporary)
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleRandomizeRival}
                  className="inline-flex items-center gap-1 text-xs font-medium text-zinc-300 hover:text-white"
                >
                  <Dices className="h-3.5 w-3.5 text-red-400" />
                  Randomize
                </button>
                <Link
                  href="/rival-studio"
                  className="text-xs font-medium text-red-400 hover:text-red-300"
                >
                  Open Studio
                </Link>
              </div>
            </div>

            {tempRival ? (
              <div className="space-y-3">
                <CharacterPreviewCanvas
                  config={tempRival}
                  className="h-[260px] w-full"
                  showLightingControls={false}
                />
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-white">{tempRival.name}</span>
                  <span className="text-xs text-zinc-400 capitalize">
                    {tempRival.bodyType} · {tempRival.upperClothing}
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-6 text-center space-y-3">
                <p className="text-xs text-zinc-400">
                  No temporary rival created yet. Randomize one now or design
                  one in the Rival Studio.
                </p>
                <button
                  type="button"
                  onClick={handleRandomizeRival}
                  className="inline-flex items-center gap-2 rounded-lg bg-zinc-800 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-700"
                >
                  <Dices className="h-4 w-4 text-red-400" />
                  Generate Fictional Rival
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Environment Selector */}
        <div className="rounded-xl border border-zinc-800 bg-[#0b0b0f] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              <Globe2 className="h-4 w-4 text-red-500" />
              3. Select Arena / World —{' '}
              <span className="text-white">{env.name}</span>
            </div>
            <Link
              href="/world"
              className="text-xs font-medium text-red-400 hover:text-red-300"
            >
              View Details
            </Link>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7">
            {ENVIRONMENT_LIST.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedEnvironment(item.id)}
                className={`rounded-lg border px-3 py-2.5 text-left text-xs transition ${
                  selectedEnvironment === item.id
                    ? 'border-red-500 bg-red-600/15 text-white'
                    : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <div className="font-semibold truncate">{item.name}</div>
                <div className="text-[10px] uppercase text-zinc-500 mt-0.5">
                  {item.category}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {completedSessionSummary && (
        <MedicalBillModal
          session={completedSessionSummary}
          onPlayAgain={() => {
            clearCompletedSummary();
            void handleStartGame();
          }}
          onGoDashboard={() => {
            clearCompletedSummary();
            router.push('/dashboard');
          }}
          onGoHistory={() => {
            clearCompletedSummary();
            router.push('/sessions');
          }}
        />
      )}
    </AppShell>
  );
}
