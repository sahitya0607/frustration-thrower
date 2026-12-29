'use client';

import React from 'react';
import Link from 'next/link';
import { Trash2, History, Play, Receipt } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { ENVIRONMENTS } from '@/config/environments';
import { formatNPR } from '@/config/damageRules';
import { useGameStore } from '@/stores/useGameStore';

export default function SessionsPage() {
  const { sessionHistory, settings, clearHistory } = useGameStore();

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800/80 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-red-500">
              Local Ledger
            </p>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              Session History
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              {settings.saveSessionHistory
                ? 'Completed session summaries stored locally in IndexedDB.'
                : 'Session history saving is currently disabled in Settings.'}
            </p>
          </div>

          {sessionHistory.length > 0 && (
            <button
              type="button"
              onClick={() => void clearHistory()}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-medium text-red-400 hover:bg-red-950/30 transition"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear History
            </button>
          )}
        </div>

        {sessionHistory.length === 0 ? (
          <div className="rounded-xl border border-zinc-800 bg-[#0b0b0f] p-12 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-zinc-900 border border-zinc-800 text-zinc-500">
              <History className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">
                No Recorded Sessions Yet
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                Complete a 3D game session to generate a fictional medical bill
                summary.
              </p>
            </div>
            <Link
              href="/game"
              className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Start a Session
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-zinc-800 bg-[#0b0b0f]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-800 bg-zinc-900/70 text-zinc-400 uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Session ID</th>
                    <th className="px-4 py-3">Environment</th>
                    <th className="px-4 py-3">Fictional Rival</th>
                    <th className="px-4 py-3">Duration</th>
                    <th className="px-4 py-3">Hits</th>
                    <th className="px-4 py-3">Score</th>
                    <th className="px-4 py-3 text-right">Medical Bill</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  {sessionHistory.map((item) => (
                    <tr key={item.id} className="hover:bg-zinc-900/40">
                      <td className="px-4 py-3 font-mono text-zinc-300">
                        {item.id}
                      </td>
                      <td className="px-4 py-3 text-zinc-200">
                        {ENVIRONMENTS[item.environmentId]?.name ??
                          item.environmentId}
                      </td>
                      <td className="px-4 py-3 text-zinc-300">
                        {item.rivalName}
                      </td>
                      <td className="px-4 py-3 font-mono text-zinc-400">
                        {item.durationSec}s
                      </td>
                      <td className="px-4 py-3 font-mono text-zinc-300">
                        {item.interactionCount}
                      </td>
                      <td className="px-4 py-3 font-mono text-zinc-200">
                        {item.totalScore.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold text-red-400">
                        <span className="inline-flex items-center gap-1">
                          <Receipt className="h-3 w-3" />
                          {formatNPR(item.totalCostNpr)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
