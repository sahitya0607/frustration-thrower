import Dexie, { type Table } from 'dexie';
import type {
  ActiveGameSession,
  CharacterConfig,
  GameSettings,
  SessionHistoryRecord,
} from '@/types/game';

class FrustrationThrowerDB extends Dexie {
  characters!: Table<CharacterConfig, string>;
  sessionHistory!: Table<SessionHistoryRecord, string>;

  constructor() {
    super('FrustrationThrowerDB');
    this.version(1).stores({
      characters: 'id, name, updatedAt',
      sessionHistory: 'id, startTime, environmentId',
    });
  }
}

export const db = typeof window !== 'undefined' ? new FrustrationThrowerDB() : null;

const SETTINGS_STORAGE_KEY = 'ft_game_settings_v1';
const ACTIVE_PLAYER_ID_KEY = 'ft_active_player_id_v1';
const TEMP_RIVAL_SESSION_KEY = 'ft_temp_rival_v1';
const TEMP_SESSION_META_KEY = 'ft_temp_session_v1';

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  controlMode: 'both',
  cameraDefault: 'third-person',
  mouseSensitivity: 1.0,
  fov: 68,
  soundEnabled: true,
  sfxVolume: 0.75,
  ambientVolume: 0.35,
  showFps: false,
  saveSessionHistory: true,
  keyBindings: {
    forward: 'KeyW',
    backward: 'KeyS',
    left: 'KeyA',
    right: 'KeyD',
    run: 'ShiftLeft',
    jump: 'Space',
    interact: 'KeyE',
    primaryAction: 'Mouse0',
    secondaryAction: 'Mouse2',
    toggleCamera: 'KeyV',
    pause: 'Escape',
  },
};

export function loadSettingsFromLocalStorage(): GameSettings {
  if (typeof window === 'undefined') return DEFAULT_GAME_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_GAME_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      ...DEFAULT_GAME_SETTINGS,
      ...parsed,
      keyBindings: {
        ...DEFAULT_GAME_SETTINGS.keyBindings,
        ...(parsed.keyBindings ?? {}),
      },
    };
  } catch {
    return DEFAULT_GAME_SETTINGS;
  }
}

export function saveSettingsToLocalStorage(settings: GameSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function getStoredActivePlayerId(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(ACTIVE_PLAYER_ID_KEY);
}

export function setStoredActivePlayerId(id: string): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(ACTIVE_PLAYER_ID_KEY, id);
}

export async function savePlayerCharacter(config: CharacterConfig): Promise<void> {
  if (!db) return;
  await db.characters.put({ ...config, updatedAt: Date.now() });
  setStoredActivePlayerId(config.id);
}

export async function loadActivePlayerCharacter(): Promise<CharacterConfig | null> {
  if (!db) return null;
  const activeId = getStoredActivePlayerId();
  if (activeId) {
    const found = await db.characters.get(activeId);
    if (found) return found;
  }
  const all = await db.characters.orderBy('updatedAt').reverse().toArray();
  return all[0] ?? null;
}

export async function loadAllPlayerCharacters(): Promise<CharacterConfig[]> {
  if (!db) return [];
  return db.characters.orderBy('updatedAt').reverse().toArray();
}

export function saveTempRivalToSessionStorage(rival: CharacterConfig | null): void {
  if (typeof window === 'undefined') return;
  if (!rival) {
    window.sessionStorage.removeItem(TEMP_RIVAL_SESSION_KEY);
    return;
  }
  // Ensure no uploaded photo or real-person target data is ever persisted
  const sanitized: CharacterConfig = {
    ...rival,
    modelAssetRef: rival.modelAssetRef.startsWith('data:')
      ? 'procedural://humanoid-v1'
      : rival.modelAssetRef,
  };
  window.sessionStorage.setItem(TEMP_RIVAL_SESSION_KEY, JSON.stringify(sanitized));
}

export function loadTempRivalFromSessionStorage(): CharacterConfig | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(TEMP_RIVAL_SESSION_KEY);
    return raw ? (JSON.parse(raw) as CharacterConfig) : null;
  } catch {
    return null;
  }
}

export function saveTempSessionMeta(session: ActiveGameSession | null): void {
  if (typeof window === 'undefined') return;
  if (!session) {
    window.sessionStorage.removeItem(TEMP_SESSION_META_KEY);
    return;
  }
  window.sessionStorage.setItem(TEMP_SESSION_META_KEY, JSON.stringify(session));
}

export function loadTempSessionMeta(): ActiveGameSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(TEMP_SESSION_META_KEY);
    return raw ? (JSON.parse(raw) as ActiveGameSession) : null;
  } catch {
    return null;
  }
}

export async function saveSessionHistoryRecord(
  record: SessionHistoryRecord
): Promise<void> {
  if (!db) return;
  await db.sessionHistory.put(record);
}

export async function loadSessionHistory(): Promise<SessionHistoryRecord[]> {
  if (!db) return [];
  return db.sessionHistory.orderBy('startTime').reverse().toArray();
}

export async function clearSessionHistory(): Promise<void> {
  if (!db) return;
  await db.sessionHistory.clear();
}
