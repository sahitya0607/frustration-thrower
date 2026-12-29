'use client';

import React from 'react';
import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Camera,
  Zap,
  Flame,
  Hand,
  RotateCcw,
} from 'lucide-react';
import { useInputStore } from '@/stores/useInputStore';

interface OnScreenControlsProps {
  onToggleCamera: () => void;
}

export function OnScreenControls({ onToggleCamera }: OnScreenControlsProps) {
  const {
    run,
    setAxis,
    setRun,
    triggerJump,
    triggerInteract,
    triggerPrimaryAction,
    triggerSecondaryAction,
    addLookDelta,
  } = useInputStore();

  const holdAxis = (x: number, z: number) => ({
    onPointerDown: () => setAxis(x, z),
    onPointerUp: () => setAxis(0, 0),
    onPointerLeave: () => setAxis(0, 0),
    onPointerCancel: () => setAxis(0, 0),
  });

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex items-end justify-between px-4 sm:px-6">
      {/* Left: Movement D-Pad + Sprint */}
      <div className="pointer-events-auto flex items-end gap-2.5">
        <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-zinc-800/90 bg-zinc-950/80 p-2 backdrop-blur-md">
          <div />
          <button
            type="button"
            {...holdAxis(0, 1)}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-200 active:bg-red-600 active:text-white"
            aria-label="Move Forward"
          >
            <ArrowUp className="h-5 w-5" />
          </button>
          <div />
          <button
            type="button"
            {...holdAxis(-1, 0)}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-200 active:bg-red-600 active:text-white"
            aria-label="Move Left"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            {...holdAxis(0, -1)}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-200 active:bg-red-600 active:text-white"
            aria-label="Move Backward"
          >
            <ArrowDown className="h-5 w-5" />
          </button>
          <button
            type="button"
            {...holdAxis(1, 0)}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-200 active:bg-red-600 active:text-white"
            aria-label="Move Right"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setRun(!run)}
          className={`rounded-xl border px-3 py-2.5 text-xs font-semibold backdrop-blur-md transition ${
            run
              ? 'border-red-500 bg-red-600/80 text-white'
              : 'border-zinc-800 bg-zinc-950/80 text-zinc-300'
          }`}
        >
          {run ? 'Sprint: ON' : 'Sprint'}
        </button>
      </div>

      {/* Right: Camera Turn + Action Buttons */}
      <div className="pointer-events-auto flex flex-col items-end gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => addLookDelta(-45, 0)}
            className="flex items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-950/80 px-2.5 py-2 text-xs font-medium text-zinc-300 backdrop-blur-md active:bg-zinc-800"
            aria-label="Turn Camera Left"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Look L
          </button>
          <button
            type="button"
            onClick={() => addLookDelta(45, 0)}
            className="flex items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-950/80 px-2.5 py-2 text-xs font-medium text-zinc-300 backdrop-blur-md active:bg-zinc-800"
            aria-label="Turn Camera Right"
          >
            Look R
            <RotateCcw className="h-3.5 w-3.5 scale-x-[-1]" />
          </button>
          <button
            type="button"
            onClick={onToggleCamera}
            className="flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950/80 px-3 py-2 text-xs font-semibold text-zinc-200 backdrop-blur-md active:bg-zinc-800"
          >
            <Camera className="h-3.5 w-3.5 text-red-400" />
            Cam
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 max-w-[300px]">
          <button
            type="button"
            onClick={triggerJump}
            className="rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2.5 text-xs font-semibold text-zinc-200 backdrop-blur-md active:bg-zinc-800"
          >
            Jump
          </button>
          <button
            type="button"
            onClick={triggerInteract}
            className="flex items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-950/80 px-3 py-2.5 text-xs font-semibold text-zinc-200 backdrop-blur-md active:bg-zinc-800"
          >
            <Hand className="h-3.5 w-3.5 text-amber-400" />
            Push
          </button>
          <button
            type="button"
            onClick={triggerSecondaryAction}
            className="flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900/90 px-3.5 py-2.5 text-xs font-semibold text-white backdrop-blur-md active:bg-zinc-700"
          >
            <Flame className="h-4 w-4 text-red-400" />
            Throw
          </button>
          <button
            type="button"
            onClick={triggerPrimaryAction}
            className="flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-red-950/50 active:bg-red-500"
          >
            <Zap className="h-4 w-4" />
            Strike
          </button>
        </div>
      </div>
    </div>
  );
}
