'use client';

import React from 'react';
import { Receipt, RotateCcw, LayoutDashboard, History } from 'lucide-react';
import type { ActiveGameSession } from '@/types/game';
import { ENVIRONMENTS } from '@/config/environments';
import { formatNPR } from '@/config/damageRules';

interface MedicalBillModalProps {
  session: ActiveGameSession;
  onPlayAgain: () => void;
  onGoDashboard: () => void;
  onGoHistory: () => void;
}

export function MedicalBillModal({
  session,
  onPlayAgain,
  onGoDashboard,
  onGoHistory,
}: MedicalBillModalProps) {
  const endTime = session.endTime ?? session.startTime;
  const durationSec = Math.max(
    1,
    Math.round((endTime - session.startTime) / 1000)
  );
  const env = ENVIRONMENTS[session.environmentId];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl border border-zinc-800 bg-[#0b0b0f] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="border-b border-zinc-800 bg-zinc-950 px-6 py-5 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-900/50 bg-red-950/40 text-red-500">
              <Receipt className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-red-500">
                Fictional Arcade Medical Statement
              </p>
              <h2 className="text-xl font-bold text-white">
                Session Medical Bill
              </h2>
            </div>
          </div>
          <div className="text-right text-xs font-mono text-zinc-400">
            <div>ID: {session.id}</div>
            <div>{new Date(endTime).toLocaleTimeString()}</div>
          </div>
        </div>

        {/* Metadata */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-b border-zinc-800/80 bg-zinc-900/30 px-6 py-4 text-xs">
          <div>
            <span className="text-zinc-500 block">Fictional Rival</span>
            <span className="font-semibold text-white">
              {session.rivalConfig.name}
            </span>
          </div>
          <div>
            <span className="text-zinc-500 block">Environment</span>
            <span className="font-semibold text-zinc-200">{env?.name}</span>
          </div>
          <div>
            <span className="text-zinc-500 block">Duration</span>
            <span className="font-mono font-semibold text-zinc-200">
              {durationSec}s
            </span>
          </div>
          <div>
            <span className="text-zinc-500 block">Damage Score</span>
            <span className="font-mono font-semibold text-red-400">
              {session.totalScore.toLocaleString()} pts
            </span>
          </div>
        </div>

        {/* Line Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {session.interactions.length === 0 ? (
            <div className="py-10 text-center text-xs text-zinc-500">
              No kinetic interactions recorded during this session.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-800 text-zinc-500 uppercase">
                <tr>
                  <th className="pb-2">Action / Category</th>
                  <th className="pb-2">Target</th>
                  <th className="pb-2 text-right">Amount (NPR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {session.interactions.map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-2.5 text-zinc-200 font-medium">
                      {entry.label}
                    </td>
                    <td className="py-2.5 text-zinc-400">{entry.targetName}</td>
                    <td className="py-2.5 text-right font-mono text-zinc-200">
                      {formatNPR(entry.costNpr)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Total & Footer */}
        <div className="border-t border-zinc-800 bg-zinc-950 px-6 py-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Total Fictional Medical Expense
              </div>
              <div className="text-[11px] text-zinc-500">
                Non-real gameplay simulation · {session.interactions.length} entries
              </div>
            </div>
            <div className="text-2xl font-extrabold font-mono text-red-500">
              {formatNPR(session.totalCostNpr)}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onGoDashboard}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Dashboard
            </button>
            <button
              type="button"
              onClick={onGoHistory}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
            >
              <History className="h-3.5 w-3.5" />
              Sessions
            </button>
            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-5 py-2 text-xs font-semibold text-white hover:bg-red-500"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              New Session
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
