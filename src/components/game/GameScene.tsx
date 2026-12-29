'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import {
  CapsuleCollider,
  Physics,
  RigidBody,
  type RapierRigidBody,
} from '@react-three/rapier';
import * as THREE from 'three';
import type {
  CameraMode,
  CharacterConfig,
  DamageCategory,
  EnvironmentMeta,
  GameSettings,
} from '@/types/game';
import { CharacterModel } from '@/components/three/CharacterModel';
import type { CharacterAnimState } from '@/components/three/ProceduralCharacter';
import { ArenaWorld } from '@/components/game/ArenaWorld';
import { useInputStore } from '@/stores/useInputStore';
import { soundManager } from '@/lib/audio/soundManager';
import { assetPath } from '@/lib/assetPath';

interface Projectile {
  id: string;
  position: [number, number, number];
  velocity: [number, number, number];
}

interface ImpactBurst {
  id: string;
  position: [number, number, number];
  createdAt: number;
}

interface GameSceneProps {
  env: EnvironmentMeta;
  playerConfig: CharacterConfig;
  rivalConfig: CharacterConfig;
  cameraMode: CameraMode;
  settings: GameSettings;
  isPaused: boolean;
  onRecordDamage: (
    category: DamageCategory,
    targetName?: string,
    multiplier?: number
  ) => void;
  onTogglePause: () => void;
  onToggleCamera: () => void;
}

function shortestAngleLerp(current: number, target: number, t: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * t;
}

function ImpactEffect({ burst }: { burst: ImpactBurst }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (!meshRef.current) return;
    const age = (Date.now() - burst.createdAt) / 1000;
    const scale = 0.4 + age * 4.2;
    meshRef.current.scale.setScalar(scale);
    const mat = meshRef.current.material as THREE.MeshStandardMaterial;
    mat.opacity = Math.max(0, 0.85 - age * 2.4);
  });

  return (
    <mesh ref={meshRef} position={burst.position}>
      <sphereGeometry args={[0.35, 14, 14]} />
      <meshStandardMaterial
        color="#f97316"
        emissive="#ef4444"
        emissiveIntensity={2.2}
        transparent
        opacity={0.85}
        depthWrite={false}
      />
    </mesh>
  );
}

function PlayableEntities({
  env,
  playerConfig,
  rivalConfig,
  cameraMode,
  settings,
  isPaused,
  onRecordDamage,
}: Omit<GameSceneProps, 'onTogglePause' | 'onToggleCamera'>) {
  const { camera, gl } = useThree();
  const playerBodyRef = useRef<RapierRigidBody>(null);
  const rivalBodyRef = useRef<RapierRigidBody>(null);

  const targetYawRef = useRef(0);
  const targetPitchRef = useRef(0.18);
  const smoothYawRef = useRef(0);
  const smoothPitchRef = useRef(0.18);
  const firstPersonYawUpdateRef = useRef(0);
  const smoothLookAtRef = useRef(new THREE.Vector3(0, 1.5, 0));
  const playerYawRef = useRef(0);
  const rivalYawRef = useRef(0);
  const actionCooldownRef = useRef(0);
  const hitTimerRef = useRef(0);
  const shakeRef = useRef(0);

  const [playerAnim, setPlayerAnim] = useState<CharacterAnimState>('idle');
  const [rivalAnim, setRivalAnim] = useState<CharacterAnimState>('idle');
  const [playerVisualYaw, setPlayerVisualYaw] = useState(0);
  const [firstPersonVisualYaw, setFirstPersonVisualYaw] = useState(0);
  const [rivalVisualYaw, setRivalVisualYaw] = useState(0);
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [bursts, setBursts] = useState<ImpactBurst[]>([]);

  const spawnBurst = (pos: [number, number, number]) => {
    const id = `burst-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    setBursts((prev) => [...prev.slice(-6), { id, position: pos, createdAt: Date.now() }]);
  };

  // Pointer lock & mouse look
  useEffect(() => {
    const dom = gl.domElement;
    const onMouseMove = (e: MouseEvent) => {
      if (isPaused) return;
      if (
        document.pointerLockElement === dom ||
        e.buttons === 1 ||
        e.buttons === 2
      ) {
        const sens = 0.0022 * settings.mouseSensitivity;
        targetYawRef.current -= e.movementX * sens;
        targetPitchRef.current = THREE.MathUtils.clamp(
          targetPitchRef.current + e.movementY * sens,
          -0.55,
          1.05
        );
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      if (isPaused) return;
      if (e.button === 0 && document.pointerLockElement !== dom) {
        dom.requestPointerLock?.();
      }
      if (e.button === 0) {
        useInputStore.getState().triggerPrimaryAction();
      } else if (e.button === 2) {
        useInputStore.getState().triggerSecondaryAction();
      }
    };

    const onContextMenu = (e: MouseEvent) => e.preventDefault();

    dom.addEventListener('mousemove', onMouseMove);
    dom.addEventListener('mousedown', onMouseDown);
    dom.addEventListener('contextmenu', onContextMenu);
    return () => {
      dom.removeEventListener('mousemove', onMouseMove);
      dom.removeEventListener('mousedown', onMouseDown);
      dom.removeEventListener('contextmenu', onContextMenu);
    };
  }, [gl, isPaused, settings.mouseSensitivity]);

  // R3F's frame loop is the intended place to update the mutable Three.js camera.
  // eslint-disable-next-line react-hooks/immutability
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const pBody = playerBodyRef.current;
    const rBody = rivalBodyRef.current;
    if (!pBody || !rBody || isPaused) return;

    actionCooldownRef.current = Math.max(0, actionCooldownRef.current - dt);
    shakeRef.current = Math.max(0, shakeRef.current - dt * 3.5);
    if (hitTimerRef.current > 0) {
      hitTimerRef.current -= dt;
      if (hitTimerRef.current <= 0) {
        setRivalAnim('idle');
      }
    }

    const input = useInputStore.getState();
    const oneShots = input.consumeOneShots();

    if (oneShots.lookX !== 0 || oneShots.lookY !== 0) {
      const sens = 0.004 * settings.mouseSensitivity;
      targetYawRef.current -= oneShots.lookX * sens;
      targetPitchRef.current = THREE.MathUtils.clamp(
        targetPitchRef.current + oneShots.lookY * sens,
        -0.55,
        1.05
      );
    }

    // Smooth camera orbit angles
    const camLerp = 1 - Math.exp(-22 * dt);
    smoothYawRef.current = THREE.MathUtils.lerp(
      smoothYawRef.current,
      targetYawRef.current,
      camLerp
    );
    smoothPitchRef.current = THREE.MathUtils.lerp(
      smoothPitchRef.current,
      targetPitchRef.current,
      camLerp
    );

    if (cameraMode === 'first-person') {
      firstPersonYawUpdateRef.current += dt;
      if (firstPersonYawUpdateRef.current >= 1 / 20) {
        firstPersonYawUpdateRef.current = 0;
        setFirstPersonVisualYaw(smoothYawRef.current + Math.PI);
      }
    } else {
      firstPersonYawUpdateRef.current = 0;
    }

    // Smooth sprint FOV kick
    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = input.run && (input.moveX !== 0 || input.moveZ !== 0)
        ? settings.fov + 5.5
        : settings.fov;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        // eslint-disable-next-line react-hooks/immutability
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 1 - Math.exp(-10 * dt));
        camera.updateProjectionMatrix();
      }
    }

    // Movement vector relative to smoothed camera yaw
    const forward = new THREE.Vector3(
      -Math.sin(smoothYawRef.current),
      0,
      -Math.cos(smoothYawRef.current)
    );
    const right = new THREE.Vector3(
      Math.cos(smoothYawRef.current),
      0,
      -Math.sin(smoothYawRef.current)
    );

    const moveDir = new THREE.Vector3();
    moveDir.addScaledVector(forward, input.moveZ);
    moveDir.addScaledVector(right, input.moveX);

    const curVel = pBody.linvel();
    const isMoving = moveDir.lengthSq() > 0.01;
    const maxSpeed = input.run ? 9.4 : 5.6;
    const accelFactor = 1 - Math.exp(-(isMoving ? 14 : 10) * dt);

    if (isMoving) {
      moveDir.normalize();
      const targetVx = moveDir.x * maxSpeed;
      const targetVz = moveDir.z * maxSpeed;
      pBody.setLinvel(
        {
          x: THREE.MathUtils.lerp(curVel.x, targetVx, accelFactor),
          y: curVel.y,
          z: THREE.MathUtils.lerp(curVel.z, targetVz, accelFactor),
        },
        true
      );
      const desiredYaw = Math.atan2(moveDir.x, moveDir.z);
      playerYawRef.current = shortestAngleLerp(
        playerYawRef.current,
        desiredYaw,
        1 - Math.exp(-14 * dt)
      );
      setPlayerVisualYaw(playerYawRef.current);
    } else {
      pBody.setLinvel(
        {
          x: THREE.MathUtils.lerp(curVel.x, 0, accelFactor),
          y: curVel.y,
          z: THREE.MathUtils.lerp(curVel.z, 0, accelFactor),
        },
        true
      );
    }

    // Grounded check & jump
    const pPos = pBody.translation();
    const grounded = Math.abs(curVel.y) < 0.3 && pPos.y < 1.95;

    if (oneShots.jump && grounded) {
      pBody.setLinvel({ x: curVel.x, y: 7.9, z: curVel.z }, true);
      soundManager.playSfx('jump');
    }

    // Animation state
    if (actionCooldownRef.current > 0.14) {
      // keep strike anim
    } else if (!grounded) {
      setPlayerAnim('jump');
    } else if (isMoving) {
      setPlayerAnim(input.run ? 'run' : 'walk');
    } else {
      setPlayerAnim('idle');
    }

    // Primary / Interact / Secondary Actions
    const rPos = rBody.translation();
    const toRival = new THREE.Vector3(
      rPos.x - pPos.x,
      0,
      rPos.z - pPos.z
    );
    const distToRival = toRival.length();

    if ((oneShots.primary || oneShots.interact) && actionCooldownRef.current <= 0) {
      actionCooldownRef.current = 0.34;
      const isHeavy = input.run || oneShots.interact;
      setPlayerAnim(isHeavy ? 'heavy' : 'punch');

      // Subtle forward lunge on strike
      const lungeDir = new THREE.Vector3(
        Math.sin(playerYawRef.current),
        0,
        Math.cos(playerYawRef.current)
      );
      pBody.applyImpulse({ x: lungeDir.x * 2.2, y: 0, z: lungeDir.z * 2.2 }, true);

      if (distToRival < 3.6) {
        const dir = toRival.clone().normalize();
        const impulse = isHeavy ? 15.5 : 9.8;
        rBody.applyImpulse(
          { x: dir.x * impulse, y: isHeavy ? 5.6 : 3.2, z: dir.z * impulse },
          true
        );
        soundManager.playSfx(isHeavy ? 'heavy-hit' : 'punch');
        setRivalAnim('hit');
        hitTimerRef.current = 0.45;
        shakeRef.current = isHeavy ? 0.25 : 0.12;
        spawnBurst([rPos.x, rPos.y + 1.1, rPos.z]);
        onRecordDamage(
          isHeavy ? 'heavy-impact' : 'basic-impact',
          rivalConfig.name
        );
      } else {
        soundManager.playSfx('punch');
      }
    }

    if (oneShots.secondary && actionCooldownRef.current <= 0) {
      actionCooldownRef.current = 0.38;
      setPlayerAnim('punch');
      soundManager.playSfx('throw');

      const aimDir = new THREE.Vector3(
        -Math.sin(smoothYawRef.current) * Math.cos(smoothPitchRef.current),
        -Math.sin(smoothPitchRef.current) + 0.1,
        -Math.cos(smoothYawRef.current) * Math.cos(smoothPitchRef.current)
      ).normalize();

      const spawnPos: [number, number, number] = [
        pPos.x + aimDir.x * 1.15,
        pPos.y + 1.2,
        pPos.z + aimDir.z * 1.15,
      ];
      const vel: [number, number, number] = [
        aimDir.x * 24,
        aimDir.y * 24 + 2.2,
        aimDir.z * 24,
      ];

      const id = `proj-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      setProjectiles((prev) => [...prev.slice(-8), { id, position: spawnPos, velocity: vel }]);
    }

    // Rival smoothly faces player
    const desiredRivalYaw = Math.atan2(pPos.x - rPos.x, pPos.z - rPos.z);
    rivalYawRef.current = shortestAngleLerp(
      rivalYawRef.current,
      desiredRivalYaw,
      1 - Math.exp(-6 * dt)
    );
    setRivalVisualYaw(rivalYawRef.current);

    // Camera Positioning with Micro Impact Shake
    const shakeX = (Math.random() - 0.5) * shakeRef.current;
    const shakeY = (Math.random() - 0.5) * shakeRef.current;

    const playerHead = new THREE.Vector3(
      pPos.x,
      pPos.y + 1.52 * playerConfig.height,
      pPos.z
    );

    if (cameraMode === 'first-person') {
      camera.position.set(
        playerHead.x + shakeX * 0.4,
        playerHead.y + shakeY * 0.4,
        playerHead.z
      );
      const lookTarget = new THREE.Vector3(
        playerHead.x - Math.sin(smoothYawRef.current) * Math.cos(smoothPitchRef.current),
        playerHead.y - Math.sin(smoothPitchRef.current),
        playerHead.z - Math.cos(smoothYawRef.current) * Math.cos(smoothPitchRef.current)
      );
      camera.lookAt(lookTarget);
    } else {
      const dist = 5.2;
      const offsetX = Math.sin(smoothYawRef.current) * Math.cos(smoothPitchRef.current) * dist;
      const offsetY = Math.sin(smoothPitchRef.current) * dist + 1.45;
      const offsetZ = Math.cos(smoothYawRef.current) * Math.cos(smoothPitchRef.current) * dist;

      const bound = env.arenaRadius - 0.8;
      const desiredPos = new THREE.Vector3(
        THREE.MathUtils.clamp(pPos.x + offsetX, -bound, bound) + shakeX,
        Math.max(0.85, pPos.y + offsetY) + shakeY,
        THREE.MathUtils.clamp(pPos.z + offsetZ, -bound, bound)
      );

      camera.position.lerp(desiredPos, 1 - Math.exp(-15 * dt));
      const desiredLook = new THREE.Vector3(pPos.x, pPos.y + 1.2, pPos.z);
      smoothLookAtRef.current.lerp(desiredLook, 1 - Math.exp(-16 * dt));
      camera.lookAt(smoothLookAtRef.current);
    }
  });

  return (
    <>
      <ArenaWorld
        env={env}
        onPropImpact={(label) => {
          shakeRef.current = 0.16;
          onRecordDamage('environmental-collision', label);
        }}
      />

      {/* Player RigidBody */}
      <RigidBody
        ref={playerBodyRef}
        position={env.spawnPlayer}
        colliders={false}
        mass={1.25}
        lockRotations
        linearDamping={0.35}
      >
        <CapsuleCollider args={[0.55, 0.34]} position={[0, 0.9, 0]} />
        <CharacterModel
          config={playerConfig}
          animState={playerAnim}
          hideHead={cameraMode === 'first-person'}
          rotationY={
            cameraMode === 'first-person'
              ? firstPersonVisualYaw
              : playerVisualYaw
          }
        />
      </RigidBody>

      {/* Fictional Rival RigidBody */}
      <RigidBody
        ref={rivalBodyRef}
        name="rival-entity"
        position={env.spawnRival}
        colliders={false}
        mass={1.15}
        lockRotations
        linearDamping={1.1}
        restitution={0.25}
      >
        <CapsuleCollider args={[0.55, 0.34]} position={[0, 0.9, 0]} />
        <CharacterModel
          config={rivalConfig}
          animState={rivalAnim}
          rotationY={rivalVisualYaw}
        />
      </RigidBody>

      {/* Thrown Kinetic Projectiles */}
      {projectiles.map((proj) => (
        <RigidBody
          key={proj.id}
          position={proj.position}
          linearVelocity={proj.velocity}
          colliders="ball"
          mass={0.85}
          restitution={0.5}
          onCollisionEnter={({ other }) => {
            if (other.rigidBodyObject?.name === 'rival-entity') {
              soundManager.playSfx('heavy-hit');
              setRivalAnim('hit');
              hitTimerRef.current = 0.45;
              shakeRef.current = 0.2;
              const t = other.rigidBody?.translation();
              if (t) spawnBurst([t.x, t.y + 1.1, t.z]);
              onRecordDamage('object-throw', rivalConfig.name);
            }
          }}
        >
          <mesh castShadow>
            <sphereGeometry args={[0.22, 16, 16]} />
            <meshStandardMaterial
              color="#ef4444"
              emissive="#dc2626"
              emissiveIntensity={1.4}
              roughness={0.18}
              metalness={0.7}
            />
          </mesh>
        </RigidBody>
      ))}

      {/* Impact Shockwave Bursts */}
      {bursts.map((b) => (
        <ImpactEffect key={b.id} burst={b} />
      ))}
    </>
  );
}

export function GameScene(props: GameSceneProps) {
  const { env, settings, isPaused, onTogglePause, onToggleCamera } = props;

  // Unified keyboard listener
  useEffect(() => {
    const pressed = new Set<string>();

    const syncAxes = () => {
      const kb = settings.keyBindings;
      const f = pressed.has(kb.forward) || pressed.has('ArrowUp') ? 1 : 0;
      const b = pressed.has(kb.backward) || pressed.has('ArrowDown') ? 1 : 0;
      const l = pressed.has(kb.left) || pressed.has('ArrowLeft') ? 1 : 0;
      const r = pressed.has(kb.right) || pressed.has('ArrowRight') ? 1 : 0;
      useInputStore.getState().setAxis(r - l, f - b);
      useInputStore.getState().setRun(
        pressed.has(kb.run) || pressed.has('ShiftRight')
      );
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const kb = settings.keyBindings;
      if (e.code === kb.pause) {
        onTogglePause();
        return;
      }
      if (isPaused) return;

      if (e.code === kb.toggleCamera) {
        onToggleCamera();
        return;
      }
      if (e.code === kb.jump) {
        useInputStore.getState().triggerJump();
      }
      if (e.code === kb.interact) {
        useInputStore.getState().triggerInteract();
      }
      if (e.code === 'KeyF') {
        useInputStore.getState().triggerPrimaryAction();
      }
      if (e.code === 'KeyG') {
        useInputStore.getState().triggerSecondaryAction();
      }
      if (e.code === 'KeyQ') {
        useInputStore.getState().addLookDelta(-28, 0);
      }
      if (e.code === 'KeyR') {
        useInputStore.getState().addLookDelta(28, 0);
      }

      pressed.add(e.code);
      syncAxes();
    };

    const onKeyUp = (e: KeyboardEvent) => {
      pressed.delete(e.code);
      syncAxes();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      useInputStore.getState().resetAll();
    };
  }, [isPaused, onToggleCamera, onTogglePause, settings.keyBindings]);

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 3, 14], fov: settings.fov }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      className="h-full w-full"
    >
      <color attach="background" args={[env.skyColor]} />
      <fog attach="fog" args={[env.fogColor, env.fogNear, env.fogFar]} />

      {/* Real 1K Sunset HDRI Skybox & PBR Reflections */}
      <Environment
        files={assetPath('/assets/sky/sunset.hdr')}
        background={
          env.id === 'open-world' ||
          env.id === 'rooftop' ||
          env.id === 'urban-street'
        }
        environmentIntensity={0.85}
      />

      <Physics gravity={[0, -20, 0]} paused={isPaused}>
        <PlayableEntities
          env={env}
          playerConfig={props.playerConfig}
          rivalConfig={props.rivalConfig}
          cameraMode={props.cameraMode}
          settings={settings}
          isPaused={isPaused}
          onRecordDamage={props.onRecordDamage}
        />
      </Physics>
    </Canvas>
  );
}
