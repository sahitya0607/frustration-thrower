'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Camera,
  CheckSquare,
  Pause,
  Play,
  Receipt,
  AlertTriangle,
  ArrowLeft,
} from 'lucide-react';
import { ENVIRONMENTS } from '@/config/environments';
import { formatNPR } from '@/config/damageRules';
import { useGameStore } from '@/stores/useGameStore';
import { GameScene } from '@/components/game/GameScene';
import { OnScreenControls } from '@/components/game/OnScreenControls';
import { MedicalBillModal } from '@/components/game/MedicalBillModal';
import { soundManager } from '@/lib/audio/soundManager';

export default function ActiveGameSessionPage() {
  const router = useRouter();
  const {
    initialized,
    playerCharacter,
    activeSession,
    completedSessionSummary,
    settings,
    cameraMode,
    toggleCameraMode,
    pauseSession,
    resumeSession,
    recordInteraction,
    completeSession,
    clearCompletedSummary,
  } = useGameStore();

  const [elapsedSec, setElapsedSec] = useState(0);
  const activeSessionId = activeSession?.id;
  const activeEnvironmentId = activeSession?.environmentId;

  // Start ambient sound for the active environment
  useEffect(() => {
    if (!activeSessionId || !activeEnvironmentId) return;
    const env = ENVIRONMENTS[activeEnvironmentId];
    soundManager.startAmbient(env.soundProfile);
    return () => {
      soundManager.stopAmbient();
    };
  }, [activeSessionId, activeEnvironmentId]);

  // Live session timer
  useEffect(() => {
    if (!activeSession || activeSession.status !== 'active') return;
    const timer = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - activeSession.startTime) / 1000));
    }, 500);
    return () => clearInterval(timer);
  }, [activeSession]);

  const handleComplete = async () => {
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    await completeSession();
  };

  // Show completed Medical Bill modal if session just ended
  if (completedSessionSummary) {
    return (
      <div className="min-h-screen bg-[#070709]">
        <MedicalBillModal
          session={completedSessionSummary}
          onPlayAgain={() => {
            clearCompletedSummary();
            router.push('/game');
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
      </div>
    );
  }

  // Protect against missing session data
  if (initialized && (!activeSession || !playerCharacter)) {
    return (
      <div className="min-h-screen bg-[#070709] text-zinc-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-zinc-800 bg-[#0b0b0f] p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-950/40 border border-red-900/50 text-red-500">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-white">
            No Active Game Session
          </h1>
          <p className="text-xs text-zinc-400">
            Session data is missing or expired. Launch a new session from the
            Game Launcher.
          </p>
          <Link
            href="/game"
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-red-500"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Game Launcher
          </Link>
        </div>
      </div>
    );
  }

  if (!activeSession || !playerCharacter) {
    return (
      <div className="min-h-screen bg-[#070709] flex items-center justify-center text-xs text-zinc-400">
        Initializing 3D physics world...
      </div>
    );
  }

  const env = ENVIRONMENTS[activeSession.environmentId];
  const isPaused = activeSession.status === 'paused';
  const showOnScreen =
    settings.controlMode === 'on-screen' || settings.controlMode === 'both';

  const mins = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const secs = String(elapsedSec % 60).padStart(2, '0');

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#070709] select-none">
      {/* 3D Canvas */}
      <GameScene
        env={env}
        playerConfig={playerCharacter}
        rivalConfig={activeSession.rivalConfig}
        cameraMode={cameraMode}
        settings={settings}
        isPaused={isPaused}
        onRecordDamage={recordInteraction}
        onTogglePause={() => (isPaused ? resumeSession() : pauseSession())}
        onToggleCamera={toggleCameraMode}
      />

      {/* Top HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-3 p-4">
        {/* Left: Environment & Player/Rival Status */}
        <div className="pointer-events-auto rounded-xl border border-zinc-800/90 bg-zinc-950/80 px-4 py-2.5 backdrop-blur-md space-y-1">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              {env.name}
            </span>
            <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-mono text-zinc-300">
              {mins}:{secs}
            </span>
          </div>
          <div className="text-[11px] text-zinc-400">
            Player: <strong className="text-zinc-200">{playerCharacter.name}</strong>{' '}
            · Rival:{' '}
            <strong className="text-red-400">
              {activeSession.rivalConfig.name}
            </strong>
          </div>
          <div className="text-[10px] text-zinc-500">
            WASD/Arrows Move · Shift Sprint · Space Jump · F/Click Strike ·
            G/R-Click Throw · E Push · Q/R Look · V Cam · Esc Pause
          </div>
        </div>

        {/* Center/Right: Damage Score, NPR Bill & Actions */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <div className="rounded-xl border border-zinc-800/90 bg-zinc-950/85 px-4 py-2 backdrop-blur-md flex items-center gap-4">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                Damage Score
              </div>
              <div className="text-sm font-bold font-mono text-white">
                {activeSession.totalScore.toLocaleString()}
              </div>
            </div>
            <div className="h-7 w-px bg-zinc-800" />
            <div>
              <div className="text-[10px] uppercase tracking-wider text-zinc-500 flex items-center gap-1">
                <Receipt className="h-3 w-3 text-red-500" />
                Medical Bill
              </div>
              <div className="text-sm font-extrabold font-mono text-red-400">
                {formatNPR(activeSession.totalCostNpr)}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleCameraMode}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950/85 px-3 py-2.5 text-xs font-semibold text-zinc-200 backdrop-blur-md hover:bg-zinc-900"
          >
            <Camera className="h-3.5 w-3.5 text-red-400" />
            {cameraMode === 'third-person' ? '3P' : '1P'}
          </button>

          <button
            type="button"
            onClick={() => (isPaused ? resumeSession() : pauseSession())}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950/85 px-3 py-2.5 text-xs font-semibold text-zinc-200 backdrop-blur-md hover:bg-zinc-900"
          >
            {isPaused ? (
              <Play className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Pause className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => void handleComplete()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-red-500 shadow-lg shadow-red-950/40"
          >
            <CheckSquare className="h-3.5 w-3.5" />
            Complete
          </button>
        </div>
      </div>

      {/* Live Mini Feed (Top Right below HUD) */}
      {activeSession.interactions.length > 0 && (
        <div className="pointer-events-none absolute right-4 top-24 z-10 hidden sm:flex flex-col gap-1.5 w-64">
          {activeSession.interactions.slice(0, 4).map((entry) => (
            <div
              key={entry.id}
              className="flex items-center justify-between rounded-lg border border-zinc-800/80 bg-zinc-950/75 px-3 py-1.5 text-[11px] backdrop-blur-sm"
            >
              <span className="text-zinc-200 truncate">{entry.label}</span>
              <span className="font-mono font-semibold text-red-400 shrink-0 ml-2">
                +{formatNPR(entry.costNpr)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Crosshair in First Person */}
      {cameraMode === 'first-person' && !isPaused && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-10">
          <div className="h-2 w-2 rounded-full bg-red-500/90 ring-4 ring-red-500/20" />
        </div>
      )}

      {/* On-Screen Controls */}
      {showOnScreen && !isPaused && (
        <OnScreenControls onToggleCamera={toggleCameraMode} />
      )}

      {/* Pause Overlay */}
      {isPaused && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-[#0b0b0f] p-6 text-center space-y-4">
            <h2 className="text-xl font-bold text-white">Session Paused</h2>
            <p className="text-xs text-zinc-400">
              Control Mode: <strong className="text-zinc-200">{settings.controlMode}</strong>
            </p>
            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={resumeSession}
                className="w-full rounded-lg bg-red-600 py-2.5 text-xs font-semibold text-white hover:bg-red-500"
              >
                Resume Gameplay
              </button>
              <button
                type="button"
                onClick={toggleCameraMode}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 py-2.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
              >
                Switch Camera ({cameraMode === 'third-person' ? '3P → 1P' : '1P → 3P'})
              </button>
              <button
                type="button"
                onClick={() => void handleComplete()}
                className="w-full rounded-lg border border-red-900/60 bg-red-950/30 py-2.5 text-xs font-semibold text-red-300 hover:bg-red-950/60"
              >
                Complete Session &amp; View Medical Bill
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
