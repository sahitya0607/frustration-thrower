import { create } from 'zustand';
import type {
  ActiveGameSession,
  CameraMode,
  CharacterConfig,
  DamageCategory,
  EnvironmentId,
  GameSettings,
  SessionHistoryRecord,
} from '@/types/game';
import { calculateDamageEntry } from '@/config/damageRules';
import {
  DEFAULT_GAME_SETTINGS,
  clearSessionHistory,
  loadActivePlayerCharacter,
  loadSessionHistory,
  loadSettingsFromLocalStorage,
  loadTempRivalFromSessionStorage,
  loadTempSessionMeta,
  savePlayerCharacter,
  saveSessionHistoryRecord,
  saveSettingsToLocalStorage,
  saveTempRivalToSessionStorage,
  saveTempSessionMeta,
} from '@/lib/storage/db';
import { soundManager } from '@/lib/audio/soundManager';

interface GameState {
  initialized: boolean;
  playerCharacter: CharacterConfig | null;
  tempRival: CharacterConfig | null;
  selectedEnvironment: EnvironmentId;
  settings: GameSettings;
  cameraMode: CameraMode;
  activeSession: ActiveGameSession | null;
  completedSessionSummary: ActiveGameSession | null;
  sessionHistory: SessionHistoryRecord[];

  hydrate: () => Promise<void>;
  setPlayerCharacter: (config: CharacterConfig) => Promise<void>;
  setTempRival: (rival: CharacterConfig | null) => void;
  setSelectedEnvironment: (envId: EnvironmentId) => void;
  updateSettings: (partial: Partial<GameSettings>) => void;
  setCameraMode: (mode: CameraMode) => void;
  toggleCameraMode: () => void;

  startSession: (envId?: EnvironmentId) => ActiveGameSession | null;
  pauseSession: () => void;
  resumeSession: () => void;
  recordInteraction: (
    category: DamageCategory,
    targetName?: string,
    multiplier?: number
  ) => void;
  completeSession: () => Promise<ActiveGameSession | null>;
  clearCompletedSummary: () => void;
  clearHistory: () => Promise<void>;
}

export const useGameStore = create<GameState>((set, get) => ({
  initialized: false,
  playerCharacter: null,
  tempRival: null,
  selectedEnvironment: 'open-world',
  settings: DEFAULT_GAME_SETTINGS,
  cameraMode: 'third-person',
  activeSession: null,
  completedSessionSummary: null,
  sessionHistory: [],

  hydrate: async () => {
    if (get().initialized) return;
    const settings = loadSettingsFromLocalStorage();
    soundManager.configure({
      enabled: settings.soundEnabled,
      sfxVolume: settings.sfxVolume,
      ambientVolume: settings.ambientVolume,
    });

    const [player, history] = await Promise.all([
      loadActivePlayerCharacter(),
      loadSessionHistory(),
    ]);
    const tempRival = loadTempRivalFromSessionStorage();
    const tempSession = loadTempSessionMeta();

    set({
      initialized: true,
      playerCharacter: player,
      tempRival,
      settings,
      cameraMode: settings.cameraDefault,
      sessionHistory: history,
      activeSession:
        tempSession && tempSession.status !== 'completed' ? tempSession : null,
      selectedEnvironment: tempSession?.environmentId ?? 'open-world',
    });
  },

  setPlayerCharacter: async (config) => {
    await savePlayerCharacter(config);
    set({ playerCharacter: config });
  },

  setTempRival: (rival) => {
    saveTempRivalToSessionStorage(rival);
    set({ tempRival: rival });
  },

  setSelectedEnvironment: (envId) => {
    set({ selectedEnvironment: envId });
  },

  updateSettings: (partial) => {
    const next: GameSettings = {
      ...get().settings,
      ...partial,
      keyBindings: {
        ...get().settings.keyBindings,
        ...(partial.keyBindings ?? {}),
      },
    };
    saveSettingsToLocalStorage(next);
    soundManager.configure({
      enabled: next.soundEnabled,
      sfxVolume: next.sfxVolume,
      ambientVolume: next.ambientVolume,
    });
    set({ settings: next });
  },

  setCameraMode: (mode) => set({ cameraMode: mode }),

  toggleCameraMode: () =>
    set((s) => ({
      cameraMode: s.cameraMode === 'third-person' ? 'first-person' : 'third-person',
    })),

  startSession: (envId) => {
    const { playerCharacter, tempRival, selectedEnvironment, settings } = get();
    if (!playerCharacter || !tempRival) return null;

    const env = envId ?? selectedEnvironment;
    const session: ActiveGameSession = {
      id: `FT-${Date.now().toString(36).toUpperCase()}-${Math.random()
        .toString(36)
        .slice(2, 5)
        .toUpperCase()}`,
      playerConfigId: playerCharacter.id,
      playerName: playerCharacter.name,
      rivalConfig: tempRival,
      environmentId: env,
      startTime: Date.now(),
      status: 'active',
      interactions: [],
      totalScore: 0,
      totalCostNpr: 0,
    };

    saveTempSessionMeta(session);
    set({
      selectedEnvironment: env,
      activeSession: session,
      completedSessionSummary: null,
      cameraMode: settings.cameraDefault,
    });
    return session;
  },

  pauseSession: () => {
    const active = get().activeSession;
    if (!active || active.status !== 'active') return;
    const updated = { ...active, status: 'paused' as const };
    saveTempSessionMeta(updated);
    set({ activeSession: updated });
  },

  resumeSession: () => {
    const active = get().activeSession;
    if (!active || active.status !== 'paused') return;
    const updated = { ...active, status: 'active' as const };
    saveTempSessionMeta(updated);
    set({ activeSession: updated });
  },

  recordInteraction: (category, targetName, multiplier = 1) => {
    const active = get().activeSession;
    if (!active || active.status !== 'active') return;

    const entry = calculateDamageEntry(
      category,
      targetName ?? active.rivalConfig.name,
      multiplier
    );

    const updated: ActiveGameSession = {
      ...active,
      interactions: [entry, ...active.interactions],
      totalScore: active.totalScore + entry.score,
      totalCostNpr: active.totalCostNpr + entry.costNpr,
    };
    saveTempSessionMeta(updated);
    set({ activeSession: updated });
  },

  completeSession: async () => {
    const { activeSession, settings } = get();
    if (!activeSession) return null;

    const endTime = Date.now();
    const completed: ActiveGameSession = {
      ...activeSession,
      endTime,
      status: 'completed',
    };

    soundManager.stopAmbient();
    soundManager.playSfx('bill-ding');

    if (settings.saveSessionHistory) {
      const record: SessionHistoryRecord = {
        id: completed.id,
        playerName: completed.playerName,
        rivalName: completed.rivalConfig.name,
        environmentId: completed.environmentId,
        startTime: completed.startTime,
        endTime,
        durationSec: Math.max(1, Math.round((endTime - completed.startTime) / 1000)),
        interactionCount: completed.interactions.length,
        totalScore: completed.totalScore,
        totalCostNpr: completed.totalCostNpr,
      };
      await saveSessionHistoryRecord(record);
      const history = await loadSessionHistory();
      set({ sessionHistory: history });
    }

    // Destroy active session and temporary session metadata
    saveTempSessionMeta(null);
    set({
      activeSession: null,
      completedSessionSummary: completed,
    });

    return completed;
  },

  clearCompletedSummary: () => set({ completedSessionSummary: null }),

  clearHistory: async () => {
    await clearSessionHistory();
    set({ sessionHistory: [] });
  },
}));
