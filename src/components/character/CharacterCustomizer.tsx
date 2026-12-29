'use client';

import React, { useState } from 'react';
import {
  Dices,
  Save,
  Sparkles,
  Upload,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react';
import type {
  AccessoryType,
  BodyType,
  CharacterConfig,
  FaceShape,
  HairStyle,
  LowerClothing,
  ShoeStyle,
  UpperClothing,
} from '@/types/game';
import {
  CLOTHING_COLORS,
  EYE_COLORS,
  HAIR_COLORS,
  SKIN_TONES,
} from '@/config/characterPresets';
import {
  avatarGenerationAdapter,
  type AvatarGenerationJob,
} from '@/lib/avatar/generationAdapter';

interface CharacterCustomizerProps {
  mode: 'player' | 'rival';
  value: CharacterConfig;
  onChange: (next: CharacterConfig) => void;
  onSave: () => void;
  onRandomize?: () => void;
  saveLabel?: string;
  savedNotice?: string | null;
}

const BODY_TYPES: { id: BodyType; label: string }[] = [
  { id: 'slim', label: 'Slim' },
  { id: 'athletic', label: 'Athletic' },
  { id: 'heavy', label: 'Heavy' },
  { id: 'cyber', label: 'Cyber' },
];

const FACE_SHAPES: { id: FaceShape; label: string }[] = [
  { id: 'angular', label: 'Angular' },
  { id: 'oval', label: 'Oval' },
  { id: 'square', label: 'Square' },
  { id: 'masked', label: 'Masked' },
];

const HAIR_STYLES: { id: HairStyle; label: string }[] = [
  { id: 'short', label: 'Short' },
  { id: 'spiky', label: 'Spiky' },
  { id: 'long', label: 'Long' },
  { id: 'mohawk', label: 'Mohawk' },
  { id: 'bald', label: 'Bald' },
];

const UPPER_CLOTHING: { id: UpperClothing; label: string }[] = [
  { id: 'tactical-jacket', label: 'Tactical Jacket' },
  { id: 'hoodie', label: 'Hoodie' },
  { id: 'suit', label: 'Executive Suit' },
  { id: 'tank', label: 'Combat Tank' },
  { id: 'armor', label: 'Kinetic Armor' },
];

const LOWER_CLOTHING: { id: LowerClothing; label: string }[] = [
  { id: 'cargo-pants', label: 'Cargo Pants' },
  { id: 'jeans', label: 'Denim Jeans' },
  { id: 'slacks', label: 'Tailored Slacks' },
  { id: 'shorts', label: 'Athletic Shorts' },
];

const SHOE_STYLES: { id: ShoeStyle; label: string }[] = [
  { id: 'combat-boots', label: 'Combat Boots' },
  { id: 'sneakers', label: 'Sneakers' },
  { id: 'dress-shoes', label: 'Dress Shoes' },
];

const ACCESSORIES: { id: AccessoryType; label: string }[] = [
  { id: 'visor', label: 'Tech Visor' },
  { id: 'headset', label: 'Comms Headset' },
  { id: 'backpack', label: 'Gear Pack' },
  { id: 'gloves', label: 'Strike Gloves' },
  { id: 'cape', label: 'Tactical Cape' },
];

function withCharacterUpdate<K extends keyof CharacterConfig>(
  current: CharacterConfig,
  key: K,
  value: CharacterConfig[K]
): CharacterConfig {
  return { ...current, [key]: value, updatedAt: Date.now() };
}

export function CharacterCustomizer({
  mode,
  value,
  onChange,
  onSave,
  onRandomize,
  saveLabel = 'Save Character',
  savedNotice,
}: CharacterCustomizerProps) {
  const [aiJob, setAiJob] = useState<AvatarGenerationJob | null>(null);
  const [aiBusy, setAiBusy] = useState(false);

  const update = <K extends keyof CharacterConfig>(
    key: K,
    val: CharacterConfig[K]
  ) => {
    onChange(withCharacterUpdate(value, key, val));
  };

  const toggleAccessory = (acc: AccessoryType) => {
    const exists = value.accessories.includes(acc);
    const next = exists
      ? value.accessories.filter((a) => a !== acc)
      : [...value.accessories, acc];
    update('accessories', next);
  };

  const handleMockImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || mode !== 'player') return;
    setAiBusy(true);
    try {
      const job = await avatarGenerationAdapter.submitGenerationJob(
        file,
        value,
        'player'
      );
      setAiJob(job);
      if (job.status === 'failed') {
        setAiBusy(false);
        return;
      }

      await new Promise((r) => setTimeout(r, 450));
      const step1 = await avatarGenerationAdapter.getJobStatus(job.jobId);
      setAiJob(step1);

      await new Promise((r) => setTimeout(r, 450));
      const step2 = await avatarGenerationAdapter.getJobStatus(job.jobId);
      setAiJob(step2);

      const asset = await avatarGenerationAdapter.retrieveAsset(job.jobId);
      if (asset) {
        onChange({
          ...value,
          ...asset,
          updatedAt: Date.now(),
        });
      }
    } finally {
      setAiBusy(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Safety / Storage Notice */}
      {mode === 'rival' ? (
        <div className="flex items-start gap-3 rounded-xl border border-red-900/50 bg-red-950/20 p-3.5 text-xs text-red-200">
          <ShieldAlert className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
          <div>
            <p className="font-semibold text-red-300">
              Fictional Rival Only — Temporary Session Data
            </p>
            <p className="text-red-200/80 mt-0.5">
              Rivals are strictly fictional and stored only in temporary session memory.
              Photo uploads are disabled for rivals.
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-300">
              <Sparkles className="h-4 w-4 text-red-500" />
              Avatar Generation Adapter (Mock Prototype)
            </div>
            <span className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] font-medium text-zinc-400">
              Mock Mode
            </span>
          </div>
          <p className="text-xs text-zinc-400">
            Upload an authorized reference image to test the avatar generation pipeline.
            In this prototype, the mock adapter derives a stylized procedural preset and
            never stores or transmits your image.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-700 transition">
              <Upload className="h-3.5 w-3.5 text-red-400" />
              {aiBusy ? 'Generating...' : 'Select Image (PNG/JPG/WebP)'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                disabled={aiBusy}
                onChange={handleMockImageUpload}
              />
            </label>
            {aiJob && (
              <span
                className={`flex items-center gap-1.5 text-xs ${
                  aiJob.status === 'failed'
                    ? 'text-red-400'
                    : aiJob.status === 'completed'
                    ? 'text-emerald-400'
                    : 'text-zinc-300'
                }`}
              >
                {aiJob.status === 'failed' ? (
                  <AlertTriangle className="h-3.5 w-3.5" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
                {aiJob.error ??
                  `${aiJob.status.toUpperCase()} (${aiJob.progress}%) — Mock Procedural Result`}
              </span>
            )}
          </div>
        </div>
      )}

      {/* 3D Model Preset */}
      <div>
        <label className="block text-xs font-medium text-zinc-400 mb-1.5">
          3D Character Model
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { ref: '/assets/models/soldier.glb', label: 'Soldier (Rigged)' },
            { ref: '/assets/models/xbot.glb', label: 'Xbot (Rigged)' },
            { ref: 'procedural://humanoid-v1', label: 'Custom Procedural' },
          ].map((m) => (
            <button
              key={m.ref}
              type="button"
              onClick={() => update('modelAssetRef', m.ref)}
              className={`rounded-lg border px-2.5 py-2 text-xs font-medium transition ${
                value.modelAssetRef === m.ref
                  ? 'border-red-500 bg-red-600/15 text-white'
                  : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Name & Height */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
            {mode === 'rival' ? 'Fictional Rival Name' : 'Character Name'}
          </label>
          <input
            type="text"
            maxLength={28}
            value={value.name}
            onChange={(e) => update('name', e.target.value)}
            placeholder={mode === 'rival' ? 'e.g. Vexor Vance' : 'e.g. Striker'}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="flex items-center justify-between text-xs font-medium text-zinc-400 mb-1.5">
            <span>Height Scale</span>
            <span className="text-zinc-200 font-mono">{value.height.toFixed(2)}x</span>
          </label>
          <input
            type="range"
            min={0.85}
            max={1.25}
            step={0.01}
            value={value.height}
            onChange={(e) => update('height', parseFloat(e.target.value))}
            className="w-full accent-red-600 mt-2"
          />
        </div>
      </div>

      {/* Body Type & Face Shape */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
            Body Type
          </label>
          <div className="grid grid-cols-2 gap-2">
            {BODY_TYPES.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => update('bodyType', b.id)}
                className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                  value.bodyType === b.id
                    ? 'border-red-500 bg-red-600/15 text-white'
                    : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
            Face Shape
          </label>
          <div className="grid grid-cols-2 gap-2">
            {FACE_SHAPES.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => update('faceShape', f.id)}
                className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                  value.faceShape === f.id
                    ? 'border-red-500 bg-red-600/15 text-white'
                    : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Skin Tone & Eye Color */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
            Skin Tone
          </label>
          <div className="flex flex-wrap gap-2">
            {SKIN_TONES.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => update('skinTone', color)}
                style={{ backgroundColor: color }}
                className={`h-7 w-7 rounded-full border-2 transition ${
                  value.skinTone === color
                    ? 'border-red-500 scale-110'
                    : 'border-zinc-700'
                }`}
                aria-label={`Skin tone ${color}`}
              />
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
            Eye Color
          </label>
          <div className="flex flex-wrap gap-2">
            {EYE_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => update('eyeColor', color)}
                style={{ backgroundColor: color }}
                className={`h-7 w-7 rounded-full border-2 transition ${
                  value.eyeColor === color
                    ? 'border-white scale-110'
                    : 'border-zinc-700'
                }`}
                aria-label={`Eye color ${color}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Hair Style & Color */}
      <div className="space-y-2.5">
        <label className="block text-xs font-medium text-zinc-400">
          Hair Style & Color
        </label>
        <div className="flex flex-wrap gap-2">
          {HAIR_STYLES.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => update('hairStyle', h.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                value.hairStyle === h.id
                  ? 'border-red-500 bg-red-600/15 text-white'
                  : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {h.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          {HAIR_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => update('hairColor', color)}
              style={{ backgroundColor: color }}
              className={`h-6 w-6 rounded-full border-2 transition ${
                value.hairColor === color
                  ? 'border-red-500 scale-110'
                  : 'border-zinc-700'
              }`}
              aria-label={`Hair color ${color}`}
            />
          ))}
        </div>
      </div>

      {/* Upper & Lower Clothing */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-xs font-medium text-zinc-400">
            Upper Clothing
          </label>
          <select
            value={value.upperClothing}
            onChange={(e) =>
              update('upperClothing', e.target.value as UpperClothing)
            }
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white focus:border-red-500 focus:outline-none"
          >
            {UPPER_CLOTHING.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
          <div className="flex flex-wrap gap-1.5">
            {CLOTHING_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => update('upperColor', c)}
                style={{ backgroundColor: c }}
                className={`h-5 w-5 rounded border ${
                  value.upperColor === c ? 'border-red-500 scale-110' : 'border-zinc-700'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-medium text-zinc-400">
            Lower Clothing
          </label>
          <select
            value={value.lowerClothing}
            onChange={(e) =>
              update('lowerClothing', e.target.value as LowerClothing)
            }
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white focus:border-red-500 focus:outline-none"
          >
            {LOWER_CLOTHING.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>
          <div className="flex flex-wrap gap-1.5">
            {CLOTHING_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => update('lowerColor', c)}
                style={{ backgroundColor: c }}
                className={`h-5 w-5 rounded border ${
                  value.lowerColor === c ? 'border-red-500 scale-110' : 'border-zinc-700'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Shoes & Accessories */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
            Footwear
          </label>
          <select
            value={value.shoes}
            onChange={(e) => update('shoes', e.target.value as ShoeStyle)}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white focus:border-red-500 focus:outline-none"
          >
            {SHOE_STYLES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
            Accessories
          </label>
          <div className="flex flex-wrap gap-1.5">
            {ACCESSORIES.map((acc) => {
              const active = value.accessories.includes(acc.id);
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => toggleAccessory(acc.id)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                    active
                      ? 'border-red-500 bg-red-600/20 text-red-200'
                      : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {acc.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-4">
        {onRandomize ? (
          <button
            type="button"
            onClick={onRandomize}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-zinc-200 hover:bg-zinc-800 transition"
          >
            <Dices className="h-4 w-4 text-red-400" />
            Randomize Appearance
          </button>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-3">
          {savedNotice && (
            <span className="text-xs font-medium text-emerald-400">
              {savedNotice}
            </span>
          )}
          <button
            type="button"
            onClick={onSave}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-500 transition shadow-lg shadow-red-950/40"
          >
            <Save className="h-4 w-4" />
            {saveLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
