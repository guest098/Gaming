import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface Obstacle {
  id: number;
  x: number;
  z: number;
  type: 'box' | 'spike' | 'enemy';
  active: boolean;
}

interface Coin {
  id: number;
  x: number;
  z: number;
  collected: boolean;
}

interface Props {
  playerRef: React.MutableRefObject<THREE.Group | null>;
  isRunning: boolean;
  speedMultiplier: number;
  qualityLevel: number;
  onCoinCollect: () => void;
  onHit: () => void;
  onGameOver: () => void;
  healthRef: React.MutableRefObject<number>;
}

const LANE_WIDTH = 2.5;
const LANES = [-LANE_WIDTH, 0, LANE_WIDTH];
const SPEED = 12;
const SPAWN_DISTANCE = 80;
const DESPAWN_DISTANCE = -10;

let nextId = 0;

export default function World({ playerRef, isRunning, speedMultiplier, qualityLevel, onCoinCollect, onHit, onGameOver, healthRef }: Props) {
  const obstaclesRef = useRef<Obstacle[]>([]);
  const coinsRef = useRef<Coin[]>([]);
  const spawnTimerRef = useRef(0);
  const coinTimerRef = useRef(0);
  const meshGroupRef = useRef<THREE.Group>(null);
  const hitCooldownRef = useRef(0);
  const distanceRef = useRef(0);

  // Ground tiles
  const groundTiles = useMemo(() => {
    const tiles: { z: number }[] = [];
    for (let i = -2; i < 20; i++) {
      tiles.push({ z: i * 10 });
    }
    return tiles;
  }, []);

  useFrame((_, delta) => {
    if (!isRunning || !meshGroupRef.current) return;
    const dt = Math.min(delta, 0.1);
    const speed = SPEED * speedMultiplier;

    distanceRef.current += speed * dt;
    spawnTimerRef.current += speed * dt;
    coinTimerRef.current += speed * dt;
    hitCooldownRef.current -= dt;

    // Spawn obstacles
    if (spawnTimerRef.current > 8 + Math.random() * 5) {
      spawnTimerRef.current = 0;
      const lane = LANES[Math.floor(Math.random() * 3)];
      const types: Obstacle['type'][] = ['box', 'spike', 'enemy'];
      obstaclesRef.current.push({
        id: nextId++,
        x: lane,
        z: SPAWN_DISTANCE,
        type: types[Math.floor(Math.random() * types.length)],
        active: true,
      });
      // Sometimes spawn double
      if (Math.random() < 0.3) {
        const otherLanes = LANES.filter(l => l !== lane);
        obstaclesRef.current.push({
          id: nextId++,
          x: otherLanes[Math.floor(Math.random() * otherLanes.length)],
          z: SPAWN_DISTANCE + 2,
          type: types[Math.floor(Math.random() * types.length)],
          active: true,
        });
      }
    }

    // Spawn coins
    if (coinTimerRef.current > 4 + Math.random() * 3) {
      coinTimerRef.current = 0;
      const lane = LANES[Math.floor(Math.random() * 3)];
      for (let i = 0; i < 3; i++) {
        coinsRef.current.push({
          id: nextId++,
          x: lane,
          z: SPAWN_DISTANCE + i * 2,
          collected: false,
        });
      }
    }

    // Move and check collisions
    const playerPos = playerRef.current?.position;
    if (!playerPos) return;

    obstaclesRef.current.forEach(obs => {
      obs.z -= speed * dt;
      if (obs.active && Math.abs(obs.x - playerPos.x) < 1.2 && Math.abs(obs.z - playerPos.z) < 1 && playerPos.y < 1.5) {
        if (hitCooldownRef.current <= 0) {
          obs.active = false;
          hitCooldownRef.current = 1;
          healthRef.current -= 1;
          onHit();
          if (healthRef.current <= 0) onGameOver();
        }
      }
    });

    coinsRef.current.forEach(coin => {
      coin.z -= speed * dt;
      if (!coin.collected && Math.abs(coin.x - playerPos.x) < 1.2 && Math.abs(coin.z - playerPos.z) < 1.5 && Math.abs(playerPos.y - 1) < 1.5) {
        coin.collected = true;
        onCoinCollect();
      }
    });

    // Cleanup
    obstaclesRef.current = obstaclesRef.current.filter(o => o.z > DESPAWN_DISTANCE);
    coinsRef.current = coinsRef.current.filter(c => c.z > DESPAWN_DISTANCE && !c.collected);

    // Force re-render by updating group
    if (meshGroupRef.current) {
      meshGroupRef.current.userData.tick = (meshGroupRef.current.userData.tick || 0) + 1;
    }
  });

  return (
    <>
      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 30]} receiveShadow>
        <planeGeometry args={[12, 200]} />
        <meshStandardMaterial color="#1a2a1a" />
      </mesh>

      {/* Road lines */}
      {[-LANE_WIDTH - 1.2, -LANE_WIDTH + 1.2, LANE_WIDTH - 1.2, LANE_WIDTH + 1.2].map((x, i) => (
        <mesh key={`line-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.01, 30]}>
          <planeGeometry args={[0.05, 200]} />
          <meshBasicMaterial color="#33aa55" transparent opacity={0.3} />
        </mesh>
      ))}

      {/* Side walls */}
      <mesh position={[-6.5, 1, 30]}>
        <boxGeometry args={[0.3, 2, 200]} />
        <meshStandardMaterial color="#0a3a0a" transparent opacity={0.5} />
      </mesh>
      <mesh position={[6.5, 1, 30]}>
        <boxGeometry args={[0.3, 2, 200]} />
        <meshStandardMaterial color="#0a3a0a" transparent opacity={0.5} />
      </mesh>

      {/* Dynamic objects - rendered via group trick */}
      <DynamicObjects
        meshGroupRef={meshGroupRef}
        obstaclesRef={obstaclesRef}
        coinsRef={coinsRef}
        qualityLevel={qualityLevel}
      />
    </>
  );
}

function DynamicObjects({
  meshGroupRef,
  obstaclesRef,
  coinsRef,
  qualityLevel,
}: {
  meshGroupRef: React.RefObject<THREE.Group>;
  obstaclesRef: React.MutableRefObject<Obstacle[]>;
  coinsRef: React.MutableRefObject<Coin[]>;
  qualityLevel: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const tempObjs = useRef<THREE.Mesh[]>([]);
  const tempCoins = useRef<THREE.Mesh[]>([]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    // Clear children
    while (groupRef.current.children.length > 0) {
      groupRef.current.remove(groupRef.current.children[0]);
    }

    const geoDetail = qualityLevel >= 3 ? 4 : qualityLevel >= 2 ? 8 : 16;

    // Add obstacles
    obstaclesRef.current.forEach(obs => {
      if (!obs.active) return;
      const mesh = new THREE.Mesh();

      if (obs.type === 'box') {
        mesh.geometry = new THREE.BoxGeometry(1.2, 1.2, 1.2);
        mesh.material = new THREE.MeshStandardMaterial({ color: '#cc3333' });
      } else if (obs.type === 'spike') {
        mesh.geometry = new THREE.ConeGeometry(0.6, 1.5, geoDetail);
        mesh.material = new THREE.MeshStandardMaterial({ color: '#ff4444' });
      } else {
        mesh.geometry = new THREE.SphereGeometry(0.6, geoDetail, geoDetail);
        mesh.material = new THREE.MeshStandardMaterial({ color: '#aa44cc' });
      }

      mesh.position.set(obs.x, obs.type === 'spike' ? 0.75 : 0.6, obs.z);
      mesh.castShadow = qualityLevel < 2;
      groupRef.current!.add(mesh);
    });

    // Add coins
    const time = Date.now() * 0.003;
    coinsRef.current.forEach(coin => {
      if (coin.collected) return;
      const mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.3, qualityLevel >= 3 ? 0 : 1),
        new THREE.MeshStandardMaterial({ color: '#ffdd44', emissive: '#886600', emissiveIntensity: 0.5 })
      );
      mesh.position.set(coin.x, 1 + Math.sin(time + coin.id) * 0.2, coin.z);
      mesh.rotation.y = time + coin.id;
      mesh.castShadow = qualityLevel < 2;
      groupRef.current!.add(mesh);
    });
  });

  return <group ref={(r) => { (groupRef as any).current = r; (meshGroupRef as any).current = r; }} />;
}
