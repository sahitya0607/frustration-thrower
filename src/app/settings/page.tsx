'use client';

import React, { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { DEFAULT_GAME_SETTINGS } from '@/lib/storage/db';
import { useGameStore } from '@/stores/useGameStore';
import type { CameraMode, ControlMode, KeyBindings } from '@/types/game';

const BINDING_LABELS: { key: keyof KeyBindings; label: string }[] = [
  { key: 'forward', label: 'Move Forward' },
  { key: 'backward', label: 'Move Backward' },
  { key: 'left', label: 'Move Left' },
  { key: 'right', label: 'Move Right' },
  { key: 'run', label: 'Run / Sprint' },
  { key: 'jump', label: 'Jump' },
  { key: 'interact', label: 'Interact' },
  { key: 'toggleCamera', label: 'Switch Camera (1P/3P)' },
];

export default function SettingsPage() {
  const { settings, updateSettings } = useGameStore();
  const [listeningKey, setListeningKey] = useState<keyof KeyBindings | null>(
    null
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const handleCaptureKey = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    bindingKey: keyof KeyBindings
  ) => {
    e.preventDefault();
    updateSettings({
      keyBindings: {
        ...settings.keyBindings,
        [bindingKey]: e.code,
      },
    });
    setListeningKey(null);
  };

  const handleReset = () => {
    updateSettings(DEFAULT_GAME_SETTINGS);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <AppShell>
      <div className="space-y-6 max-w-4xl">
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-red-500">
              Configuration
            </p>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              Game Settings
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Controls, camera, audio, and local privacy preferences.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Defaults
          </button>
        </div>

        {/* Controls & Camera */}
        <div className="rounded-xl border border-zinc-800 bg-[#0b0b0f] p-6 space-y-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-300">
            Controls &amp; Camera
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-2">
                Control Method
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'keyboard-mouse', label: 'KB + Mouse' },
                    { id: 'on-screen', label: 'On-Screen' },
                    { id: 'both', label: 'Both' },
                  ] as { id: ControlMode; label: string }[]
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => updateSettings({ controlMode: m.id })}
                    className={`rounded-lg border px-2.5 py-2 text-xs font-medium transition ${
                      settings.controlMode === m.id
                        ? 'border-red-500 bg-red-600/15 text-white'
                        : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-2">
                Default Camera Mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'third-person', label: 'Third-Person' },
                    { id: 'first-person', label: 'First-Person' },
                  ] as { id: CameraMode; label: string }[]
                ).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => updateSettings({ cameraDefault: c.id })}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                      settings.cameraDefault === c.id
                        ? 'border-red-500 bg-red-600/15 text-white'
                        : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="flex justify-between text-xs font-medium text-zinc-400 mb-1.5">
                <span>Mouse Sensitivity</span>
                <span className="font-mono text-zinc-200">
                  {settings.mouseSensitivity.toFixed(2)}x
                </span>
              </label>
              <input
                type="range"
                min={0.3}
                max={2.5}
                step={0.05}
                value={settings.mouseSensitivity}
                onChange={(e) =>
                  updateSettings({ mouseSensitivity: parseFloat(e.target.value) })
                }
                className="w-full accent-red-600"
              />
            </div>

            <div>
              <label className="flex justify-between text-xs font-medium text-zinc-400 mb-1.5">
                <span>Field of View (FOV)</span>
                <span className="font-mono text-zinc-200">{settings.fov}°</span>
              </label>
              <input
                type="range"
                min={55}
                max={95}
                step={1}
                value={settings.fov}
                onChange={(e) =>
                  updateSettings({ fov: parseInt(e.target.value, 10) })
                }
                className="w-full accent-red-600"
              />
            </div>
          </div>
        </div>

        {/* Key Bindings */}
        <div className="rounded-xl border border-zinc-800 bg-[#0b0b0f] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-300">
              Key Bindings
            </h2>
            <span className="text-xs text-zinc-500">
              Click a binding and press a new key
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {BINDING_LABELS.map((b) => {
              const isListening = listeningKey === b.key;
              return (
                <div
                  key={b.key}
                  className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/70 px-3.5 py-2.5 text-xs"
                >
                  <span className="text-zinc-300">{b.label}</span>
                  <button
                    type="button"
                    onClick={() => setListeningKey(b.key)}
                    onKeyDown={(e) => isListening && handleCaptureKey(e, b.key)}
                    onBlur={() => setListeningKey(null)}
                    className={`min-w-[92px] rounded px-2.5 py-1 font-mono font-semibold transition ${
                      isListening
                        ? 'bg-red-600 text-white animate-pulse'
                        : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                    }`}
                  >
                    {isListening ? 'Press Key...' : settings.keyBindings[b.key]}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Audio & Privacy */}
        <div className="rounded-xl border border-zinc-800 bg-[#0b0b0f] p-6 space-y-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-300">
            Audio &amp; Local Storage
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-xs cursor-pointer">
              <span className="text-zinc-200 font-medium">Enable Game Audio</span>
              <input
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={(e) =>
                  updateSettings({ soundEnabled: e.target.checked })
                }
                className="h-4 w-4 accent-red-600"
              />
            </label>

            <label className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-xs cursor-pointer">
              <span className="text-zinc-200 font-medium">
                Save Session History Locally
              </span>
              <input
                type="checkbox"
                checked={settings.saveSessionHistory}
                onChange={(e) =>
                  updateSettings({ saveSessionHistory: e.target.checked })
                }
                className="h-4 w-4 accent-red-600"
              />
            </label>

            <div>
              <label className="flex justify-between text-xs font-medium text-zinc-400 mb-1.5">
                <span>SFX Volume</span>
                <span className="font-mono text-zinc-200">
                  {Math.round(settings.sfxVolume * 100)}%
                </span>
              </label>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.sfxVolume}
                onChange={(e) =>
                  updateSettings({ sfxVolume: parseFloat(e.target.value) })
                }
                className="w-full accent-red-600"
              />
            </div>

            <div>
              <label className="flex justify-between text-xs font-medium text-zinc-400 mb-1.5">
                <span>Ambient Volume</span>
                <span className="font-mono text-zinc-200">
                  {Math.round(settings.ambientVolume * 100)}%
                </span>
              </label>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.ambientVolume}
                onChange={(e) =>
                  updateSettings({ ambientVolume: parseFloat(e.target.value) })
                }
                className="w-full accent-red-600"
              />
            </div>
          </div>

          {savedNotice && (
            <div className="flex items-center gap-2 text-xs text-emerald-400">
              <Save className="h-3.5 w-3.5" />
              Settings restored to defaults.
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
