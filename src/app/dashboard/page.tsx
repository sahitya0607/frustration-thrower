'use client';

import React from 'react';
import Link from 'next/link';
import {
  Play,
  UserCog,
  Swords,
  Globe2,
  Sliders,
  Activity,
  Receipt,
  Clock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { CharacterPreviewCanvas } from '@/components/three/CharacterPreviewCanvas';
import { DEFAULT_PLAYER_CONFIG } from '@/config/characterPresets';
import { ENVIRONMENTS } from '@/config/environments';
import { formatNPR } from '@/config/damageRules';
import { useGameStore } from '@/stores/useGameStore';

export default function DashboardPage() {
  const {
    initialized,
    playerCharacter,
    tempRival,
    selectedEnvironment,
    sessionHistory,
    settings,
    updateSettings,
  } = useGameStore();

  const activePlayer = playerCharacter ?? DEFAULT_PLAYER_CONFIG;
  const activeEnv = ENVIRONMENTS[selectedEnvironment];
  const recentSession = sessionHistory[0];
  const totalBilled = sessionHistory.reduce((acc, s) => acc + s.totalCostNpr, 0);
  const totalInteractions = sessionHistory.reduce(
    (acc, s) => acc + s.interactionCount,
    0
  );

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800/80 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-red-500">
              Command Hub
            </p>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              Welcome back, {activePlayer.name}
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              {initialized && !playerCharacter
                ? 'Using default striker preset — customize or save your profile anytime.'
                : 'Ready to launch into a 3D physics session.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/character-studio"
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-zinc-200 hover:bg-zinc-800 transition"
            >
              <UserCog className="h-4 w-4 text-zinc-400" />
              Customize
            </Link>
            <Link
              href="/game"
              className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-500 transition shadow-lg shadow-red-950/40"
            >
              <Play className="h-4 w-4 fill-current" />
              Play Now
            </Link>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* 3D Character Preview */}
          <div className="lg:col-span-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-300">
                Active Player Avatar
              </h2>
              <Link
                href="/character-studio"
                className="text-xs font-medium text-red-400 hover:text-red-300"
              >
                Open Studio →
              </Link>
            </div>
            <CharacterPreviewCanvas
              config={activePlayer}
              className="h-[430px] w-full"
            />
          </div>

          {/* Right Column: World, Rival, Stats, Quick Settings */}
          <div className="lg:col-span-6 space-y-5">
            {/* Selected World */}
            <div className="rounded-xl border border-zinc-800 bg-[#0b0b0f] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  <Globe2 className="h-4 w-4 text-red-500" />
                  Selected Environment
                </div>
                <Link
                  href="/world"
                  className="text-xs font-medium text-red-400 hover:text-red-300"
                >
                  Change World
                </Link>
              </div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-white">{activeEnv.name}</h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {activeEnv.subtitle}
                  </p>
                </div>
                <span className="rounded-md border border-red-900/50 bg-red-950/30 px-2.5 py-1 text-[11px] font-semibold uppercase text-red-300">
                  {activeEnv.category}
                </span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                {activeEnv.description}
              </p>
            </div>

            {/* Rival Status */}
            <div className="rounded-xl border border-zinc-800 bg-[#0b0b0f] p-5 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  <Swords className="h-4 w-4 text-red-500" />
                  Fictional Rival (Session Only)
                </div>
                <div className="mt-1.5 text-base font-bold text-white">
                  {tempRival ? tempRival.name : 'No Rival Configured'}
                </div>
                <p className="text-xs text-zinc-500 mt-0.5">
                  {tempRival
                    ? `${tempRival.bodyType} · ${tempRival.upperClothing}`
                    : 'Create or randomize a fictional rival before launching.'}
                </p>
              </div>
              <Link
                href="/rival-studio"
                className="shrink-0 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 transition"
              >
                {tempRival ? 'Edit Rival' : 'Create Rival'}
              </Link>
            </div>

            {/* Session Statistics */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-zinc-800 bg-[#0b0b0f] p-4">
                <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                  <Activity className="h-3.5 w-3.5 text-red-500" />
                  Sessions
                </div>
                <div className="mt-1.5 text-xl font-bold text-white">
                  {sessionHistory.length}
                </div>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-[#0b0b0f] p-4">
                <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                  <Clock className="h-3.5 w-3.5 text-red-500" />
                  Hits
                </div>
                <div className="mt-1.5 text-xl font-bold text-white">
                  {totalInteractions}
                </div>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-[#0b0b0f] p-4">
                <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                  <Receipt className="h-3.5 w-3.5 text-red-500" />
                  Total Bill
                </div>
                <div className="mt-1.5 text-base font-bold text-red-400 truncate">
                  {formatNPR(totalBilled)}
                </div>
              </div>
            </div>

            {/* Recent & Quick Settings */}
            <div className="rounded-xl border border-zinc-800 bg-[#0b0b0f] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  <Sliders className="h-4 w-4 text-red-500" />
                  Quick Settings
                </span>
                <Link
                  href="/settings"
                  className="text-xs text-zinc-400 hover:text-white"
                >
                  All Settings →
                </Link>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 text-xs">
                <button
                  type="button"
                  onClick={() =>
                    updateSettings({ soundEnabled: !settings.soundEnabled })
                  }
                  className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-zinc-200 hover:border-zinc-700"
                >
                  <span className="flex items-center gap-2">
                    {settings.soundEnabled ? (
                      <Volume2 className="h-4 w-4 text-red-500" />
                    ) : (
                      <VolumeX className="h-4 w-4 text-zinc-500" />
                    )}
                    Audio
                  </span>
                  <span className="font-semibold">
                    {settings.soundEnabled ? 'ON' : 'MUTED'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    updateSettings({
                      cameraDefault:
                        settings.cameraDefault === 'third-person'
                          ? 'first-person'
                          : 'third-person',
                    })
                  }
                  className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-zinc-200 hover:border-zinc-700"
                >
                  <span>Default Camera</span>
                  <span className="font-semibold uppercase text-red-400">
                    {settings.cameraDefault === 'third-person' ? '3P' : '1P'}
                  </span>
                </button>
              </div>

              {recentSession && (
                <div className="border-t border-zinc-800/80 pt-3 flex items-center justify-between text-xs text-zinc-400">
                  <span>
                    Last played:{' '}
                    <strong className="text-zinc-200">
                      {ENVIRONMENTS[recentSession.environmentId]?.name ??
                        recentSession.environmentId}
                    </strong>
                  </span>
                  <span className="font-mono text-red-400">
                    {formatNPR(recentSession.totalCostNpr)}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
