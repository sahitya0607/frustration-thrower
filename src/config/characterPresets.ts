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

export const SKIN_TONES = [
  '#f4d1b8',
  '#e4b48c',
  '#c68b59',
  '#9c623b',
  '#6c4028',
  '#3e2518',
];

export const HAIR_COLORS = [
  '#141418',
  '#3b2314',
  '#8c4a27',
  '#d4a756',
  '#9ca3af',
  '#dc2626',
  '#2563eb',
];

export const EYE_COLORS = [
  '#1f2937',
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#a855f7',
];

export const CLOTHING_COLORS = [
  '#18181b',
  '#27272a',
  '#991b1b',
  '#dc2626',
  '#1e3a8a',
  '#065f46',
  '#78350f',
  '#d4d4d8',
];

export const FICTIONAL_RIVAL_NAMES = [
  'Vexor Vance',
  'Kaelen Cross',
  'Nyx Halcyon',
  'Draven Steel',
  'Sable Mercer',
  'Orion Thorne',
  'Raze Sterling',
  'Zarek Volt',
  'Cipher Wolfe',
  'Talon Reyes',
];

export const DEFAULT_PLAYER_CONFIG: CharacterConfig = {
  id: 'player-default',
  name: 'Striker',
  bodyType: 'athletic',
  height: 1.0,
  skinTone: '#e4b48c',
  faceShape: 'angular',
  hairStyle: 'spiky',
  hairColor: '#141418',
  eyeColor: '#ef4444',
  upperClothing: 'tactical-jacket',
  upperColor: '#18181b',
  lowerClothing: 'cargo-pants',
  lowerColor: '#27272a',
  shoes: 'combat-boots',
  shoesColor: '#141418',
  accessories: ['gloves'],
  modelAssetRef: '/assets/models/soldier.glb',
  generationSource: 'procedural',
  updatedAt: Date.now(),
};

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function createRandomFictionalRival(): CharacterConfig {
  const bodyTypes: BodyType[] = ['slim', 'athletic', 'heavy', 'cyber'];
  const faceShapes: FaceShape[] = ['angular', 'oval', 'square', 'masked'];
  const hairStyles: HairStyle[] = ['short', 'spiky', 'long', 'mohawk', 'bald'];
  const uppers: UpperClothing[] = ['tactical-jacket', 'hoodie', 'suit', 'tank', 'armor'];
  const lowers: LowerClothing[] = ['cargo-pants', 'jeans', 'slacks', 'shorts'];
  const shoes: ShoeStyle[] = ['combat-boots', 'sneakers', 'dress-shoes'];
  const allAccessories: AccessoryType[] = ['visor', 'headset', 'backpack', 'gloves', 'cape'];

  const accessoryCount = Math.floor(Math.random() * 3);
  const accessories = Array.from(
    new Set(Array.from({ length: accessoryCount }, () => pick(allAccessories)))
  );

  return {
    id: `rival-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: pick(FICTIONAL_RIVAL_NAMES),
    bodyType: pick(bodyTypes),
    height: Number((0.92 + Math.random() * 0.22).toFixed(2)),
    skinTone: pick(SKIN_TONES),
    faceShape: pick(faceShapes),
    hairStyle: pick(hairStyles),
    hairColor: pick(HAIR_COLORS),
    eyeColor: pick(EYE_COLORS),
    upperClothing: pick(uppers),
    upperColor: pick(CLOTHING_COLORS),
    lowerClothing: pick(lowers),
    lowerColor: pick(CLOTHING_COLORS),
    shoes: pick(shoes),
    shoesColor: '#141418',
    accessories,
    modelAssetRef: '/assets/models/xbot.glb',
    generationSource: 'procedural',
    updatedAt: Date.now(),
  };
}
