'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Flame,
  Play,
  Compass,
  Box,
  Cpu,
  ShieldCheck,
  Receipt,
  Gamepad2,
  Camera,
  ChevronRight,
} from 'lucide-react';
import { DEFAULT_PLAYER_CONFIG } from '@/config/characterPresets';
import { CharacterPreviewCanvas } from '@/components/three/CharacterPreviewCanvas';
import type { CharacterAnimState } from '@/components/three/ProceduralCharacter';
import { useGameStore } from '@/stores/useGameStore';

const FEATURES = [
  {
    icon: Box,
    title: 'Real-Time 3D Engine',
    description:
      'Powered by Three.js, React Three Fiber, and Rapier Physics for deterministic knockbacks, throwable props, and breakable objects.',
  },
  {
    icon: Cpu,
    title: 'Player & Fictional Rival Studios',
    description:
      'Customize body type, attire, and accessories in real time. Rivals remain strictly fictional and session-temporary.',
  },
  {
    icon: Compass,
    title: 'Open World & 6 Arenas',
    description:
      'Explore Metro Sector 07 or drop into Closed Room, Neon Alleyway, Corporate Office, Underground Parking, Rooftop, or Foundry Depot.',
  },
  {
    icon: Camera,
    title: 'Dual Camera & Unified Controls',
    description:
      'Switch seamlessly between Third-Person follow cam and First-Person mouse-look with keyboard, mouse, or on-screen controls.',
  },
  {
    icon: Receipt,
    title: 'Live Fictional Medical Bill',
    description:
      'Every arcade impact and environmental collision updates a real-time NPR medical expense ledger.',
  },
  {
    icon: ShieldCheck,
    title: 'Private Local-First Architecture',
    description:
      'Player profiles persist locally in IndexedDB while rival configurations and active sessions stay ephemeral.',
  },
];

export default function LandingPage() {
  const playerCharacter = useGameStore((s) => s.playerCharacter);
  const sessionCount = useGameStore((s) => s.sessionHistory.length);
  const [previewAnim, setPreviewAnim] = useState<CharacterAnimState>('idle');

  const displayCharacter = playerCharacter ?? DEFAULT_PLAYER_CONFIG;

  return (
    <div className="min-h-screen bg-[#070709] text-zinc-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-zinc-800/80 bg-[#0b0b0f]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-600/20 border border-red-500/40 text-red-500">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <span className="text-sm font-bold tracking-wider uppercase text-white">
                Frustration Thrower
              </span>
              <span className="ml-2 hidden sm:inline-block rounded border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
                v1.0 Web 3D
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition"
            >
              Dashboard
            </Link>
            <Link
              href={playerCharacter ? '/dashboard' : '/create-profile'}
              className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500 transition shadow-lg shadow-red-950/40"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Enter Game
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-zinc-800/80">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(220,38,38,0.12),transparent_55%)] pointer-events-none" />
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-20 lg:px-8">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-red-900/60 bg-red-950/30 px-3 py-1 text-xs font-medium text-red-400">
              <Gamepad2 className="h-3.5 w-3.5" />
              Interactive Browser 3D Action Prototype
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08]">
              Smash, Launch &amp;{' '}
              <span className="text-red-500">Decompress</span> in Real-Time 3D.
            </h1>

            <p className="max-w-xl text-base text-zinc-400 leading-relaxed">
              Frustration Thrower is a private, fictional 3D stress-relief arena game.
              Build your custom avatar, generate a fictional rival, drop into 7
              physics-driven environments, and track every kinetic impact on a live
              NPR medical bill.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={playerCharacter ? '/dashboard' : '/create-profile'}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-6 py-3 text-sm font-semibold text-white hover:bg-red-500 transition shadow-lg shadow-red-950/50"
              >
                <Play className="h-4 w-4 fill-current" />
                Enter Game
              </Link>
              <a
                href="#features"
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-5 py-3 text-sm font-medium text-zinc-200 hover:bg-zinc-800 transition"
              >
                Explore Features
                <ChevronRight className="h-4 w-4 text-zinc-400" />
              </a>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-zinc-800/80 pt-6 text-xs">
              <div>
                <div className="text-lg font-bold text-white">7</div>
                <div className="text-zinc-500">3D Environments</div>
              </div>
              <div>
                <div className="text-lg font-bold text-white">{sessionCount}</div>
                <div className="text-zinc-500">Saved Sessions</div>
              </div>
              <div>
                <div className="text-lg font-bold text-white">1P / 3P</div>
                <div className="text-zinc-500">Dual Camera Modes</div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400/40" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              {playerCharacter
                ? `Local profile ready · ${playerCharacter.name}`
                : 'Ready to play · Your profile stays on this device'}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-3">
            <CharacterPreviewCanvas
              config={displayCharacter}
              animState={previewAnim}
              className="h-[440px] w-full shadow-2xl shadow-black"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-[#0b0b0f] px-4 py-2.5 text-xs">
              <span className="text-zinc-400">
                Live 3D Viewport — Drag to orbit, scroll to zoom
              </span>
              <div className="flex items-center gap-1.5">
                {(['idle', 'run', 'punch', 'heavy'] as CharacterAnimState[]).map(
                  (anim) => (
                    <button
                      key={anim}
                      type="button"
                      onClick={() => setPreviewAnim(anim)}
                      className={`rounded px-2.5 py-1 font-medium capitalize transition ${
                        previewAnim === anim
                          ? 'bg-red-600 text-white'
                          : 'bg-zinc-900 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {anim}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Built Like a Desktop Action Launcher
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            Build a player profile, shape a fictional rival, and explore the
            arenas. Your profile and session history stay in this browser.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-xl border border-zinc-800/90 bg-[#0b0b0f] p-6 hover:border-red-900/60 transition"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-red-900/40 bg-red-950/30 text-red-500">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-white">{feat.title}</h3>
                <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                  {feat.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-zinc-800/80 bg-[#0b0b0f] py-6">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-3 px-4 text-xs text-zinc-500 sm:px-6 lg:px-8">
          <span>
            Frustration Thrower v1.0 — Private Fictional 3D Stress-Relief Prototype
          </span>
          <span>Non-graphic arcade physics · Local-first storage</span>
        </div>
      </footer>
    </div>
  );
}
