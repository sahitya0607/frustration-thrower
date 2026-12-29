import type { DamageCategory, DamageRule } from '@/types/game';

export const DEFAULT_DAMAGE_RULES: Record<DamageCategory, DamageRule> = {
  'basic-impact': {
    category: 'basic-impact',
    label: 'Basic Arcade Impact',
    baseCostNpr: 500,
    baseScore: 100,
    description: 'Standard arcade push-strike knockback.',
  },
  'heavy-impact': {
    category: 'heavy-impact',
    label: 'Heavy Arcade Impact',
    baseCostNpr: 1000,
    baseScore: 250,
    description: 'Charged kinetic slam with amplified knockback.',
  },
  'object-throw': {
    category: 'object-throw',
    label: 'Projectile Prop Toss',
    baseCostNpr: 750,
    baseScore: 175,
    description: 'Physics-driven prop launch collision.',
  },
  'environmental-collision': {
    category: 'environmental-collision',
    label: 'Simulated Environmental Collision',
    baseCostNpr: 2000,
    baseScore: 450,
    description: 'High-energy impact against arena structures or breakable props.',
  },
  'combo-knockback': {
    category: 'combo-knockback',
    label: 'Combo Kinetic Launch',
    baseCostNpr: 1500,
    baseScore: 350,
    description: 'Chained arcade impulse with multi-surface bounce.',
  },
};

export function formatNPR(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString('en-NP')}`;
}

export function calculateDamageEntry(
  category: DamageCategory,
  targetName: string,
  multiplier = 1
) {
  const rule = DEFAULT_DAMAGE_RULES[category];
  return {
    id: `dmg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
    category,
    label: rule.label,
    score: Math.round(rule.baseScore * multiplier),
    costNpr: Math.round(rule.baseCostNpr * multiplier),
    targetName,
  };
}
