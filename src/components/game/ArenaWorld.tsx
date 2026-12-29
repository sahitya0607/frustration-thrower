'use client';

import React, { useMemo, useState } from 'react';
import { useTexture } from '@react-three/drei';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import type { EnvironmentMeta } from '@/types/game';
import { soundManager } from '@/lib/audio/soundManager';
import { getProceduralTexture } from '@/lib/three/proceduralTextures';
import { assetPath } from '@/lib/assetPath';

interface BreakablePropProps {
  id: string;
  position: [number, number, number];
  size?: [number, number, number];
  kind: 'crate' | 'drum';
  color: string;
  label: string;
  onPropImpact: (label: string) => void;
}

function BreakableProp({
  position,
  size = [0.9, 0.9, 0.9],
  kind,
  color,
  label,
  onPropImpact,
}: BreakablePropProps) {
  const [cracked, setCracked] = useState(false);
  const crateTex = useMemo(
    () =>
      kind === 'crate'
        ? getProceduralTexture('crate', 1, 1)
        : getProceduralTexture('metal', 1, 1),
    [kind]
  );

  return (
    <RigidBody
      position={position}
      colliders={kind === 'drum' ? 'hull' : 'cuboid'}
      mass={kind === 'drum' ? 1.8 : 1.3}
      restitution={0.28}
      friction={0.75}
      linearDamping={0.4}
      angularDamping={0.5}
      onContactForce={({ totalForceMagnitude }) => {
        if (totalForceMagnitude > 130 && !cracked) {
          setCracked(true);
          soundManager.playSfx('break');
          onPropImpact(label);
        }
      }}
    >
      <mesh castShadow receiveShadow>
        {kind === 'drum' ? (
          <cylinderGeometry args={[size[0] * 0.5, size[0] * 0.5, size[1], 18]} />
        ) : (
          <boxGeometry args={size} />
        )}
        <meshStandardMaterial
          map={crateTex ?? undefined}
          color={cracked ? '#ef4444' : color}
          roughness={kind === 'drum' ? 0.35 : 0.78}
          metalness={kind === 'drum' ? 0.65 : 0.08}
          emissive={cracked ? '#7f1d1d' : '#000000'}
          emissiveIntensity={0.45}
        />
      </mesh>
    </RigidBody>
  );
}

function DistantCitySkyline({ radius }: { radius: number }) {
  const windowTex = useMemo(() => getProceduralTexture('windows', 2, 4), []);
  const towers = useMemo(
    () => [
      [-radius - 18, 18, -radius - 10, 12, 36, 12],
      [-radius - 16, 24, 0, 14, 48, 14],
      [-radius - 18, 15, radius + 8, 12, 30, 12],
      [0, 26, -radius - 20, 16, 52, 14],
      [radius + 18, 20, -radius - 12, 13, 40, 13],
      [radius + 16, 28, 4, 15, 56, 15],
      [radius + 18, 17, radius + 12, 12, 34, 12],
      [-12, 22, radius + 20, 14, 44, 12],
    ],
    [radius]
  );

  return (
    <group>
      {towers.map(([x, y, z, w, h, d], idx) => (
        <mesh key={`sky-${idx}`} position={[x, y - 6, z]}>
          <boxGeometry args={[w, h, d]} />
          <meshStandardMaterial
            map={windowTex ?? undefined}
            emissiveMap={windowTex ?? undefined}
            emissive="#ffffff"
            emissiveIntensity={0.45}
            color="#1e293b"
            roughness={0.5}
          />
        </mesh>
      ))}
    </group>
  );
}

interface ArenaWorldProps {
  env: EnvironmentMeta;
  onPropImpact: (label: string) => void;
}

export function ArenaWorld({ env, onPropImpact }: ArenaWorldProps) {
  const r = env.arenaRadius;
  const wallHeight = 8;

  const [asphaltDiff, asphaltNor, concreteDiff, concreteNor] = useTexture([
    assetPath('/assets/textures/asphalt_diff.jpg'),
    assetPath('/assets/textures/asphalt_nor.jpg'),
    assetPath('/assets/textures/concrete_diff.jpg'),
    assetPath('/assets/textures/concrete_nor.jpg'),
  ]);

  useMemo(() => {
    [asphaltDiff, asphaltNor, concreteDiff, concreteNor].forEach((tex) => {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(14, 14);
      tex.needsUpdate = true;
    });
  }, [asphaltDiff, asphaltNor, concreteDiff, concreteNor]);

  const useAsphalt = env.id === 'open-world' || env.id === 'urban-street';
  const floorTexture = useMemo(() => {
    if (useAsphalt) return asphaltDiff;
    if (env.id === 'office') return getProceduralTexture('tile', 14, 14);
    if (env.id === 'abandoned-warehouse' || env.id === 'closed-room') {
      return getProceduralTexture('metal', 10, 10);
    }
    return concreteDiff;
  }, [asphaltDiff, concreteDiff, env.id, useAsphalt]);

  const floorNormal = useAsphalt ? asphaltNor : concreteNor;
  const wallTexture = concreteDiff;
  const brickTexture = useMemo(() => getProceduralTexture('brick', 3, 2), []);
  const windowTexture = useMemo(() => getProceduralTexture('windows', 2, 3), []);

  const isOutdoor =
    env.id === 'open-world' || env.id === 'rooftop' || env.id === 'urban-street';

  return (
    <group>
      {/* Realistic Three-Point + Hemisphere Lighting */}
      <hemisphereLight args={['#cbd5e1', '#09090b', env.ambientIntensity * 0.85]} />
      <directionalLight
        position={[22, 34, 16]}
        intensity={1.9}
        color="#f8fafc"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={95}
        shadow-camera-left={-32}
        shadow-camera-right={32}
        shadow-camera-top={32}
        shadow-camera-bottom={-32}
        shadow-bias={-0.0005}
      />
      <pointLight
        position={[0, 7.5, 0]}
        intensity={18}
        distance={38}
        decay={2}
        color={env.accentColor}
      />

      {/* Ground Collider & PBR Floor */}
      <RigidBody type="fixed" restitution={0.05} friction={0.95}>
        <CuboidCollider args={[r + 2, 0.5, r + 2]} position={[0, -0.5, 0]} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[r * 2 + 4, r * 2 + 4]} />
          <meshStandardMaterial
            map={floorTexture ?? undefined}
            normalMap={floorNormal}
            normalScale={new THREE.Vector2(0.8, 0.8)}
            color={
              env.id === 'office'
                ? '#27272a'
                : env.id === 'rooftop'
                ? '#475569'
                : env.id === 'closed-room'
                ? '#1e293b'
                : '#ffffff'
            }
            roughness={env.id === 'urban-street' ? 0.32 : 0.72}
            metalness={env.id === 'urban-street' ? 0.28 : 0.1}
          />
        </mesh>
      </RigidBody>

      {/* Boundary Colliders */}
      <RigidBody type="fixed">
        <CuboidCollider args={[r + 2, wallHeight, 0.5]} position={[0, wallHeight / 2, -r]} />
        <CuboidCollider args={[r + 2, wallHeight, 0.5]} position={[0, wallHeight / 2, r]} />
        <CuboidCollider args={[0.5, wallHeight, r + 2]} position={[-r, wallHeight / 2, 0]} />
        <CuboidCollider args={[0.5, wallHeight, r + 2]} position={[r, wallHeight / 2, 0]} />
      </RigidBody>

      {/* Distant City Skyline for Outdoor Places */}
      {isOutdoor && <DistantCitySkyline radius={r} />}

      {/* Arena Perimeter Walls (Indoor Arenas) */}
      {!isOutdoor && (
        <group>
          <mesh position={[0, 2.5, -r]} receiveShadow>
            <boxGeometry args={[r * 2, 5, 0.5]} />
            <meshStandardMaterial map={wallTexture ?? undefined} color="#27272a" roughness={0.85} />
          </mesh>
          <mesh position={[0, 2.5, r]} receiveShadow>
            <boxGeometry args={[r * 2, 5, 0.5]} />
            <meshStandardMaterial map={wallTexture ?? undefined} color="#27272a" roughness={0.85} />
          </mesh>
          <mesh position={[-r, 2.5, 0]} receiveShadow>
            <boxGeometry args={[0.5, 5, r * 2]} />
            <meshStandardMaterial map={wallTexture ?? undefined} color="#27272a" roughness={0.85} />
          </mesh>
          <mesh position={[r, 2.5, 0]} receiveShadow>
            <boxGeometry args={[0.5, 5, r * 2]} />
            <meshStandardMaterial map={wallTexture ?? undefined} color="#27272a" roughness={0.85} />
          </mesh>
        </group>
      )}

      {/* 1. OPEN WORLD: KATHMANDU METRO DISTRICT */}
      {env.id === 'open-world' && (
        <group>
          {/* Cross Roads */}
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[11, r * 2]} />
            <meshStandardMaterial map={floorTexture ?? undefined} color="#111318" roughness={0.42} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[r * 2, 11]} />
            <meshStandardMaterial map={floorTexture ?? undefined} color="#111318" roughness={0.42} metalness={0.2} />
          </mesh>

          {/* Zebra Crosswalks */}
          {[-4, -2.5, -1, 0.5, 2, 3.5].map((x) => (
            <React.Fragment key={`cross-${x}`}>
              <mesh position={[x, 0.032, 7]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.7, 2.4]} />
                <meshStandardMaterial color="#e4e4e7" roughness={0.65} />
              </mesh>
              <mesh position={[x, 0.032, -7]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.7, 2.4]} />
                <meshStandardMaterial color="#e4e4e7" roughness={0.65} />
              </mesh>
            </React.Fragment>
          ))}

          {/* Real-World Brick & Window Commercial Buildings */}
          {[
            [-20, 7, -20, 12, 14, 12],
            [20, 9, -20, 12, 18, 12],
            [-20, 6, 20, 12, 12, 12],
            [20, 8, 20, 13, 16, 13],
          ].map(([x, y, z, w, h, d], i) => (
            <group key={`bld-${i}`} position={[x, y, z]}>
              <RigidBody type="fixed">
                <mesh castShadow receiveShadow>
                  <boxGeometry args={[w, h, d]} />
                  <meshStandardMaterial
                    map={i % 2 === 0 ? brickTexture ?? undefined : windowTexture ?? undefined}
                    emissiveMap={i % 2 !== 0 ? windowTexture ?? undefined : undefined}
                    emissive={i % 2 !== 0 ? '#fde68a' : '#000000'}
                    emissiveIntensity={0.35}
                    color={i % 2 === 0 ? '#7c3f32' : '#1e293b'}
                    roughness={0.7}
                  />
                </mesh>
              </RigidBody>
              {/* Rooftop Parapet */}
              <mesh position={[0, h / 2 + 0.15, 0]}>
                <boxGeometry args={[w + 0.3, 0.3, d + 0.3]} />
                <meshStandardMaterial color="#27272a" roughness={0.8} />
              </mesh>
            </group>
          ))}

          {/* Street Lamps */}
          {[
            [-6.5, 0, -15],
            [6.5, 0, -15],
            [-6.5, 0, 15],
            [6.5, 0, 15],
          ].map(([x, , z], i) => (
            <group key={`lamp-${i}`} position={[x, 0, z]}>
              <mesh position={[0, 2.7, 0]} castShadow>
                <cylinderGeometry args={[0.07, 0.11, 5.4, 10]} />
                <meshStandardMaterial color="#27272a" metalness={0.75} roughness={0.3} />
              </mesh>
              <mesh position={[0, 5.45, 0]}>
                <sphereGeometry args={[0.2, 12, 12]} />
                <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={2.2} />
              </mesh>
              <pointLight position={[0, 5.1, 0]} intensity={10} distance={16} decay={2} color="#fde68a" />
            </group>
          ))}

          {/* Trees */}
          {[
            [-11.5, 0, -10],
            [11.5, 0, -10],
            [-11.5, 0, 10],
            [11.5, 0, 10],
          ].map(([x, , z], i) => (
            <group key={`tree-${i}`} position={[x, 0, z]}>
              <mesh position={[0, 1.2, 0]} castShadow>
                <cylinderGeometry args={[0.2, 0.28, 2.4, 8]} />
                <meshStandardMaterial color="#3f2e21" roughness={0.9} />
              </mesh>
              <mesh position={[0, 3.0, 0]} castShadow>
                <sphereGeometry args={[1.4, 12, 12]} />
                <meshStandardMaterial color="#14532d" roughness={0.85} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* 2. DOWNTOWN BOXING GYM (closed-room) */}
      {env.id === 'closed-room' && (
        <group>
          {/* Ring Corner Posts & Ropes */}
          {[
            [-8, -8],
            [8, -8],
            [-8, 8],
            [8, 8],
          ].map(([x, z], i) => (
            <RigidBody key={`post-${i}`} type="fixed" position={[x, 1.1, z]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.18, 0.18, 2.2, 12]} />
                <meshStandardMaterial color={i < 2 ? '#dc2626' : '#2563eb'} roughness={0.4} metalness={0.4} />
              </mesh>
            </RigidBody>
          ))}
          {[0.7, 1.15, 1.6].map((y) => (
            <group key={`ropes-${y}`}>
              <mesh position={[0, y, -8]}>
                <boxGeometry args={[16, 0.05, 0.05]} />
                <meshStandardMaterial color="#e4e4e7" roughness={0.5} />
              </mesh>
              <mesh position={[0, y, 8]}>
                <boxGeometry args={[16, 0.05, 0.05]} />
                <meshStandardMaterial color="#e4e4e7" roughness={0.5} />
              </mesh>
              <mesh position={[-8, y, 0]}>
                <boxGeometry args={[0.05, 0.05, 16]} />
                <meshStandardMaterial color="#e4e4e7" roughness={0.5} />
              </mesh>
              <mesh position={[8, y, 0]}>
                <boxGeometry args={[0.05, 0.05, 16]} />
                <meshStandardMaterial color="#e4e4e7" roughness={0.5} />
              </mesh>
            </group>
          ))}
          {/* Heavy Punching Bag */}
          <RigidBody type="fixed" position={[-10.5, 1.8, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.35, 0.35, 1.6, 14]} />
              <meshStandardMaterial color="#991b1b" roughness={0.45} />
            </mesh>
          </RigidBody>
        </group>
      )}

      {/* 3. SHIBUYA BACKSTREET ALLEY (urban-street) */}
      {env.id === 'urban-street' && (
        <group>
          {/* Brick Alley Walls */}
          <RigidBody type="fixed" position={[-14, 4, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[4, 8, 32]} />
              <meshStandardMaterial map={brickTexture ?? undefined} color="#522b23" roughness={0.85} />
            </mesh>
          </RigidBody>
          <RigidBody type="fixed" position={[14, 4, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[4, 8, 32]} />
              <meshStandardMaterial map={windowTexture ?? undefined} color="#1e293b" roughness={0.7} />
            </mesh>
          </RigidBody>
          {/* Glowing Vending Machine */}
          <RigidBody type="fixed" position={[-11.2, 1.1, -5]}>
            <mesh castShadow>
              <boxGeometry args={[1.1, 2.2, 1.4]} />
              <meshStandardMaterial color="#e4e4e7" emissive="#38bdf8" emissiveIntensity={0.4} roughness={0.3} />
            </mesh>
          </RigidBody>
          {/* Neon Vertical Sign */}
          <mesh position={[11.6, 4.2, -6]}>
            <boxGeometry args={[0.3, 3.2, 1.1]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.8} />
          </mesh>
        </group>
      )}

      {/* 4. MIDTOWN CORPORATE FLOOR (office) */}
      {env.id === 'office' && (
        <group>
          {[
            [-5, 0.45, -2],
            [5, 0.45, -2],
            [-5, 0.45, 3.5],
            [5, 0.45, 3.5],
          ].map(([x, y, z], i) => (
            <group key={`workstation-${i}`} position={[x, y, z]}>
              <RigidBody type="fixed">
                <mesh castShadow receiveShadow>
                  <boxGeometry args={[2.8, 0.85, 1.3]} />
                  <meshStandardMaterial color="#27272a" roughness={0.35} metalness={0.25} />
                </mesh>
              </RigidBody>
              {/* Glowing Monitor */}
              <mesh position={[0, 0.72, -0.25]}>
                <boxGeometry args={[0.95, 0.52, 0.05]} />
                <meshStandardMaterial color="#0f172a" emissive="#38bdf8" emissiveIntensity={0.55} />
              </mesh>
            </group>
          ))}
          {/* Overhead LED Bars */}
          {[-4, 4].map((x) => (
            <mesh key={`fluor-${x}`} position={[x, 6.2, 0]}>
              <boxGeometry args={[0.3, 0.12, 12]} />
              <meshStandardMaterial color="#f8fafc" emissive="#e2e8f0" emissiveIntensity={1.6} />
            </mesh>
          ))}
        </group>
      )}

      {/* 5. METRO PARKING GARAGE B2 (parking-area) */}
      {env.id === 'parking-area' && (
        <group>
          {[
            [-8, 2.5, -8],
            [8, 2.5, -8],
            [-8, 2.5, 8],
            [8, 2.5, 8],
          ].map(([x, y, z], i) => (
            <group key={`pillar-${i}`} position={[x, y, z]}>
              <RigidBody type="fixed">
                <mesh castShadow receiveShadow>
                  <boxGeometry args={[1.3, 5, 1.3]} />
                  <meshStandardMaterial map={wallTexture ?? undefined} color="#3f3f46" roughness={0.8} />
                </mesh>
              </RigidBody>
              {/* Yellow Hazard Band */}
              <mesh position={[0, -1.2, 0]}>
                <boxGeometry args={[1.34, 0.45, 1.34]} />
                <meshStandardMaterial color="#eab308" roughness={0.5} />
              </mesh>
            </group>
          ))}
          {/* Parked Car Silhouette */}
          <RigidBody type="fixed" position={[-13, 0.7, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[2.1, 1.3, 4.4]} />
              <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.25} />
            </mesh>
          </RigidBody>
        </group>
      )}

      {/* 6. MANHATTAN SKYLINE HELIPAD (rooftop) */}
      {env.id === 'rooftop' && (
        <group>
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[3.9, 4.35, 48]} />
            <meshStandardMaterial color="#ef4444" emissive="#991b1b" emissiveIntensity={0.9} />
          </mesh>
          {/* H Marking */}
          <mesh position={[-1.1, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.4, 2.6]} />
            <meshStandardMaterial color="#e4e4e7" />
          </mesh>
          <mesh position={[1.1, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.4, 2.6]} />
            <meshStandardMaterial color="#e4e4e7" />
          </mesh>
          <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.2, 0.4]} />
            <meshStandardMaterial color="#e4e4e7" />
          </mesh>
          {/* HVAC Unit & Water Tower */}
          <RigidBody type="fixed" position={[-9, 1.1, -9]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[3.2, 2.2, 2.4]} />
              <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.4} />
            </mesh>
          </RigidBody>
          <RigidBody type="fixed" position={[10, 2.2, -10]}>
            <mesh castShadow>
              <cylinderGeometry args={[1.6, 1.6, 2.6, 16]} />
              <meshStandardMaterial map={crateTexSafe()} color="#78350f" roughness={0.85} />
            </mesh>
          </RigidBody>
        </group>
      )}

      {/* 7. BROOKLYN DOCKYARD FOUNDRY (abandoned-warehouse) */}
      {env.id === 'abandoned-warehouse' && (
        <group>
          <RigidBody type="fixed" position={[-10, 1.4, -7]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[2.6, 2.8, 6.2]} />
              <meshStandardMaterial color="#7f1d1d" metalness={0.45} roughness={0.6} />
            </mesh>
          </RigidBody>
          <RigidBody type="fixed" position={[10, 1.4, 5]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[2.6, 2.8, 6.2]} />
              <meshStandardMaterial color="#1e3a8a" metalness={0.45} roughness={0.6} />
            </mesh>
          </RigidBody>
        </group>
      )}

      {/* Interactive Physics Props */}
      <BreakableProp
        id="prop-1"
        position={[-3.2, 1.2, 0]}
        kind="crate"
        color="#c27838"
        label="Wooden Crate A"
        onPropImpact={onPropImpact}
      />
      <BreakableProp
        id="prop-2"
        position={[3.2, 1.2, 0]}
        kind="crate"
        color="#c27838"
        label="Wooden Crate B"
        onPropImpact={onPropImpact}
      />
      <BreakableProp
        id="prop-3"
        position={[-3.2, 2.2, 0]}
        kind="crate"
        color="#a1622b"
        label="Upper Crate"
        onPropImpact={onPropImpact}
      />
      <BreakableProp
        id="prop-4"
        position={[3.6, 1.2, -4]}
        size={[0.8, 1.2, 0.8]}
        kind="drum"
        color="#b91c1c"
        label="Steel Drum A"
        onPropImpact={onPropImpact}
      />
      <BreakableProp
        id="prop-5"
        position={[-3.6, 1.2, -4]}
        size={[0.8, 1.2, 0.8]}
        kind="drum"
        color="#b91c1c"
        label="Steel Drum B"
        onPropImpact={onPropImpact}
      />
    </group>
  );
}

function crateTexSafe() {
  return getProceduralTexture('crate', 2, 1) ?? undefined;
}
