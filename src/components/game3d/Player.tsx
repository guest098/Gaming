import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface Props {
  playerRef: React.MutableRefObject<THREE.Group | null>;
  keysRef: React.MutableRefObject<Set<string>>;
  isRunning: boolean;
  speedMultiplier: number;
}

const LANE_WIDTH = 2.5;
const LANES = [-LANE_WIDTH, 0, LANE_WIDTH];
const MOVE_SPEED = 8;
const JUMP_FORCE = 8;
const GRAVITY = 20;

export default function Player({ playerRef, keysRef, isRunning, speedMultiplier }: Props) {
  const laneRef = useRef(1); // 0, 1, 2
  const targetXRef = useRef(0);
  const vyRef = useRef(0);
  const groundedRef = useRef(true);
  const lastKeyRef = useRef<Record<string, boolean>>({});
  const bobRef = useRef(0);

  useEffect(() => {
    laneRef.current = 1;
    targetXRef.current = 0;
    vyRef.current = 0;
    groundedRef.current = true;
  }, [isRunning]);

  useFrame((_, delta) => {
    if (!playerRef.current || !isRunning) return;
    const dt = Math.min(delta, 0.1) * speedMultiplier;
    const keys = keysRef.current;

    // Lane switching
    const leftDown = keys.has('ArrowLeft') || keys.has('a');
    const rightDown = keys.has('ArrowRight') || keys.has('d');
    const jumpDown = keys.has(' ') || keys.has('ArrowUp') || keys.has('w');

    if (leftDown && !lastKeyRef.current['left'] && laneRef.current > 0) {
      laneRef.current--;
      targetXRef.current = LANES[laneRef.current];
    }
    if (rightDown && !lastKeyRef.current['right'] && laneRef.current < 2) {
      laneRef.current++;
      targetXRef.current = LANES[laneRef.current];
    }
    if (jumpDown && !lastKeyRef.current['jump'] && groundedRef.current) {
      vyRef.current = JUMP_FORCE;
      groundedRef.current = false;
    }
    lastKeyRef.current = { left: leftDown, right: rightDown, jump: jumpDown };

    // Horizontal
    const pos = playerRef.current.position;
    pos.x += (targetXRef.current - pos.x) * MOVE_SPEED * dt;

    // Vertical
    vyRef.current -= GRAVITY * dt;
    pos.y += vyRef.current * dt;
    if (pos.y <= 0.5) {
      pos.y = 0.5;
      vyRef.current = 0;
      groundedRef.current = true;
    }

    // Running bob
    if (groundedRef.current) {
      bobRef.current += dt * 10;
      pos.y = 0.5 + Math.abs(Math.sin(bobRef.current)) * 0.05;
    }
  });

  return (
    <group ref={playerRef} position={[0, 0.5, 0]}>
      {/* Body */}
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[0.6, 0.8, 0.4]} />
        <meshStandardMaterial color="#5599ff" />
      </mesh>
      {/* Head */}
      <mesh position={[0, 0.6, 0]} castShadow>
        <boxGeometry args={[0.5, 0.5, 0.45]} />
        <meshStandardMaterial color="#ffcc66" />
      </mesh>
      {/* Eyes */}
      <mesh position={[-0.12, 0.65, 0.23]}>
        <boxGeometry args={[0.08, 0.08, 0.02]} />
        <meshBasicMaterial color="#111" />
      </mesh>
      <mesh position={[0.12, 0.65, 0.23]}>
        <boxGeometry args={[0.08, 0.08, 0.02]} />
        <meshBasicMaterial color="#111" />
      </mesh>
      {/* Legs */}
      <mesh position={[-0.15, -0.55, 0]} castShadow>
        <boxGeometry args={[0.2, 0.4, 0.25]} />
        <meshStandardMaterial color="#4477dd" />
      </mesh>
      <mesh position={[0.15, -0.55, 0]} castShadow>
        <boxGeometry args={[0.2, 0.4, 0.25]} />
        <meshStandardMaterial color="#4477dd" />
      </mesh>
    </group>
  );
}
