'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CharacterConfig } from '@/types/game';

export type CharacterAnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'punch'
  | 'heavy'
  | 'hit'
  | 'jump';

interface ProceduralCharacterProps {
  config: CharacterConfig;
  animState?: CharacterAnimState;
  hideHead?: boolean;
  position?: [number, number, number];
  rotationY?: number;
}

const BODY_SCALES = {
  slim: { chestR: 0.21, waistR: 0.16, limbR: 0.068, shoulderW: 0.48 },
  athletic: { chestR: 0.25, waistR: 0.19, limbR: 0.078, shoulderW: 0.56 },
  heavy: { chestR: 0.31, waistR: 0.27, limbR: 0.098, shoulderW: 0.66 },
  cyber: { chestR: 0.26, waistR: 0.2, limbR: 0.08, shoulderW: 0.6 },
};

export function ProceduralCharacter({
  config,
  animState = 'idle',
  hideHead = false,
  position = [0, 0, 0],
  rotationY = 0,
}: ProceduralCharacterProps) {
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftShinRef = useRef<THREE.Group>(null);
  const rightShinRef = useRef<THREE.Group>(null);

  const dims = BODY_SCALES[config.bodyType] ?? BODY_SCALES.athletic;
  const hasAccessory = (acc: string) => config.accessories.includes(acc as never);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    if (
      !torsoRef.current ||
      !leftArmRef.current ||
      !rightArmRef.current ||
      !leftForearmRef.current ||
      !rightForearmRef.current ||
      !leftLegRef.current ||
      !rightLegRef.current ||
      !leftShinRef.current ||
      !rightShinRef.current
    ) {
      return;
    }

    const damp = (cur: number, target: number, lambda = 14) =>
      THREE.MathUtils.damp(cur, target, lambda, dt);

    let torsoY = 0.92;
    let torsoRotX = 0;
    let torsoRotY = 0;
    let lArmX = 0;
    let rArmX = 0;
    let lArmZ = 0.12;
    let rArmZ = -0.12;
    let lForeX = -0.18;
    let rForeX = -0.18;
    let lLegX = 0;
    let rLegX = 0;
    let lShinX = 0.05;
    let rShinX = 0.05;
    let headX = 0;
    let headY = 0;

    if (animState === 'idle') {
      torsoY = 0.92 + Math.sin(t * 2.1) * 0.014;
      lArmX = Math.sin(t * 2.1) * 0.04;
      rArmX = -Math.sin(t * 2.1) * 0.04;
      lForeX = -0.22;
      rForeX = -0.22;
      headY = Math.sin(t * 0.9) * 0.08;
    } else if (animState === 'walk' || animState === 'run') {
      const speed = animState === 'run' ? 11.5 : 6.8;
      const amp = animState === 'run' ? 0.78 : 0.45;
      const phase = t * speed;

      torsoY = 0.92 + Math.abs(Math.sin(phase)) * (animState === 'run' ? 0.055 : 0.028);
      torsoRotX = animState === 'run' ? 0.18 : 0.06;
      torsoRotY = Math.sin(phase) * 0.08;

      lLegX = Math.sin(phase) * amp;
      rLegX = -Math.sin(phase) * amp;
      lShinX = Math.max(0.05, -Math.cos(phase) * amp * 0.85);
      rShinX = Math.max(0.05, Math.cos(phase) * amp * 0.85);

      lArmX = -Math.sin(phase) * amp * 0.85;
      rArmX = Math.sin(phase) * amp * 0.85;
      lForeX = animState === 'run' ? -1.05 : -0.45;
      rForeX = animState === 'run' ? -1.05 : -0.45;
    } else if (animState === 'punch') {
      torsoRotX = 0.18;
      torsoRotY = -0.35;
      rArmX = -1.35;
      rForeX = -0.1;
      lArmX = -0.45;
      lForeX = -1.1;
    } else if (animState === 'heavy') {
      torsoRotX = 0.28;
      rArmX = -1.65;
      lArmX = -1.55;
      rForeX = -0.2;
      lForeX = -0.2;
    } else if (animState === 'hit') {
      torsoRotX = -0.3;
      lArmZ = 0.55;
      rArmZ = -0.55;
      headX = -0.25;
    } else if (animState === 'jump') {
      lLegX = 0.42;
      rLegX = -0.22;
      lShinX = 0.55;
      rShinX = 0.25;
      lArmZ = 0.45;
      rArmZ = -0.45;
      lForeX = -0.6;
      rForeX = -0.6;
    }

    torsoRef.current.position.y = damp(torsoRef.current.position.y, torsoY, 16);
    torsoRef.current.rotation.x = damp(torsoRef.current.rotation.x, torsoRotX, 14);
    torsoRef.current.rotation.y = damp(torsoRef.current.rotation.y, torsoRotY, 14);

    leftArmRef.current.rotation.x = damp(leftArmRef.current.rotation.x, lArmX, 18);
    rightArmRef.current.rotation.x = damp(rightArmRef.current.rotation.x, rArmX, 18);
    leftArmRef.current.rotation.z = damp(leftArmRef.current.rotation.z, lArmZ, 14);
    rightArmRef.current.rotation.z = damp(rightArmRef.current.rotation.z, rArmZ, 14);

    leftForearmRef.current.rotation.x = damp(leftForearmRef.current.rotation.x, lForeX, 18);
    rightForearmRef.current.rotation.x = damp(rightForearmRef.current.rotation.x, rForeX, 18);

    leftLegRef.current.rotation.x = damp(leftLegRef.current.rotation.x, lLegX, 16);
    rightLegRef.current.rotation.x = damp(rightLegRef.current.rotation.x, rLegX, 16);
    leftShinRef.current.rotation.x = damp(leftShinRef.current.rotation.x, lShinX, 16);
    rightShinRef.current.rotation.x = damp(rightShinRef.current.rotation.x, rShinX, 16);

    if (headRef.current) {
      headRef.current.rotation.x = damp(headRef.current.rotation.x, headX, 12);
      headRef.current.rotation.y = damp(headRef.current.rotation.y, headY, 10);
    }
  });

  const isCyber = config.bodyType === 'cyber';
  const isArmored = config.upperClothing === 'armor' || isCyber;
  const gloveColor = hasAccessory('gloves') ? '#b91c1c' : config.skinTone;

  return (
    <group
      ref={rootRef}
      position={position}
      rotation={[0, rotationY, 0]}
      scale={[config.height, config.height, config.height]}
    >
      {/* Pelvis / Torso */}
      <group ref={torsoRef} position={[0, 0.92, 0]}>
        {/* Pelvis / Hip */}
        <mesh position={[0, 0.04, 0]} scale={[1.15, 0.85, 0.72]} castShadow receiveShadow>
          <cylinderGeometry args={[dims.waistR, dims.waistR * 0.95, 0.2, 16]} />
          <meshStandardMaterial color={config.lowerColor} roughness={0.75} />
        </mesh>

        {/* Tapered Upper Torso */}
        <mesh position={[0, 0.34, 0]} scale={[1.18, 1, 0.7]} castShadow receiveShadow>
          <cylinderGeometry args={[dims.chestR, dims.waistR, 0.46, 18]} />
          <meshStandardMaterial
            color={config.upperColor}
            roughness={isArmored ? 0.28 : 0.68}
            metalness={isArmored ? 0.65 : 0.08}
          />
        </mesh>

        {/* Shoulder Caps */}
        <mesh position={[-dims.shoulderW / 2, 0.51, 0]} castShadow>
          <sphereGeometry args={[dims.limbR * 1.15, 14, 14]} />
          <meshStandardMaterial
            color={config.upperColor}
            roughness={isArmored ? 0.28 : 0.65}
            metalness={isArmored ? 0.65 : 0.1}
          />
        </mesh>
        <mesh position={[dims.shoulderW / 2, 0.51, 0]} castShadow>
          <sphereGeometry args={[dims.limbR * 1.15, 14, 14]} />
          <meshStandardMaterial
            color={config.upperColor}
            roughness={isArmored ? 0.28 : 0.65}
            metalness={isArmored ? 0.65 : 0.1}
          />
        </mesh>

        {/* Suit Tie / Armor Chest Plate */}
        {config.upperClothing === 'suit' && (
          <mesh position={[0, 0.35, dims.chestR * 0.7]} castShadow>
            <boxGeometry args={[0.055, 0.32, 0.025]} />
            <meshStandardMaterial color="#b91c1c" roughness={0.4} />
          </mesh>
        )}
        {isArmored && (
          <mesh position={[0, 0.38, dims.chestR * 0.62]} scale={[1, 0.9, 0.4]} castShadow>
            <boxGeometry args={[dims.chestR * 1.35, 0.26, 0.12]} />
            <meshStandardMaterial color="#1f2937" metalness={0.8} roughness={0.22} />
          </mesh>
        )}

        {/* Backpack */}
        {hasAccessory('backpack') && (
          <mesh position={[0, 0.35, -dims.chestR * 0.85]} castShadow>
            <boxGeometry args={[dims.chestR * 1.25, 0.38, 0.16]} />
            <meshStandardMaterial color="#18181b" roughness={0.65} metalness={0.2} />
          </mesh>
        )}

        {/* Cape */}
        {hasAccessory('cape') && (
          <mesh position={[0, 0.08, -dims.chestR * 0.75]} rotation={[0.14, 0, 0]} castShadow>
            <boxGeometry args={[dims.shoulderW * 0.95, 0.9, 0.025]} />
            <meshStandardMaterial color="#7f1d1d" roughness={0.85} />
          </mesh>
        )}

        {/* Head */}
        {!hideHead && (
          <group ref={headRef} position={[0, 0.73, 0]}>
            {/* Neck */}
            <mesh position={[0, -0.11, 0]} castShadow>
              <cylinderGeometry args={[0.068, 0.082, 0.14, 14]} />
              <meshStandardMaterial color={config.skinTone} roughness={0.6} />
            </mesh>

            {/* Cranium + Jaw */}
            <mesh
              scale={[
                config.faceShape === 'square' ? 0.95 : 0.88,
                1.08,
                config.faceShape === 'angular' ? 0.95 : 1.0,
              ]}
              castShadow
              receiveShadow
            >
              <sphereGeometry args={[0.155, 22, 22]} />
              <meshStandardMaterial
                color={config.faceShape === 'masked' ? '#18181b' : config.skinTone}
                roughness={config.faceShape === 'masked' ? 0.4 : 0.55}
                metalness={config.faceShape === 'masked' ? 0.3 : 0.02}
              />
            </mesh>

            {/* Eyes */}
            <mesh position={[-0.052, 0.02, 0.135]}>
              <sphereGeometry args={[0.018, 12, 12]} />
              <meshStandardMaterial
                color={config.eyeColor}
                emissive={isCyber || config.faceShape === 'masked' ? config.eyeColor : '#000000'}
                emissiveIntensity={0.9}
              />
            </mesh>
            <mesh position={[0.052, 0.02, 0.135]}>
              <sphereGeometry args={[0.018, 12, 12]} />
              <meshStandardMaterial
                color={config.eyeColor}
                emissive={isCyber || config.faceShape === 'masked' ? config.eyeColor : '#000000'}
                emissiveIntensity={0.9}
              />
            </mesh>

            {/* Visor */}
            {hasAccessory('visor') && (
              <mesh position={[0, 0.025, 0.145]} scale={[1.05, 0.8, 0.6]}>
                <cylinderGeometry args={[0.13, 0.13, 0.065, 18, 1, false, -0.7, 1.4]} />
                <meshStandardMaterial
                  color="#ef4444"
                  emissive="#ef4444"
                  emissiveIntensity={0.75}
                  roughness={0.15}
                  metalness={0.8}
                  transparent
                  opacity={0.88}
                />
              </mesh>
            )}

            {/* Headset */}
            {hasAccessory('headset') && (
              <group>
                <mesh position={[-0.145, 0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.045, 0.045, 0.04, 14]} />
                  <meshStandardMaterial color="#dc2626" metalness={0.65} roughness={0.3} />
                </mesh>
                <mesh position={[0.145, 0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.045, 0.045, 0.04, 14]} />
                  <meshStandardMaterial color="#dc2626" metalness={0.65} roughness={0.3} />
                </mesh>
              </group>
            )}

            {/* Hair Styles */}
            {config.hairStyle === 'short' && (
              <mesh position={[0, 0.06, -0.01]} scale={[0.95, 0.85, 1.02]} castShadow>
                <sphereGeometry args={[0.158, 18, 18, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
                <meshStandardMaterial color={config.hairColor} roughness={0.8} />
              </mesh>
            )}
            {config.hairStyle === 'spiky' && (
              <group position={[0, 0.14, 0]}>
                <mesh position={[0, 0.04, 0]} castShadow>
                  <coneGeometry args={[0.12, 0.16, 8]} />
                  <meshStandardMaterial color={config.hairColor} roughness={0.75} />
                </mesh>
                <mesh position={[-0.07, 0.02, -0.02]} rotation={[0, 0, 0.35]} castShadow>
                  <coneGeometry args={[0.07, 0.13, 7]} />
                  <meshStandardMaterial color={config.hairColor} roughness={0.75} />
                </mesh>
                <mesh position={[0.07, 0.02, -0.02]} rotation={[0, 0, -0.35]} castShadow>
                  <coneGeometry args={[0.07, 0.13, 7]} />
                  <meshStandardMaterial color={config.hairColor} roughness={0.75} />
                </mesh>
              </group>
            )}
            {config.hairStyle === 'mohawk' && (
              <mesh position={[0, 0.17, -0.01]} castShadow>
                <boxGeometry args={[0.05, 0.13, 0.24]} />
                <meshStandardMaterial color={config.hairColor} roughness={0.7} />
              </mesh>
            )}
            {config.hairStyle === 'long' && (
              <group>
                <mesh position={[0, 0.06, -0.01]} castShadow>
                  <sphereGeometry args={[0.16, 18, 18, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
                  <meshStandardMaterial color={config.hairColor} roughness={0.8} />
                </mesh>
                <mesh position={[0, -0.06, -0.11]} castShadow>
                  <cylinderGeometry args={[0.12, 0.14, 0.28, 14]} />
                  <meshStandardMaterial color={config.hairColor} roughness={0.8} />
                </mesh>
              </group>
            )}
          </group>
        )}

        {/* Left Arm (Upper + Forearm + Hand) */}
        <group ref={leftArmRef} position={[-dims.shoulderW / 2, 0.51, 0]}>
          <mesh position={[0, -0.13, 0]} castShadow>
            <capsuleGeometry args={[dims.limbR * 0.85, 0.18, 8, 14]} />
            <meshStandardMaterial
              color={config.upperClothing === 'tank' ? config.skinTone : config.upperColor}
              roughness={isArmored ? 0.3 : 0.65}
              metalness={isArmored ? 0.55 : 0.05}
            />
          </mesh>
          <group ref={leftForearmRef} position={[0, -0.26, 0]}>
            <mesh position={[0, -0.12, 0]} castShadow>
              <capsuleGeometry args={[dims.limbR * 0.72, 0.16, 8, 14]} />
              <meshStandardMaterial
                color={
                  config.upperClothing === 'tank' || config.upperClothing === 'suit'
                    ? config.skinTone
                    : config.upperColor
                }
                roughness={0.6}
              />
            </mesh>
            <mesh position={[0, -0.25, 0]} castShadow>
              <sphereGeometry args={[dims.limbR * 0.82, 12, 12]} />
              <meshStandardMaterial color={gloveColor} roughness={0.45} />
            </mesh>
          </group>
        </group>

        {/* Right Arm (Upper + Forearm + Hand) */}
        <group ref={rightArmRef} position={[dims.shoulderW / 2, 0.51, 0]}>
          <mesh position={[0, -0.13, 0]} castShadow>
            <capsuleGeometry args={[dims.limbR * 0.85, 0.18, 8, 14]} />
            <meshStandardMaterial
              color={config.upperClothing === 'tank' ? config.skinTone : config.upperColor}
              roughness={isArmored ? 0.3 : 0.65}
              metalness={isArmored ? 0.55 : 0.05}
            />
          </mesh>
          <group ref={rightForearmRef} position={[0, -0.26, 0]}>
            <mesh position={[0, -0.12, 0]} castShadow>
              <capsuleGeometry args={[dims.limbR * 0.72, 0.16, 8, 14]} />
              <meshStandardMaterial
                color={
                  config.upperClothing === 'tank' || config.upperClothing === 'suit'
                    ? config.skinTone
                    : config.upperColor
                }
                roughness={0.6}
              />
            </mesh>
            <mesh position={[0, -0.25, 0]} castShadow>
              <sphereGeometry args={[dims.limbR * 0.82, 12, 12]} />
              <meshStandardMaterial color={gloveColor} roughness={0.45} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Left Leg (Thigh + Shin + Boot) */}
      <group ref={leftLegRef} position={[-dims.waistR * 0.58, 0.88, 0]}>
        <mesh position={[0, -0.2, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[dims.limbR * 1.1, 0.28, 8, 14]} />
          <meshStandardMaterial color={config.lowerColor} roughness={0.72} />
        </mesh>
        <group ref={leftShinRef} position={[0, -0.42, 0]}>
          <mesh position={[0, -0.18, 0]} castShadow receiveShadow>
            <capsuleGeometry args={[dims.limbR * 0.9, 0.26, 8, 14]} />
            <meshStandardMaterial
              color={config.lowerClothing === 'shorts' ? config.skinTone : config.lowerColor}
              roughness={0.7}
            />
          </mesh>
          <mesh position={[0, -0.38, 0.04]} castShadow receiveShadow>
            <boxGeometry
              args={[
                dims.limbR * 1.9,
                config.shoes === 'combat-boots' ? 0.14 : 0.1,
                dims.limbR * 3.1,
              ]}
            />
            <meshStandardMaterial color={config.shoesColor} roughness={0.45} metalness={0.15} />
          </mesh>
        </group>
      </group>

      {/* Right Leg (Thigh + Shin + Boot) */}
      <group ref={rightLegRef} position={[dims.waistR * 0.58, 0.88, 0]}>
        <mesh position={[0, -0.2, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[dims.limbR * 1.1, 0.28, 8, 14]} />
          <meshStandardMaterial color={config.lowerColor} roughness={0.72} />
        </mesh>
        <group ref={rightShinRef} position={[0, -0.42, 0]}>
          <mesh position={[0, -0.18, 0]} castShadow receiveShadow>
            <capsuleGeometry args={[dims.limbR * 0.9, 0.26, 8, 14]} />
            <meshStandardMaterial
              color={config.lowerClothing === 'shorts' ? config.skinTone : config.lowerColor}
              roughness={0.7}
            />
          </mesh>
          <mesh position={[0, -0.38, 0.04]} castShadow receiveShadow>
            <boxGeometry
              args={[
                dims.limbR * 1.9,
                config.shoes === 'combat-boots' ? 0.14 : 0.1,
                dims.limbR * 3.1,
              ]}
            />
            <meshStandardMaterial color={config.shoesColor} roughness={0.45} metalness={0.15} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
