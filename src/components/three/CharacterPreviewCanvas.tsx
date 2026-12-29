'use client';

import React, { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Grid, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { RotateCcw, Sun, Zap, Moon } from 'lucide-react';
import type { CharacterConfig } from '@/types/game';
import { CharacterModel } from '@/components/three/CharacterModel';
import type { CharacterAnimState } from '@/components/three/ProceduralCharacter';

type LightingPreset = 'studio' | 'crimson' | 'noir';

interface CharacterPreviewCanvasProps {
  config: CharacterConfig;
  animState?: CharacterAnimState;
  className?: string;
  showLightingControls?: boolean;
  cameraPosition?: [number, number, number];
}

export function CharacterPreviewCanvas({
  config,
  animState = 'idle',
  className = 'h-[420px] w-full',
  showLightingControls = true,
  cameraPosition = [0, 1.45, 3.2],
}: CharacterPreviewCanvasProps) {
  const [lighting, setLighting] = useState<LightingPreset>('studio');
  const [autoRotate, setAutoRotate] = useState(true);

  const keyLightColor =
    lighting === 'crimson'
      ? '#ef4444'
      : lighting === 'noir'
      ? '#94a3b8'
      : '#ffffff';

  const rimLightColor =
    lighting === 'crimson'
      ? '#f97316'
      : lighting === 'noir'
      ? '#ef4444'
      : '#dc2626';

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 ${className}`}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: cameraPosition, fov: 42 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
      >
        <color attach="background" args={['#09090b']} />
        <fog attach="fog" args={['#09090b', 6, 16]} />

        <Environment resolution={256}>
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#e2e8f0"
            scale={[8, 4, 1]}
            position={[0, 6, 4]}
            rotation={[-Math.PI / 4, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.8}
            color={rimLightColor}
            scale={[6, 3, 1]}
            position={[-5, 3, -4]}
            rotation={[0, Math.PI / 3, 0]}
          />
        </Environment>

        <ambientLight intensity={lighting === 'noir' ? 0.35 : 0.65} />
        <directionalLight
          position={[3, 5, 4]}
          intensity={lighting === 'noir' ? 1.4 : 2.1}
          color={keyLightColor}
          castShadow
        />
        <pointLight
          position={[-2.5, 2.2, -2.5]}
          intensity={2.2}
          color={rimLightColor}
        />

        <Suspense fallback={null}>
          <CharacterModel
            config={config}
            animState={animState}
            position={[0, 0, 0]}
          />
          <ContactShadows
            position={[0, 0.01, 0]}
            opacity={0.6}
            scale={6}
            blur={2.2}
            far={3}
          />
          <Grid
            position={[0, 0, 0]}
            args={[10, 10]}
            cellSize={0.5}
            cellThickness={0.5}
            cellColor="#27272a"
            sectionSize={2}
            sectionThickness={1}
            sectionColor="#3f3f46"
            fadeDistance={8}
          />
        </Suspense>

        <OrbitControls
          enablePan={false}
          minDistance={1.8}
          maxDistance={5.2}
          minPolarAngle={0.4}
          maxPolarAngle={Math.PI / 2 - 0.05}
          target={[0, 1.0, 0]}
          autoRotate={autoRotate}
          autoRotateSpeed={1.2}
        />
      </Canvas>

      {showLightingControls && (
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <div className="pointer-events-auto flex items-center gap-1 rounded-lg border border-zinc-800/90 bg-zinc-900/85 p-1 backdrop-blur-sm">
            <button
              type="button"
              onClick={() => setLighting('studio')}
              className={`flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition ${
                lighting === 'studio'
                  ? 'bg-zinc-800 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              Studio
            </button>
            <button
              type="button"
              onClick={() => setLighting('crimson')}
              className={`flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition ${
                lighting === 'crimson'
                  ? 'bg-red-950/90 text-red-400 border border-red-800/50'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              Crimson
            </button>
            <button
              type="button"
              onClick={() => setLighting('noir')}
              className={`flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition ${
                lighting === 'noir'
                  ? 'bg-zinc-800 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              Noir
            </button>
          </div>

          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className={`pointer-events-auto flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium backdrop-blur-sm transition ${
              autoRotate
                ? 'border-red-800/60 bg-red-950/70 text-red-300'
                : 'border-zinc-800 bg-zinc-900/85 text-zinc-400 hover:text-white'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {autoRotate ? 'Spinning' : 'Static'}
          </button>
        </div>
      )}
    </div>
  );
}
