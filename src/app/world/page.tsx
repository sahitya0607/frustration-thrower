'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Globe2, CheckCircle2, Play, MapPin } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { ENVIRONMENT_LIST } from '@/config/environments';
import { useGameStore } from '@/stores/useGameStore';

export default function WorldSelectionPage() {
  const router = useRouter();
  const { selectedEnvironment, setSelectedEnvironment } = useGameStore();

  const handleSelectAndLaunch = (envId: (typeof ENVIRONMENT_LIST)[number]['id']) => {
    setSelectedEnvironment(envId);
    router.push('/game');
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800/80 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-red-500">
              Game World &amp; Arenas
            </p>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              Select Environment
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Choose the explorable open-world district or one of 6 dedicated
              physics arenas.
            </p>
          </div>
          <button
            type="button"
            onClick={() => router.push('/game')}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-500 transition"
          >
            <Play className="h-4 w-4 fill-current" />
            Launch Selected
          </button>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {ENVIRONMENT_LIST.map((env) => {
            const isSelected = selectedEnvironment === env.id;
            return (
              <div
                key={env.id}
                onClick={() => setSelectedEnvironment(env.id)}
                className={`group cursor-pointer rounded-xl border p-5 transition flex flex-col justify-between ${
                  isSelected
                    ? 'border-red-500 bg-red-950/15 shadow-lg shadow-red-950/20'
                    : 'border-zinc-800 bg-[#0b0b0f] hover:border-zinc-700'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${
                        env.category === 'open-world'
                          ? 'bg-red-600/20 text-red-300 border border-red-500/40'
                          : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
                      }`}
                    >
                      {env.category === 'open-world' ? (
                        <Globe2 className="h-3 w-3" />
                      ) : (
                        <MapPin className="h-3 w-3" />
                      )}
                      {env.category}
                    </span>

                    {isSelected && (
                      <span className="flex items-center gap-1 text-xs font-semibold text-red-400">
                        <CheckCircle2 className="h-4 w-4" />
                        Selected
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-white">{env.name}</h2>
                    <p className="text-xs font-medium text-zinc-500">
                      {env.subtitle}
                    </p>
                  </div>

                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {env.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {env.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-zinc-800 bg-zinc-900/80 px-2 py-0.5 text-[11px] text-zinc-400"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-zinc-800/70 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-zinc-500">
                    Radius: {env.arenaRadius}m
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectAndLaunch(env.id);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600 hover:border-red-500 transition"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    Drop In
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
