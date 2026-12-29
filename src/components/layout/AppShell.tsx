'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  UserCog,
  Swords,
  Globe2,
  History,
  Settings,
  Play,
  Menu,
  X,
  Flame,
} from 'lucide-react';
import { useGameStore } from '@/stores/useGameStore';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/character-studio', label: 'My Character', icon: UserCog },
  { href: '/rival-studio', label: 'Create Rival', icon: Swords },
  { href: '/world', label: 'Game World', icon: Globe2 },
  { href: '/sessions', label: 'Sessions', icon: History },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const playerCharacter = useGameStore((s) => s.playerCharacter);
  const tempRival = useGameStore((s) => s.tempRival);

  return (
    <div className="min-h-screen bg-[#070709] text-zinc-100 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="flex items-center justify-between border-b border-zinc-800/80 bg-[#0b0b0f] px-4 py-3 lg:hidden">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600/20 border border-red-500/40 text-red-500">
            <Flame className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold tracking-wider uppercase">
            Frustration Thrower
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-lg border border-zinc-800 bg-zinc-900 p-2 text-zinc-300"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileOpen ? 'block' : 'hidden'
        } lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-zinc-800/80 bg-[#0b0b0f] z-40`}
      >
        <div className="hidden lg:flex items-center gap-3 border-b border-zinc-800/80 px-5 py-5">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-600/20 border border-red-500/40 text-red-500">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-wider uppercase text-white">
                Frustration
              </div>
              <div className="text-[10px] font-semibold tracking-[0.2em] uppercase text-red-500">
                Thrower v1.0
              </div>
            </div>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-red-600/15 text-white border border-red-500/30'
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 border border-transparent'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    active ? 'text-red-500' : 'text-zinc-500'
                  }`}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-zinc-800/80 p-4 space-y-3">
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3 text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Player</span>
              <span className="font-medium text-zinc-200 truncate max-w-[110px]">
                {playerCharacter?.name ?? 'Not Created'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Temp Rival</span>
              <span className="font-medium text-red-400 truncate max-w-[110px]">
                {tempRival?.name ?? 'None'}
              </span>
            </div>
          </div>

          <Link
            href="/game"
            onClick={() => setMobileOpen(false)}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-500 transition shadow-lg shadow-red-950/40"
          >
            <Play className="h-4 w-4 fill-current" />
            Launch Game
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:pl-64 min-h-screen">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}
