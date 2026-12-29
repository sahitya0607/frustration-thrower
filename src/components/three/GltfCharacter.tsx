'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { useAnimations, useGLTF } from '@react-three/drei';
import { useGraph } from '@react-three/fiber';
import * as THREE from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { CharacterConfig } from '@/types/game';
import type { CharacterAnimState } from '@/components/three/ProceduralCharacter';
import { assetPath } from '@/lib/assetPath';

interface GltfCharacterProps {
  url: string;
  config: CharacterConfig;
  animState?: CharacterAnimState;
  hideHead?: boolean;
  position?: [number, number, number];
  rotationY?: number;
}

export function GltfCharacter({
  url,
  config,
  animState = 'idle',
  hideHead = false,
  position = [0, 0, 0],
  rotationY = 0,
}: GltfCharacterProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(url);

  // Clone skeleton cleanly so player & rival can share the same GLB independently
  const clonedScene = useMemo(() => {
    const cloned = clone(scene);
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    return cloned;
  }, [scene]);

  useGraph(clonedScene);
  const { actions, names } = useAnimations(animations, groupRef);

  // Hide head bone in first-person mode
  useEffect(() => {
    clonedScene.traverse((obj) => {
      if (obj.name.toLowerCase().includes('head')) {
        obj.scale.setScalar(hideHead ? 0.001 : 1);
      }
    });
  }, [clonedScene, hideHead]);

  // Crossfade skeletal animations based on animState
  useEffect(() => {
    if (!names.length) return;

    const findClip = (candidates: string[]) => {
      for (const c of candidates) {
        const exact = names.find((n) => n.toLowerCase() === c);
        if (exact) return exact;
      }
      for (const c of candidates) {
        const partial = names.find((n) => n.toLowerCase().includes(c));
        if (partial) return partial;
      }
      return names[0];
    };

    let targetName = findClip(['idle']);
    if (animState === 'walk') targetName = findClip(['walk', 'idle']);
    else if (animState === 'run') targetName = findClip(['run', 'walk']);
    else if (animState === 'punch' || animState === 'heavy')
      targetName = findClip(['punch', 'agree', 'run', 'idle']);
    else if (animState === 'hit') targetName = findClip(['hit', 'sad', 'idle']);
    else if (animState === 'jump') targetName = findClip(['jump', 'run', 'idle']);

    const nextAction = actions[targetName];
    if (!nextAction) return;

    Object.values(actions).forEach((act) => {
      if (act && act !== nextAction && act.isRunning()) {
        act.fadeOut(0.18);
      }
    });

    nextAction.reset().fadeIn(0.18).play();
  }, [actions, animState, names]);

  // Soldier.glb faces -Z by default, Xbot faces +Z; normalize rotation
  const modelYawOffset = url.includes('soldier') ? Math.PI : 0;

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={[0, rotationY + modelYawOffset, 0]}
      scale={[config.height, config.height, config.height]}
    >
      <primitive object={clonedScene} />
    </group>
  );
}

useGLTF.preload(assetPath('/assets/models/soldier.glb'));
useGLTF.preload(assetPath('/assets/models/xbot.glb'));
