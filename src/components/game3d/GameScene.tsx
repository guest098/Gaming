import { useRef, useEffect, useCallback, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import Player from './Player';
import World from './World';
import { SimulationState, PerformanceMetrics } from '@/game/types';

interface Props {
  isRunning: boolean;
  simState: SimulationState;
  metrics: PerformanceMetrics;
  setMetrics: React.Dispatch<React.SetStateAction<PerformanceMetrics>>;
  onCoinCollect: () => void;
  onHit: () => void;
  onGameOver: () => void;
  healthRef: React.MutableRefObject<number>;
  resetKey: number;
}

function CameraFollower({ playerRef }: { playerRef: React.MutableRefObject<THREE.Group | null> }) {
  useFrame(({ camera }) => {
    if (!playerRef.current) return;
    const p = playerRef.current.position;
    camera.position.lerp(new THREE.Vector3(p.x * 0.3, 4 + p.y * 0.5, p.z - 6), 0.08);
    camera.lookAt(p.x * 0.5, p.y + 1, p.z + 10);
  });
  return null;
}

function FPSCounter({ simState, setMetrics }: { simState: SimulationState; setMetrics: Props['setMetrics'] }) {
  const frameCountRef = useRef(0);
  const timerRef = useRef(0);
  const playTimeRef = useRef(0);
  const lastFrameRef = useRef(0);

  useFrame((_, delta) => {
    const now = performance.now();

    // Low FPS: skip frames
    if (simState.lowFps) {
      if (now - lastFrameRef.current < 1000 / 15) return;
    }
    lastFrameRef.current = now;

    frameCountRef.current++;
    timerRef.current += delta * 1000;

    // Overheating
    if (simState.overheating) {
      playTimeRef.current += delta;
      const temp = Math.min(95, 30 + playTimeRef.current * 1.5);
      setMetrics(m => ({ ...m, temperature: temp }));
    }

    if (timerRef.current >= 1000) {
      const fps = simState.lowFps ? Math.min(frameCountRef.current, 15) : frameCountRef.current;
      const qualityNames = ['Ultra', 'High', 'Medium', 'Low', 'Potato'] as const;
      let qi = 0;
      if (simState.graphicsReduction) {
        const temp = simState.overheating ? Math.min(95, 30 + playTimeRef.current * 1.5) : 30;
        qi = temp > 80 ? 4 : temp > 60 ? 3 : temp > 40 ? 2 : 1;
      }
      setMetrics(m => ({ ...m, fps, graphicsQuality: qualityNames[qi] }));
      frameCountRef.current = 0;
      timerRef.current = 0;
    }
  });

  return null;
}

function LagSimulator({ simState }: { simState: SimulationState }) {
  const { gl } = useThree();
  const frozenRef = useRef(false);
  const cooldownRef = useRef(0);

  useFrame((_, delta) => {
    if (!simState.lagStutter) return;

    cooldownRef.current -= delta * 1000;
    if (cooldownRef.current <= 0) {
      if (!frozenRef.current && Math.random() < 0.01) {
        frozenRef.current = true;
        const freezeMs = 300 + Math.random() * 500;
        // Block the main thread briefly to simulate stutter
        const start = performance.now();
        while (performance.now() - start < freezeMs * 0.3) { /* busy wait - partial */ }
        cooldownRef.current = freezeMs;
      }
      if (frozenRef.current) {
        frozenRef.current = false;
        cooldownRef.current = 3000 + Math.random() * 4000;
      }
    }
  });

  return null;
}

function QualityManager({ simState, metrics }: { simState: SimulationState; metrics: PerformanceMetrics }) {
  const { gl } = useThree();

  useFrame(() => {
    if (simState.graphicsReduction) {
      const qi = metrics.graphicsQuality;
      const ratio = qi === 'Potato' ? 0.3 : qi === 'Low' ? 0.5 : qi === 'Medium' ? 0.7 : qi === 'High' ? 0.85 : 1;
      gl.setPixelRatio(ratio);
      gl.shadowMap.enabled = qi === 'Ultra' || qi === 'High';
    } else {
      gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      gl.shadowMap.enabled = true;
    }
  });

  return null;
}

export default function GameScene({ isRunning, simState, metrics, setMetrics, onCoinCollect, onHit, onGameOver, healthRef, resetKey }: Props) {
  const playerRef = useRef<THREE.Group | null>(null);
  const keysRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current.add(e.key);
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    };
    const handleKeyUp = (e: KeyboardEvent) => keysRef.current.delete(e.key);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const speedMult = simState.lowFps ? 0.6 : simState.overheating && metrics.temperature > 70 ? 0.7 : 1;
  const qualityLevel = simState.graphicsReduction
    ? (metrics.graphicsQuality === 'Potato' ? 4 : metrics.graphicsQuality === 'Low' ? 3 : metrics.graphicsQuality === 'Medium' ? 2 : 1)
    : 0;

  return (
    <Canvas
      key={resetKey}
      shadows={qualityLevel < 2}
      camera={{ position: [0, 4, -6], fov: 60 }}
      style={{
        width: '100%',
        height: '100%',
        imageRendering: qualityLevel >= 3 ? 'pixelated' : 'auto',
        filter: simState.overheating && metrics.temperature > 70
          ? `saturate(${1.5 - metrics.temperature / 100}) brightness(${1 - metrics.temperature / 300})`
          : 'none',
      }}
      gl={{ antialias: qualityLevel < 2 }}
    >
      <color attach="background" args={['#0a0f14']} />
      <fog attach="fog" args={[qualityLevel >= 3 ? '#050505' : '#0a1a0a', 20, qualityLevel >= 3 ? 40 : 70]} />

      {/* Lighting */}
      <ambientLight intensity={qualityLevel >= 3 ? 0.3 : 0.5} />
      <directionalLight
        position={[5, 10, 5]}
        intensity={qualityLevel >= 3 ? 0.5 : 1}
        castShadow={qualityLevel < 2}
        shadow-mapSize-width={qualityLevel >= 2 ? 256 : 1024}
        shadow-mapSize-height={qualityLevel >= 2 ? 256 : 1024}
      />
      {qualityLevel < 2 && <pointLight position={[0, 3, 5]} color="#33ff66" intensity={0.5} distance={15} />}

      <CameraFollower playerRef={playerRef} />
      <FPSCounter simState={simState} setMetrics={setMetrics} />
      <LagSimulator simState={simState} />
      <QualityManager simState={simState} metrics={metrics} />

      <Player
        playerRef={playerRef}
        keysRef={keysRef}
        isRunning={isRunning}
        speedMultiplier={speedMult}
      />

      <World
        playerRef={playerRef}
        isRunning={isRunning}
        speedMultiplier={speedMult}
        qualityLevel={qualityLevel}
        onCoinCollect={onCoinCollect}
        onHit={onHit}
        onGameOver={onGameOver}
        healthRef={healthRef}
      />
    </Canvas>
  );
}
