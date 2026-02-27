import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Text, RoundedBox, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function Penguin({ isMoving, speed, isFalling, timeLeft, timeLimit }: { isMoving: boolean, speed: number, isFalling: boolean, timeLeft: number | null, timeLimit: number }) {
  const group = useRef<THREE.Group>(null);
  const leftFlipper = useRef<THREE.Mesh>(null);
  const rightFlipper = useRef<THREE.Mesh>(null);
  const leftFoot = useRef<THREE.Mesh>(null);
  const rightFoot = useRef<THREE.Mesh>(null);
  
  const fallVelocity = useRef(new THREE.Vector3());
  const fallRotation = useRef(new THREE.Vector3());
  
  useEffect(() => {
    // Launch upwards and backwards with some random spin
    fallVelocity.current.set((Math.random() - 0.5) * 15, 20, Math.random() * 10 + 5);
    fallRotation.current.set(Math.random() * 10, Math.random() * 10, Math.random() * 10);
  }, []);
  
  useFrame((state, delta) => {
    if (group.current) {
      const time = state.clock.getElapsedTime();
      
      if (isFalling) {
        group.current.position.add(fallVelocity.current.clone().multiplyScalar(delta));
        fallVelocity.current.y -= 50 * delta; // Gravity
        
        group.current.rotation.x += fallRotation.current.x * delta;
        group.current.rotation.y += fallRotation.current.y * delta;
        group.current.rotation.z += fallRotation.current.z * delta;
        return;
      }

      let shakeX = 0;
      if (timeLeft !== null && timeLeft < timeLimit * 0.5) {
        const intensity = 1 - (timeLeft / (timeLimit * 0.5));
        shakeX = (Math.random() - 0.5) * 0.2 * intensity;
      }
      
      if (isMoving) {
        // Waddling animation based on speed
        const walkCycle = time * speed * 4;
        group.current.rotation.z = Math.sin(walkCycle) * 0.15;
        group.current.position.y = Math.abs(Math.sin(walkCycle)) * 0.5;
        group.current.position.x = shakeX;

        if (leftFlipper.current && rightFlipper.current) {
          leftFlipper.current.rotation.z = 0.5 + Math.sin(walkCycle) * 0.5;
          rightFlipper.current.rotation.z = -0.5 - Math.sin(walkCycle) * 0.5;
        }
        if (leftFoot.current && rightFoot.current) {
          leftFoot.current.position.y = 0.05 + Math.max(0, Math.sin(walkCycle)) * 0.2;
          rightFoot.current.position.y = 0.05 + Math.max(0, -Math.sin(walkCycle)) * 0.2;
        }
      } else {
        // Idle animation
        group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, 0, 0.1);
        group.current.position.y = THREE.MathUtils.lerp(group.current.position.y, 0, 0.1);
        group.current.position.x = shakeX;
        
        const scaleY = 1 + Math.sin(time * 4) * 0.03;
        group.current.scale.set(1, scaleY, 1);

        if (leftFlipper.current && rightFlipper.current) {
          leftFlipper.current.rotation.z = THREE.MathUtils.lerp(leftFlipper.current.rotation.z, 0.5, 0.1);
          rightFlipper.current.rotation.z = THREE.MathUtils.lerp(rightFlipper.current.rotation.z, -0.5, 0.1);
        }
        if (leftFoot.current && rightFoot.current) {
          leftFoot.current.position.y = THREE.MathUtils.lerp(leftFoot.current.position.y, 0.05, 0.1);
          rightFoot.current.position.y = THREE.MathUtils.lerp(rightFoot.current.position.y, 0.05, 0.1);
        }
      }
    }
  });

  return (
    <group ref={group}>
      <group rotation={[0, Math.PI, 0]}>
        {/* Body */}
        <mesh position={[0, 0.4, 0]} scale={[1, 0.9, 0.9]}>
          <sphereGeometry args={[0.45, 32, 32]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
        </mesh>
        {/* Head */}
        <mesh position={[0, 0.85, 0]} scale={[1, 0.9, 0.9]}>
          <sphereGeometry args={[0.35, 32, 32]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
        </mesh>
        
        {/* Belly */}
        <mesh position={[0, 0.35, 0.08]} scale={[0.9, 0.85, 0.9]}>
          <sphereGeometry args={[0.4, 32, 32]} />
          <meshStandardMaterial color="#ffffff" roughness={0.9} />
        </mesh>
        {/* Face White Area */}
        <mesh position={[0, 0.82, 0.08]} scale={[0.9, 0.85, 0.9]}>
          <sphereGeometry args={[0.31, 32, 32]} />
          <meshStandardMaterial color="#ffffff" roughness={0.9} />
        </mesh>

        {/* Eyes */}
        <group position={[-0.12, 0.9, 0.35]}>
          <mesh>
            <sphereGeometry args={[0.05, 16, 16]} />
            <meshStandardMaterial color="#000000" />
          </mesh>
          <mesh position={[0.015, 0.015, 0.04]}>
            <sphereGeometry args={[0.015, 8, 8]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        </group>
        <group position={[0.12, 0.9, 0.35]}>
          <mesh>
            <sphereGeometry args={[0.05, 16, 16]} />
            <meshStandardMaterial color="#000000" />
          </mesh>
          <mesh position={[0.015, 0.015, 0.04]}>
            <sphereGeometry args={[0.015, 8, 8]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        </group>

        {/* Blush */}
        <mesh position={[-0.2, 0.82, 0.32]}>
          <sphereGeometry args={[0.04, 16, 16]} />
          <meshStandardMaterial color="#ff9999" opacity={0.6} transparent />
        </mesh>
        <mesh position={[0.2, 0.82, 0.32]}>
          <sphereGeometry args={[0.04, 16, 16]} />
          <meshStandardMaterial color="#ff9999" opacity={0.6} transparent />
        </mesh>

        {/* Beak */}
        <mesh position={[0, 0.82, 0.4]} rotation={[Math.PI / 2 + 0.2, 0, 0]}>
          <coneGeometry args={[0.06, 0.12, 16]} />
          <meshStandardMaterial color="#fbbf24" />
        </mesh>

        {/* Flippers */}
        <mesh ref={leftFlipper} position={[-0.4, 0.45, 0]} rotation={[0, 0, 0.5]} scale={[1, 2.5, 0.5]}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial color="#1a1a1a" />
        </mesh>
        <mesh ref={rightFlipper} position={[0.4, 0.45, 0]} rotation={[0, 0, -0.5]} scale={[1, 2.5, 0.5]}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial color="#1a1a1a" />
        </mesh>

        {/* Feet */}
        <mesh ref={leftFoot} position={[-0.15, 0.05, 0.15]} rotation={[0, -0.2, 0]} scale={[1, 0.5, 1.5]}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial color="#fbbf24" />
        </mesh>
        <mesh ref={rightFoot} position={[0.15, 0.05, 0.15]} rotation={[0, 0.2, 0]} scale={[1, 0.5, 1.5]}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial color="#fbbf24" />
        </mesh>
      </group>
    </group>
  );
}

const ENV_TYPES = ['bridge', 'forest', 'jungle', 'river', 'snow'];
const CHUNK_SIZE = 80;

function Chunk({ index }: { index: number }) {
  const type = ENV_TYPES[index % ENV_TYPES.length];
  const startZ = -index * CHUNK_SIZE;
  const centerZ = startZ - CHUNK_SIZE / 2;

  const props = useMemo(() => {
    const items = [];
    for(let i=0; i<30; i++) {
       const zOffset = (Math.sin(index * 100 + i) * 0.5 + 0.5) * CHUNK_SIZE;
       const z = startZ - zOffset;
       const side = Math.sin(index * 200 + i) > 0 ? 1 : -1;
       const x = side * (3 + Math.abs(Math.sin(index * 300 + i)) * 8);
       const scale = 0.5 + Math.abs(Math.sin(index * 400 + i)) * 1.5;
       items.push({ x, z, scale, side });
    }
    return items;
  }, [index, startZ]);

  return (
    <group>
      {type === 'bridge' && (
        <>
          <mesh position={[0, -2, centerZ]} rotation={[-Math.PI/2, 0, 0]}>
            <planeGeometry args={[150, CHUNK_SIZE]} />
            <meshStandardMaterial color="#0ea5e9" roughness={0.1} metalness={0.1} />
          </mesh>
          <mesh position={[0, -0.5, centerZ]}>
            <boxGeometry args={[5, 0.4, CHUNK_SIZE]} />
            <meshStandardMaterial color="#8B4513" roughness={0.9} />
          </mesh>
          {props.map((p, i) => (
            <group key={i} position={[p.side * 2.3, -0.3, p.z]}>
              <mesh position={[0, 0.5, 0]}>
                <boxGeometry args={[0.3, 1.5, 0.3]} />
                <meshStandardMaterial color="#5c2e0e" />
              </mesh>
            </group>
          ))}
        </>
      )}

      {type === 'forest' && (
        <>
          <mesh position={[0, -0.6, centerZ]} rotation={[-Math.PI/2, 0, 0]}>
            <planeGeometry args={[150, CHUNK_SIZE]} />
            <meshStandardMaterial color="#4ade80" roughness={1} />
          </mesh>
          <mesh position={[0, -0.45, centerZ]}>
            <boxGeometry args={[5, 0.1, CHUNK_SIZE]} />
            <meshStandardMaterial color="#a3e635" roughness={1} />
          </mesh>
          {props.map((p, i) => (
            <group key={i} position={[p.x, 0, p.z]} scale={[p.scale, p.scale, p.scale]}>
              <mesh position={[0, 0.5, 0]}>
                <cylinderGeometry args={[0.2, 0.3, 1]} />
                <meshStandardMaterial color="#78350f" />
              </mesh>
              <mesh position={[0, 1.5, 0]}>
                <coneGeometry args={[1.5, 2.5, 8]} />
                <meshStandardMaterial color="#166534" />
              </mesh>
            </group>
          ))}
        </>
      )}

      {type === 'jungle' && (
        <>
          <mesh position={[0, -0.6, centerZ]} rotation={[-Math.PI/2, 0, 0]}>
            <planeGeometry args={[150, CHUNK_SIZE]} />
            <meshStandardMaterial color="#14532d" roughness={1} />
          </mesh>
          <mesh position={[0, -0.45, centerZ]}>
            <boxGeometry args={[5, 0.1, CHUNK_SIZE]} />
            <meshStandardMaterial color="#78350f" roughness={1} />
          </mesh>
          {props.map((p, i) => (
            <group key={i} position={[p.x, 0, p.z]} scale={[p.scale, p.scale, p.scale]}>
              <mesh position={[0, 0.5, 0]}>
                <sphereGeometry args={[1.2, 16, 16]} />
                <meshStandardMaterial color="#15803d" />
              </mesh>
              <mesh position={[0.5, 1, 0.5]}>
                <sphereGeometry args={[0.8, 16, 16]} />
                <meshStandardMaterial color="#166534" />
              </mesh>
            </group>
          ))}
        </>
      )}

      {type === 'river' && (
        <>
          <mesh position={[0, -0.6, centerZ]} rotation={[-Math.PI/2, 0, 0]}>
            <planeGeometry args={[150, CHUNK_SIZE]} />
            <meshStandardMaterial color="#fef08a" roughness={1} />
          </mesh>
          <mesh position={[0, -0.5, centerZ]}>
            <boxGeometry args={[5, 0.2, CHUNK_SIZE]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.2} metalness={0.8} />
          </mesh>
          {props.map((p, i) => (
            <group key={i} position={[p.x, -0.4, p.z]} scale={[p.scale, p.scale, p.scale]}>
              <mesh rotation={[-Math.PI/2, 0, 0]}>
                <cylinderGeometry args={[0.8, 0.8, 0.1, 16]} />
                <meshStandardMaterial color="#4ade80" />
              </mesh>
              {i % 3 === 0 && (
                <mesh position={[0, 0.2, 0]}>
                  <sphereGeometry args={[0.2, 8, 8]} />
                  <meshStandardMaterial color="#ec4899" />
                </mesh>
              )}
            </group>
          ))}
        </>
      )}

      {type === 'snow' && (
        <>
          <mesh position={[0, -0.6, centerZ]} rotation={[-Math.PI/2, 0, 0]}>
            <planeGeometry args={[150, CHUNK_SIZE]} />
            <meshStandardMaterial color="#ffffff" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.45, centerZ]}>
            <boxGeometry args={[5, 0.1, CHUNK_SIZE]} />
            <meshStandardMaterial color="#e0f2fe" roughness={0.5} />
          </mesh>
          {props.map((p, i) => (
            <group key={i} position={[p.x, 0, p.z]} scale={[p.scale, p.scale, p.scale]}>
              <mesh position={[0, 0.5, 0]}>
                <sphereGeometry args={[0.8, 16, 16]} />
                <meshStandardMaterial color="#ffffff" />
              </mesh>
              <mesh position={[0, 1.5, 0]}>
                <sphereGeometry args={[0.5, 16, 16]} />
                <meshStandardMaterial color="#ffffff" />
              </mesh>
              <mesh position={[0, 2.2, 0]}>
                <sphereGeometry args={[0.3, 16, 16]} />
                <meshStandardMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}
        </>
      )}
    </group>
  );
}

function DisintegratingFloor({ position }: { position: THREE.Vector3 }) {
  const group = useRef<THREE.Group>(null);
  const particles = useMemo(() => {
    return Array.from({ length: 20 }).map(() => ({
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 5,
        -Math.random() * 5 - 2,
        (Math.random() - 0.5) * 5
      ),
      x: (Math.random() - 0.5) * 4,
      z: (Math.random() - 0.5) * 4,
      rotationSpeed: (Math.random() - 0.5) * 10
    }));
  }, []);

  useFrame((state, delta) => {
    if (group.current) {
      group.current.children.forEach((child, i) => {
        const p = particles[i];
        child.position.add(p.velocity.clone().multiplyScalar(delta));
        p.velocity.y -= 15 * delta; // gravity
        child.rotation.x += p.rotationSpeed * delta;
        child.rotation.z += p.rotationSpeed * delta;
      });
    }
  });

  return (
    <group position={position} ref={group}>
      {particles.map((p, i) => (
        <mesh key={i} position={[p.x, 0, p.z]}>
          <boxGeometry args={[0.8, 0.4, 0.8]} />
          <meshStandardMaterial color="#8B4513" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function BigExplosion({ position }: { position: THREE.Vector3 }) {
  const group = useRef<THREE.Group>(null);
  const particles = useMemo(() => {
    return Array.from({ length: 40 }).map(() => ({
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 30,
        Math.random() * 25 + 10,
        (Math.random() - 0.5) * 30
      ),
      color: ['#ef4444', '#f97316', '#f59e0b', '#ffffff', '#fbbf24'][Math.floor(Math.random() * 5)]
    }));
  }, []);

  useFrame((state, delta) => {
    if (group.current) {
      group.current.children.forEach((child, i) => {
        const p = particles[i];
        child.position.add(p.velocity.clone().multiplyScalar(delta));
        p.velocity.y -= 50 * delta; // gravity
        child.scale.multiplyScalar(0.92); // shrink
      });
    }
  });

  return (
    <group position={position} ref={group}>
      {particles.map((p, i) => (
        <mesh key={i}>
          <boxGeometry args={[0.8, 0.8, 0.8]} />
          <meshStandardMaterial color={p.color} emissive={p.color} emissiveIntensity={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function Explosion({ position }: { position: THREE.Vector3 }) {
  const group = useRef<THREE.Group>(null);
  const particles = useMemo(() => {
    return Array.from({ length: 25 }).map(() => ({
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 15,
        Math.random() * 15 + 5,
        (Math.random() - 0.5) * 15
      ),
      color: ['#ef4444', '#f59e0b', '#3b82f6', '#10b981', '#ec4899', '#8b5cf6'][Math.floor(Math.random() * 6)]
    }));
  }, []);

  useFrame((state, delta) => {
    if (group.current) {
      group.current.children.forEach((child, i) => {
        const p = particles[i];
        child.position.add(p.velocity.clone().multiplyScalar(delta));
        p.velocity.y -= 30 * delta; // gravity
        child.scale.multiplyScalar(0.9); // shrink
      });
    }
  });

  return (
    <group position={position} ref={group}>
      {particles.map((p, i) => (
        <mesh key={i}>
          <boxGeometry args={[0.4, 0.4, 0.4]} />
          <meshStandardMaterial color={p.color} emissive={p.color} emissiveIntensity={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function LetterBlock({ letter, position, isTarget, isExploding }: { letter: string, position: THREE.Vector3, isTarget: boolean, isExploding: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    if (isTarget && !isExploding && ref.current && materialRef.current) {
      const time = state.clock.getElapsedTime();
      const scale = 1 + Math.sin(time * 8) * 0.08;
      ref.current.scale.set(scale, scale, scale);
      materialRef.current.emissiveIntensity = 0.6 + Math.sin(time * 8) * 0.4;
    } else if (ref.current && materialRef.current) {
      ref.current.scale.set(1, 1, 1);
      materialRef.current.emissiveIntensity = 0;
    }
  });

  if (isExploding) {
    return <Explosion position={position} />;
  }

  const colors = [
    '#ef4444', '#f97316', '#f59e0b', '#10b981', 
    '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'
  ];
  const color = colors[letter.charCodeAt(0) % colors.length];

  return (
    <group position={[position.x, position.y + 0.5, position.z]} ref={ref}>
      <RoundedBox args={[1.8, 1.8, 1.8]} radius={0.15} smoothness={4}>
        <meshStandardMaterial ref={materialRef} color={color} emissive={color} emissiveIntensity={0} roughness={0.2} metalness={0.1} />
      </RoundedBox>
      <Text
        position={[0, 0, 0.91]}
        fontSize={1.2}
        color="white"
        fontWeight="bold"
        anchorX="center"
        anchorY="middle"
      >
        {letter}
      </Text>
      <Text
        position={[0, 0.91, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={1.2}
        color="white"
        fontWeight="bold"
        anchorX="center"
        anchorY="middle"
      >
        {letter}
      </Text>
    </group>
  );
}

interface BlockData {
  id: number;
  letter: string;
  z: number;
  exploded: boolean;
}

function GameScene({ 
  blocks, 
  penguinZ, 
  isMoving, 
  speed,
  targetBlockId,
  explodingBlockId,
  isGameOver,
  timeLeft,
  timeLimit
}: { 
  blocks: BlockData[], 
  penguinZ: number, 
  isMoving: boolean, 
  speed: number,
  targetBlockId: number | null,
  explodingBlockId: number | null,
  isGameOver: boolean,
  timeLeft: number | null,
  timeLimit: number
}) {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);

  useFrame((state) => {
    // Camera follows penguin
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, 0, 0.1);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, 4, 0.1);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, penguinZ + 6, 0.1);
    state.camera.lookAt(0, 0, penguinZ - 4);
  });

  const currentChunk = Math.floor(Math.abs(penguinZ) / CHUNK_SIZE);
  const chunks = [currentChunk - 1, currentChunk, currentChunk + 1, currentChunk + 2].filter(c => c >= 0);

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[10, 20, 10]} intensity={1.2} castShadow />
      <Environment preset="city" />
      
      {chunks.map(c => <Chunk key={c} index={c} />)}

      <group position={[0, 0, penguinZ]}>
        <Penguin isMoving={isMoving} speed={speed} isFalling={isGameOver} timeLeft={timeLeft} timeLimit={timeLimit} />
      </group>

      {isGameOver && <BigExplosion position={new THREE.Vector3(0, 0, penguinZ)} />}
      {isGameOver && <DisintegratingFloor position={new THREE.Vector3(0, -0.5, penguinZ)} />}

      {blocks.map((block) => (
        !block.exploded && (
          <LetterBlock 
            key={block.id}
            letter={block.letter}
            position={new THREE.Vector3(0, 0, block.z)}
            isTarget={block.id === targetBlockId}
            isExploding={block.id === explodingBlockId}
          />
        )
      ))}
      
      {/* Render explosions for recently exploded blocks */}
      {blocks.filter(b => b.exploded && b.id === explodingBlockId).map((block) => (
        <Explosion key={`exp-${block.id}`} position={new THREE.Vector3(0, 0.5, block.z)} />
      ))}
    </>
  );
}

type GameMode = 'menu' | 'free_run' | 'time_trial';

export default function App() {
  const [gameMode, setGameMode] = useState<GameMode>('menu');
  const [isGameOver, setIsGameOver] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [blocks, setBlocks] = useState<BlockData[]>([]);
  const [penguinZ, setPenguinZ] = useState(0);
  const [score, setScore] = useState(0);
  const [explodingBlockId, setExplodingBlockId] = useState<number | null>(null);
  
  const audioCtxRef = useRef<AudioContext | null>(null);
  const requestRef = useRef<number>(null);
  const lastTimeRef = useRef<number>(null);

  // Game constants
  const BLOCK_SPACING = -8;
  const STOP_DISTANCE = 1.5;
  const INITIAL_SPEED = 4;
  const SPEED_INCREMENT = 0.2;

  const currentSpeed = INITIAL_SPEED + score * SPEED_INCREMENT;
  const timeLimit = Math.max(1.5, 5.0 - score * 0.15);

  const startGame = (mode: GameMode) => {
    setGameMode(mode);
    setScore(0);
    setPenguinZ(0);
    setIsGameOver(false);
    setTimeLeft(null);
    setExplodingBlockId(null);
    
    const initialBlocks: BlockData[] = [];
    for (let i = 0; i < 10; i++) {
      initialBlocks.push({
        id: i,
        letter: ALPHABET[Math.floor(Math.random() * ALPHABET.length)],
        z: (i + 1) * BLOCK_SPACING,
        exploded: false,
      });
    }
    setBlocks(initialBlocks);
  };

  const targetBlock = blocks.find(b => !b.exploded);
  const isBlocked = targetBlock ? (penguinZ - targetBlock.z) <= STOP_DISTANCE : false;
  const isMoving = !isBlocked && !explodingBlockId && !isGameOver;

  const playSound = useCallback(() => {
    try {
      if (!audioCtxRef.current) {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContext) return;
        audioCtxRef.current = new AudioContext();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.15);
      
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Game loop for penguin movement
  const update = useCallback((time: number) => {
    if (lastTimeRef.current != null && gameMode !== 'menu') {
      const deltaTime = (time - lastTimeRef.current) / 1000;
      
      if (isMoving && !isGameOver) {
        setPenguinZ(prev => prev - currentSpeed * deltaTime);
      }

      if (gameMode === 'time_trial' && isBlocked && !explodingBlockId && !isGameOver) {
        setTimeLeft(prev => {
          const newTime = (prev === null ? timeLimit : prev) - deltaTime;
          if (newTime <= 0) {
            setIsGameOver(true);
            return 0;
          }
          return newTime;
        });
      } else if (!isBlocked) {
        setTimeLeft(null);
      }
    }
    lastTimeRef.current = time;
    requestRef.current = requestAnimationFrame(update);
  }, [isMoving, currentSpeed, gameMode, isBlocked, explodingBlockId, isGameOver, timeLimit]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(update);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [update]);

  // Handle keyboard input
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (gameMode === 'menu' || isGameOver) return;
    const key = e.key.toUpperCase();
    
    if (isBlocked && targetBlock && key === targetBlock.letter && !explodingBlockId) {
      playSound();
      setExplodingBlockId(targetBlock.id);
      setTimeLeft(null);
      
      setTimeout(() => {
        setBlocks(prev => {
          const newBlocks = prev.map(b => b.id === targetBlock.id ? { ...b, exploded: true } : b);
          
          // Add a new block at the end
          const lastBlockZ = newBlocks[newBlocks.length - 1].z;
          newBlocks.push({
            id: newBlocks[newBlocks.length - 1].id + 1,
            letter: ALPHABET[Math.floor(Math.random() * ALPHABET.length)],
            z: lastBlockZ + BLOCK_SPACING,
            exploded: false,
          });
          
          return newBlocks;
        });
        setExplodingBlockId(null);
        setScore(s => s + 1);
      }, 400); // Explosion duration
    }
  }, [isBlocked, targetBlock, explodingBlockId, playSound, gameMode, isGameOver]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  if (gameMode === 'menu') {
    return (
      <div className="w-full h-screen bg-[#e0f7fa] flex flex-col items-center justify-center select-none font-sans">
        <h1 className="text-5xl md:text-7xl font-black text-cyan-600 drop-shadow-md tracking-widest mb-12">
          PENGUIN RUN
        </h1>
        <div className="flex flex-col gap-6">
          <button 
            onClick={() => startGame('free_run')}
            className="px-8 py-4 bg-green-500 hover:bg-green-600 text-white text-2xl font-bold rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95"
          >
            Free Run
          </button>
          <button 
            onClick={() => startGame('time_trial')}
            className="px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white text-2xl font-bold rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95"
          >
            Time Trial
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen bg-[#e0f7fa] relative select-none overflow-hidden">
      <div className="absolute top-4 md:top-8 left-0 w-full text-center z-10 pointer-events-none flex flex-col items-center">
        <h1 className="text-4xl md:text-6xl font-black text-cyan-600 drop-shadow-md tracking-widest">
          PENGUIN RUN
        </h1>
        <div className="flex gap-4 mt-2 md:mt-4">
          <p className="text-lg md:text-2xl font-bold text-cyan-700 bg-white/80 inline-block px-6 py-2 rounded-full shadow-sm">
            Score: {score}
          </p>
          <p className="text-lg md:text-2xl font-bold text-cyan-700 bg-white/80 inline-block px-6 py-2 rounded-full shadow-sm">
            Speed: {currentSpeed.toFixed(1)}x
          </p>
          {gameMode === 'time_trial' && (
            <p className={`text-lg md:text-2xl font-bold bg-white/80 inline-block px-6 py-2 rounded-full shadow-sm ${timeLeft !== null && timeLeft < timeLimit * 0.5 ? 'text-red-500 animate-pulse' : 'text-orange-500'}`}>
              Time: {timeLeft !== null ? timeLeft.toFixed(1) : timeLimit.toFixed(1)}s
            </p>
          )}
        </div>
        {isBlocked && !isGameOver && (
          <p className="text-xl md:text-3xl font-black text-red-500 mt-8 bg-white/90 inline-block px-8 py-3 rounded-full shadow-lg animate-bounce">
            Press {targetBlock?.letter}!
          </p>
        )}
        {isGameOver && (
          <div className="mt-8 flex flex-col items-center pointer-events-auto">
            <p className="text-3xl md:text-5xl font-black text-red-600 bg-white/90 inline-block px-8 py-4 rounded-3xl shadow-lg mb-6">
              GAME OVER!
            </p>
            <button 
              onClick={() => setGameMode('menu')}
              className="px-8 py-3 bg-cyan-500 hover:bg-cyan-600 text-white text-xl font-bold rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95"
            >
              Back to Menu
            </button>
          </div>
        )}
      </div>

      <Canvas shadows>
        <GameScene 
          blocks={blocks}
          penguinZ={penguinZ}
          isMoving={isMoving}
          speed={currentSpeed}
          targetBlockId={targetBlock?.id ?? null}
          explodingBlockId={explodingBlockId}
          isGameOver={isGameOver}
          timeLeft={timeLeft}
          timeLimit={timeLimit}
        />
      </Canvas>
    </div>
  );
}
