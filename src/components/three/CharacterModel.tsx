'use client';

import React, { Suspense } from 'react';
import type { CharacterConfig } from '@/types/game';
import {
  ProceduralCharacter,
  type CharacterAnimState,
} from '@/components/three/ProceduralCharacter';
import { GltfCharacter } from '@/components/three/GltfCharacter';
import { assetPath } from '@/lib/assetPath';

interface CharacterModelProps {
  config: CharacterConfig;
  animState?: CharacterAnimState;
  hideHead?: boolean;
  position?: [number, number, number];
  rotationY?: number;
}

export function CharacterModel(props: CharacterModelProps) {
  const ref = props.config.modelAssetRef;
  const isGlb = ref.startsWith('/assets/models/') && ref.endsWith('.glb');

  if (!isGlb) {
    return <ProceduralCharacter {...props} />;
  }

  return (
    <Suspense fallback={<ProceduralCharacter {...props} />}>
      <GltfCharacter url={assetPath(ref)} {...props} />
    </Suspense>
  );
}
