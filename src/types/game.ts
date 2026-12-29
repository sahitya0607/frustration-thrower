export type BodyType = 'slim' | 'athletic' | 'heavy' | 'cyber';
export type FaceShape = 'angular' | 'oval' | 'square' | 'masked';
export type HairStyle = 'short' | 'spiky' | 'long' | 'mohawk' | 'bald';
export type UpperClothing = 'tactical-jacket' | 'hoodie' | 'suit' | 'tank' | 'armor';
export type LowerClothing = 'cargo-pants' | 'jeans' | 'slacks' | 'shorts';
export type ShoeStyle = 'combat-boots' | 'sneakers' | 'dress-shoes';
export type AccessoryType = 'visor' | 'headset' | 'backpack' | 'gloves' | 'cape';

export interface CharacterConfig {
  id: string;
  name: string;
  bodyType: BodyType;
  height: number; // 0.85 to 1.25 scale
  skinTone: string;
  faceShape: FaceShape;
  hairStyle: HairStyle;
  hairColor: string;
  eyeColor: string;
  upperClothing: UpperClothing;
  upperColor: string;
  lowerClothing: LowerClothing;
  lowerColor: string;
  shoes: ShoeStyle;
  shoesColor: string;
  accessories: AccessoryType[];
  modelAssetRef: string;
  generationSource: 'procedural' | 'mock-ai';
  updatedAt: number;
}

export type EnvironmentId =
  | 'open-world'
  | 'closed-room'
  | 'urban-street'
  | 'office'
  | 'parking-area'
  | 'rooftop'
  | 'abandoned-warehouse';

export interface EnvironmentMeta {
  id: EnvironmentId;
  name: string;
  category: 'open-world' | 'arena';
  subtitle: string;
  description: string;
  accentColor: string;
  skyColor: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  ambientIntensity: number;
  soundProfile: 'city' | 'indoor' | 'office' | 'concrete' | 'wind' | 'industrial';
  spawnPlayer: [number, number, number];
  spawnRival: [number, number, number];
  arenaRadius: number;
  tags: string[];
}

export type CameraMode = 'third-person' | 'first-person';
export type ControlMode = 'keyboard-mouse' | 'on-screen' | 'both';

export interface KeyBindings {
  forward: string;
  backward: string;
  left: string;
  right: string;
  run: string;
  jump: string;
  interact: string;
  primaryAction: string;
  secondaryAction: string;
  toggleCamera: string;
  pause: string;
}

export interface GameSettings {
  controlMode: ControlMode;
  cameraDefault: CameraMode;
  mouseSensitivity: number;
  fov: number;
  soundEnabled: boolean;
  sfxVolume: number;
  ambientVolume: number;
  showFps: boolean;
  saveSessionHistory: boolean;
  keyBindings: KeyBindings;
}

export type DamageCategory =
  | 'basic-impact'
  | 'heavy-impact'
  | 'environmental-collision'
  | 'object-throw'
  | 'combo-knockback';

export interface DamageRule {
  category: DamageCategory;
  label: string;
  baseCostNpr: number;
  baseScore: number;
  description: string;
}

export interface DamageEntry {
  id: string;
  timestamp: number;
  category: DamageCategory;
  label: string;
  score: number;
  costNpr: number;
  targetName: string;
}

export type SessionStatus =
  | 'idle'
  | 'initializing'
  | 'active'
  | 'paused'
  | 'completed';

export interface ActiveGameSession {
  id: string;
  playerConfigId: string;
  playerName: string;
  rivalConfig: CharacterConfig;
  environmentId: EnvironmentId;
  startTime: number;
  endTime?: number;
  status: SessionStatus;
  interactions: DamageEntry[];
  totalScore: number;
  totalCostNpr: number;
}

export interface SessionHistoryRecord {
  id: string;
  playerName: string;
  rivalName: string;
  environmentId: EnvironmentId;
  startTime: number;
  endTime: number;
  durationSec: number;
  interactionCount: number;
  totalScore: number;
  totalCostNpr: number;
}
