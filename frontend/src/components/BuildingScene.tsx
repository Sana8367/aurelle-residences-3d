"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { FLOOR_LEVELS, type Apartment, type FloorLevel } from "@/data/residences";

export type TimeOfDay = "day" | "sunset" | "night";
export type SceneMode = "hero" | "floor";

interface BuildingSceneProps {
  timeOfDay: TimeOfDay;
  sceneMode: SceneMode;
  selectedLevel: number;
  hoveredLevel: number | null;
  selectedApartmentId: string | null;
  hoveredApartmentId: string | null;
  paused?: boolean;
  onSelectLevel: (level: number, tower?: "West Tower" | "East Tower") => void;
  onHoverLevel: (level: number | null) => void;
  onSelectApartment: (apt: Apartment) => void;
  onHoverApartment: (aptId: string | null) => void;
  onSceneReady?: () => void;
  resetTrigger: number;
}

const FLOOR_HEIGHT = 0.72;
const PODIUM_TOP_Y = 1.55;
const WEST_POS: [number, number, number] = [-3.35, 0, 0.45];
const EAST_POS: [number, number, number] = [3.35, 0, -0.45];
const WEST_ROT_Y = 0.09;
const EAST_ROT_Y = -0.07;
const TOWER_W = 4.2;
const TOWER_D = 3.2;

function levelToY(level: number): number {
  return PODIUM_TOP_Y + (level - 3) * FLOOR_HEIGHT;
}

const SKY_PALETTES: Record<
  TimeOfDay,
  {
    top: string;
    horizon: string;
    fog: string;
    sunColor: string;
    sunIntensity: number;
    sunPos: [number, number, number];
    ambientColor: string;
    ambientIntensity: number;
    hemiSky: string;
    hemiGround: string;
    waterColor: string;
    interiorGlow: number;
  }
> = {
  day: {
    top: "#5a89b5",
    horizon: "#e4edf4",
    fog: "#d8e4ee",
    sunColor: "#fff8eb",
    sunIntensity: 2.5,
    sunPos: [18, 24, 16],
    ambientColor: "#dbe9f6",
    ambientIntensity: 0.7,
    hemiSky: "#cfe3f7",
    hemiGround: "#73685a",
    waterColor: "#1b4a60",
    interiorGlow: 0.15,
  },
  sunset: {
    top: "#1e1a2e",
    horizon: "#e58c56",
    fog: "#7b4e48",
    sunColor: "#ffad66",
    sunIntensity: 2.8,
    sunPos: [-24, 9, 18],
    ambientColor: "#8c6158",
    ambientIntensity: 0.55,
    hemiSky: "#f29b6b",
    hemiGround: "#2e241f",
    waterColor: "#182d3d",
    interiorGlow: 0.72,
  },
  night: {
    top: "#060913",
    horizon: "#162238",
    fog: "#0b111e",
    sunColor: "#88a9db",
    sunIntensity: 1.05,
    sunPos: [15, 20, -14],
    ambientColor: "#1a2840",
    ambientIntensity: 0.42,
    hemiSky: "#2a4168",
    hemiGround: "#14110f",
    waterColor: "#0a1624",
    interiorGlow: 1.35,
  },
};

function SkyDome({ timeOfDay }: { timeOfDay: TimeOfDay }) {
  const palette = SKY_PALETTES[timeOfDay];
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color(palette.top) },
        uHorizon: { value: new THREE.Color(palette.horizon) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uHorizon;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          float t = smoothstep(-0.08, 0.58, h);
          vec3 col = mix(uHorizon, uTop, t);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  useEffect(() => {
    material.uniforms.uTop.value.set(palette.top);
    material.uniforms.uHorizon.value.set(palette.horizon);
  }, [palette.top, palette.horizon, material]);

  useEffect(() => {
    return () => material.dispose();
  }, [material]);

  return (
    <mesh material={material}>
      <sphereGeometry args={[90, 32, 24]} />
    </mesh>
  );
}

function HarborWater({ color, timeOfDay }: { color: string; timeOfDay: TimeOfDay }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    if (matRef.current) {
      const t = clock.getElapsedTime();
      matRef.current.roughness = 0.14 + Math.sin(t * 0.7) * 0.025;
    }
  });

  return (
    <group>
      {/* Main Harbor Basin */}
      <mesh
        ref={meshRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.35, 11]}
        receiveShadow
      >
        <planeGeometry args={[160, 90]} />
        <meshStandardMaterial
          ref={matRef}
          color={color}
          roughness={0.15}
          metalness={0.78}
          envMapIntensity={timeOfDay === "day" ? 1.15 : 0.85}
        />
      </mesh>
      {/* Coastal Backdrop Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.36, -34]} receiveShadow>
        <planeGeometry args={[160, 70]} />
        <meshStandardMaterial color="#1a1815" roughness={0.95} metalness={0.05} />
      </mesh>
    </group>
  );
}

function LandscapeTree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.35, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.065, 0.7, 6]} />
        <meshStandardMaterial color="#4a3c30" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.9, 0]} castShadow>
        <coneGeometry args={[0.32, 1.1, 8]} />
        <meshStandardMaterial color="#2f4733" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.28, 0]} castShadow>
        <coneGeometry args={[0.21, 0.75, 8]} />
        <meshStandardMaterial color="#39543d" roughness={0.85} />
      </mesh>
    </group>
  );
}

function PodiumAndSite({ timeOfDay }: { timeOfDay: TimeOfDay }) {
  const glowIntensity = timeOfDay === "day" ? 0.15 : timeOfDay === "sunset" ? 0.9 : 1.5;

  const trees: Array<{ pos: [number, number, number]; scale: number }> = [
    { pos: [-6.4, 0.25, 3.6], scale: 1.05 },
    { pos: [-5.8, 0.25, 4.4], scale: 0.85 },
    { pos: [6.4, 0.25, 3.5], scale: 1.0 },
    { pos: [5.7, 0.25, 4.3], scale: 0.88 },
    { pos: [-6.5, 0.25, -2.8], scale: 1.1 },
    { pos: [6.6, 0.25, -2.7], scale: 1.05 },
    // Podium rooftop garden trees
    { pos: [-0.8, PODIUM_TOP_Y + 0.05, 1.85], scale: 0.68 },
    { pos: [0.8, PODIUM_TOP_Y + 0.05, 1.85], scale: 0.72 },
    { pos: [-0.9, PODIUM_TOP_Y + 0.05, -1.85], scale: 0.75 },
    { pos: [0.9, PODIUM_TOP_Y + 0.05, -1.85], scale: 0.65 },
  ];

  const bollards: Array<[number, number, number]> = [
    [-5.2, 0.3, 5.2],
    [-2.6, 0.3, 5.2],
    [0, 0.3, 5.2],
    [2.6, 0.3, 5.2],
    [5.2, 0.3, 5.2],
  ];

  return (
    <group>
      {/* Main Travertine Waterfront Plaza */}
      <mesh position={[0, -0.05, 0.5]} receiveShadow castShadow>
        <boxGeometry args={[16.8, 0.6, 12.2]} />
        <meshStandardMaterial color="#b9aa95" roughness={0.78} metalness={0.05} />
      </mesh>

      {/* Stepped Seawall Promenade */}
      <mesh position={[0, -0.22, 6.9]} receiveShadow>
        <boxGeometry args={[17.4, 0.26, 1.8]} />
        <meshStandardMaterial color="#8f8270" roughness={0.82} />
      </mesh>

      {/* Podium Architectural Base (Levels 01–02) */}
      <mesh position={[0, 0.82, 0]} castShadow receiveShadow>
        <boxGeometry args={[12.8, 1.38, 5.2]} />
        <meshStandardMaterial color="#d8cbb8" roughness={0.62} metalness={0.08} />
      </mesh>

      {/* Podium Curtain Wall Lobby Glass */}
      <mesh position={[0, 0.78, 0]} castShadow>
        <boxGeometry args={[12.45, 1.12, 5.28]} />
        <meshStandardMaterial
          color="#23323b"
          roughness={0.14}
          metalness={0.82}
          emissive="#f0b66b"
          emissiveIntensity={glowIntensity * 0.45}
        />
      </mesh>

      {/* Bronze Entrance Marquee Canopy */}
      <mesh position={[0, 1.05, 2.95]} castShadow>
        <boxGeometry args={[3.4, 0.1, 1.35]} />
        <meshStandardMaterial color="#7d613b" roughness={0.35} metalness={0.78} />
      </mesh>

      {/* Central Reflection Pool on Plaza */}
      <mesh position={[0, 0.27, 4.1]} receiveShadow>
        <boxGeometry args={[4.6, 0.06, 1.85]} />
        <meshStandardMaterial
          color="#1b4353"
          roughness={0.08}
          metalness={0.85}
          emissive="#478099"
          emissiveIntensity={timeOfDay === "night" ? 0.35 : 0.08}
        />
      </mesh>

      {/* Podium Rooftop Garden Deck & Pool */}
      <mesh position={[0, PODIUM_TOP_Y - 0.02, 0]} receiveShadow>
        <boxGeometry args={[12.4, 0.08, 4.9]} />
        <meshStandardMaterial color="#586950" roughness={0.9} />
      </mesh>
      <mesh position={[0, PODIUM_TOP_Y + 0.03, 0]} receiveShadow>
        <boxGeometry args={[2.1, 0.04, 3.3]} />
        <meshStandardMaterial
          color="#1e5363"
          roughness={0.1}
          metalness={0.8}
          emissive="#64b8d1"
          emissiveIntensity={timeOfDay === "night" ? 0.55 : 0.12}
        />
      </mesh>

      {/* Colonnade Piers */}
      {[-5.9, -4.2, -2.5, -0.85, 0.85, 2.5, 4.2, 5.9].map((x) => (
        <mesh key={x} position={[x, 0.8, 2.58]} castShadow>
          <boxGeometry args={[0.24, 1.42, 0.24]} />
          <meshStandardMaterial color="#dfd3c2" roughness={0.55} />
        </mesh>
      ))}

      {/* Trees & Bollards */}
      {trees.map((t, i) => (
        <LandscapeTree key={i} position={t.pos} scale={t.scale} />
      ))}

      {bollards.map((pos, i) => (
        <group key={i} position={pos}>
          <mesh position={[0, 0.15, 0]}>
            <cylinderGeometry args={[0.045, 0.055, 0.35, 8]} />
            <meshStandardMaterial color="#3c342b" roughness={0.5} metalness={0.7} />
          </mesh>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.042, 0.042, 0.06, 8]} />
            <meshStandardMaterial
              color="#ffcf87"
              emissive="#ffba5c"
              emissiveIntensity={timeOfDay === "day" ? 0.2 : 2.2}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function LabelSprite({
  text,
  position,
  active = false,
  scale = [1.8, 0.45, 1],
}: {
  text: string;
  position: [number, number, number];
  active?: boolean;
  scale?: [number, number, number];
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, 256, 64);
      ctx.fillStyle = active ? "rgba(14, 12, 10, 0.94)" : "rgba(20, 18, 16, 0.86)";
      ctx.strokeStyle = active ? "#e4be7a" : "rgba(200, 164, 107, 0.55)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(12, 8, 232, 48, 24);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = active ? "#f5e7ce" : "#efe8dc";
      ctx.font = "600 24px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 128, 33);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }, [text, active]);

  useEffect(() => {
    return () => texture.dispose();
  }, [texture]);

  return (
    <sprite position={position} scale={scale} renderOrder={10}>
      <spriteMaterial map={texture} transparent depthTest={false} />
    </sprite>
  );
}

interface FloorModuleProps {
  floor: FloorLevel;
  tower: "West Tower" | "East Tower";
  isSelected: boolean;
  isHovered: boolean;
  dimmed: boolean;
  hidden: boolean;
  interiorGlow: number;
  onSelect: (level: number, tower?: "West Tower" | "East Tower") => void;
  onHover: (level: number | null) => void;
}

const FloorModule = React.memo(function FloorModule({
  floor,
  tower,
  isSelected,
  isHovered,
  dimmed,
  hidden,
  interiorGlow,
  onSelect,
  onHover,
}: FloorModuleProps) {
  const y = levelToY(floor.level);
  const isPenthouse = floor.level >= 15;
  const width = isPenthouse ? TOWER_W * 0.94 : TOWER_W;
  const depth = isPenthouse ? TOWER_D * 0.92 : TOWER_D;

  const active = isSelected || isHovered;

  const slabColor = isSelected ? "#e5bf7a" : isHovered ? "#d6b57c" : "#ded3c2";
  const glassColor = isSelected ? "#63533d" : "#243744";

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (hidden) return;
    e.stopPropagation();
    onSelect(floor.level, tower);
  };

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    if (hidden) return;
    e.stopPropagation();
    document.body.style.cursor = "pointer";
    onHover(floor.level);
  };

  const handleOut = (e: ThreeEvent<PointerEvent>) => {
    if (hidden) return;
    e.stopPropagation();
    document.body.style.cursor = "auto";
    onHover(null);
  };

  return (
    <group position={[0, y, 0]} visible={!hidden}>
      {/* Limestone Floor Slab + Balcony Overhang */}
      <mesh
        position={[0, 0.06, 0]}
        castShadow
        receiveShadow
        onClick={handleClick}
        onPointerOver={handleOver}
        onPointerOut={handleOut}
      >
        <boxGeometry args={[width + 0.36, 0.12, depth + 0.38]} />
        <meshStandardMaterial
          color={slabColor}
          roughness={0.5}
          metalness={active ? 0.35 : 0.1}
          emissive={isSelected ? "#c8a46b" : isHovered ? "#8f7140" : "#000000"}
          emissiveIntensity={isSelected ? 0.72 : isHovered ? 0.38 : 0}
          transparent={dimmed}
          opacity={dimmed ? 0.14 : 1}
        />
      </mesh>

      {/* Glass Balcony Parapet */}
      <mesh position={[0, 0.2, 0]} raycast={() => null}>
        <boxGeometry args={[width + 0.32, 0.16, depth + 0.34]} />
        <meshStandardMaterial
          color={isSelected ? "#f5d79c" : "#8fb3c9"}
          transparent
          opacity={dimmed ? 0.05 : isSelected ? 0.55 : 0.24}
          roughness={0.1}
          metalness={0.7}
        />
      </mesh>

      {/* Glazed Interior Core */}
      <mesh
        position={[0, 0.39, 0]}
        castShadow={!dimmed}
        onClick={handleClick}
        onPointerOver={handleOver}
        onPointerOut={handleOut}
      >
        <boxGeometry args={[width - 0.16, FLOOR_HEIGHT - 0.13, depth - 0.16]} />
        <meshStandardMaterial
          color={glassColor}
          roughness={0.15}
          metalness={0.78}
          emissive={isSelected ? "#e8b464" : "#f2ba6b"}
          emissiveIntensity={
            dimmed ? 0.04 : isSelected ? 0.85 : isHovered ? 0.55 : interiorGlow * 0.42
          }
          transparent={dimmed}
          opacity={dimmed ? 0.12 : 0.94}
        />
      </mesh>

      {/* Architectural Bronze Corner Mullions */}
      {[
        [-width / 2 + 0.04, -depth / 2 + 0.04],
        [width / 2 - 0.04, -depth / 2 + 0.04],
        [-width / 2 + 0.04, depth / 2 - 0.04],
        [width / 2 - 0.04, depth / 2 - 0.04],
      ].map(([mx, mz], idx) => (
        <mesh key={idx} position={[mx, 0.39, mz]} raycast={() => null}>
          <boxGeometry args={[0.1, FLOOR_HEIGHT - 0.1, 0.1]} />
          <meshStandardMaterial
            color="#6e5739"
            roughness={0.35}
            metalness={0.75}
            transparent={dimmed}
            opacity={dimmed ? 0.1 : 1}
          />
        </mesh>
      ))}

      {/* Subtle Floating Sprite Badge on Active Floor in Hero Mode */}
      {tower === "East Tower" && isSelected && !dimmed && !hidden && (
        <LabelSprite
          text={floor.name}
          position={[width / 2 + 1.05, 0.4, 0]}
          active
          scale={[1.85, 0.46, 1]}
        />
      )}
    </group>
  );
});

function FloorCutawayApartments({
  floor,
  selectedApartmentId,
  hoveredApartmentId,
  onSelectApartment,
  onHoverApartment,
}: {
  floor: FloorLevel;
  selectedApartmentId: string | null;
  hoveredApartmentId: string | null;
  onSelectApartment: (apt: Apartment) => void;
  onHoverApartment: (aptId: string | null) => void;
}) {
  const y = levelToY(floor.level) + 0.2;

  const renderTowerPlate = (towerName: "West Tower" | "East Tower", pos: [number, number, number], rotY: number) => {
    const units = floor.apartments.filter((a) => a.tower === towerName);
    if (units.length === 0) return null;

    return (
      <group position={[pos[0], y, pos[2]]} rotation={[0, rotY, 0]}>
        {/* Highlighted Slab Outline */}
        <mesh position={[0, -0.04, 0]}>
          <boxGeometry args={[TOWER_W + 0.4, 0.06, TOWER_D + 0.4]} />
          <meshStandardMaterial color="#e3c080" roughness={0.45} metalness={0.3} />
        </mesh>

        {units.map((apt) => {
          const { x, y: ry, w, h } = apt.plateRect;
          const unitW = (w / 100) * (TOWER_W - 0.15);
          const unitD = (h / 100) * (TOWER_D - 0.15);
          const cx = ((x + w / 2) / 100 - 0.5) * (TOWER_W - 0.15);
          const cz = ((ry + h / 2) / 100 - 0.5) * (TOWER_D - 0.15);

          const isSelected = selectedApartmentId === apt.id;
          const isHovered = hoveredApartmentId === apt.id;

          const baseColor =
            apt.status === "Sold"
              ? "#4b453f"
              : apt.status === "Reserved"
                ? "#7c6745"
                : "#3b5663";

          const color = isSelected ? "#d4ac6a" : isHovered ? "#b8955a" : baseColor;

          return (
            <group key={apt.id} position={[cx, 0.14, cz]}>
              <mesh
                castShadow
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectApartment(apt);
                }}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  document.body.style.cursor = "pointer";
                  onHoverApartment(apt.id);
                }}
                onPointerOut={(e) => {
                  e.stopPropagation();
                  document.body.style.cursor = "auto";
                  onHoverApartment(null);
                }}
              >
                <boxGeometry args={[unitW - 0.06, isSelected || isHovered ? 0.32 : 0.22, unitD - 0.06]} />
                <meshStandardMaterial
                  color={color}
                  roughness={0.35}
                  metalness={0.25}
                  emissive={isSelected ? "#c8a46b" : isHovered ? "#8d6d3b" : "#000000"}
                  emissiveIntensity={isSelected ? 0.55 : isHovered ? 0.35 : 0}
                />
              </mesh>
              <LabelSprite
                text={apt.unitNumber}
                position={[0, 0.42, 0]}
                active={isSelected || isHovered}
                scale={[1.25, 0.34, 1]}
              />
            </group>
          );
        })}
      </group>
    );
  };

  return (
    <group>
      {renderTowerPlate("West Tower", WEST_POS, WEST_ROT_Y)}
      {renderTowerPlate("East Tower", EAST_POS, EAST_ROT_Y)}
    </group>
  );
}

function Towers({
  timeOfDay,
  sceneMode,
  selectedLevel,
  hoveredLevel,
  selectedApartmentId,
  hoveredApartmentId,
  paused,
  onSelectLevel,
  onHoverLevel,
  onSelectApartment,
  onHoverApartment,
}: Omit<BuildingSceneProps, "onSceneReady" | "resetTrigger">) {
  const interiorGlow = SKY_PALETTES[timeOfDay].interiorGlow;
  const activeFloor = useMemo(
    () => FLOOR_LEVELS.find((f) => f.level === selectedLevel) ?? FLOOR_LEVELS[0]!,
    [selectedLevel]
  );

  const westLevels = useMemo(() => FLOOR_LEVELS.filter((f) => f.hasWestTower), []);
  const eastLevels = useMemo(() => FLOOR_LEVELS.filter((f) => f.hasEastTower), []);

  const inFloorView = sceneMode === "floor";

  return (
    <group>
      {/* West Tower */}
      <group position={WEST_POS} rotation={[0, WEST_ROT_Y, 0]}>
        {westLevels.map((floor) => {
          const isAbove = inFloorView && floor.level > selectedLevel;
          const isCurrentCutaway = inFloorView && floor.level === selectedLevel;
          return (
            <FloorModule
              key={`west-${floor.level}`}
              floor={floor}
              tower="West Tower"
              isSelected={floor.level === selectedLevel}
              isHovered={floor.level === hoveredLevel}
              dimmed={inFloorView && floor.level < selectedLevel}
              hidden={isAbove || isCurrentCutaway}
              interiorGlow={interiorGlow}
              onSelect={onSelectLevel}
              onHover={onHoverLevel}
            />
          );
        })}
        {/* West Tower Crown Roof (hidden in floor cutaway) */}
        <group position={[0, levelToY(13), 0]} visible={!inFloorView}>
          <mesh position={[0, 0.08, 0]} castShadow>
            <boxGeometry args={[TOWER_W + 0.36, 0.14, TOWER_D + 0.38]} />
            <meshStandardMaterial color="#d8cbb8" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[2.2, 0.22, 1.5]} />
            <meshStandardMaterial color="#595047" roughness={0.7} />
          </mesh>
        </group>
      </group>

      {/* East Tower */}
      <group position={EAST_POS} rotation={[0, EAST_ROT_Y, 0]}>
        {eastLevels.map((floor) => {
          const isAbove = inFloorView && floor.level > selectedLevel;
          const isCurrentCutaway = inFloorView && floor.level === selectedLevel;
          return (
            <FloorModule
              key={`east-${floor.level}`}
              floor={floor}
              tower="East Tower"
              isSelected={floor.level === selectedLevel}
              isHovered={floor.level === hoveredLevel}
              dimmed={inFloorView && floor.level < selectedLevel}
              hidden={isAbove || isCurrentCutaway}
              interiorGlow={interiorGlow}
              onSelect={onSelectLevel}
              onHover={onHoverLevel}
            />
          );
        })}
        {/* East Tower Sculptural Penthouse Pergola Crown */}
        <group position={[0, levelToY(17), 0]} visible={!inFloorView}>
          <mesh position={[0, 0.08, 0]} castShadow>
            <boxGeometry args={[TOWER_W * 0.94 + 0.36, 0.14, TOWER_D * 0.92 + 0.38]} />
            <meshStandardMaterial color="#dfd3c2" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.36, 0]} castShadow>
            <boxGeometry args={[2.9, 0.08, 2.1]} />
            <meshStandardMaterial color="#7e613b" roughness={0.35} metalness={0.78} />
          </mesh>
        </group>
      </group>

      {/* Active Cutaway Floor Apartments in Floor View */}
      {inFloorView && !paused && (
        <FloorCutawayApartments
          floor={activeFloor}
          selectedApartmentId={selectedApartmentId}
          hoveredApartmentId={hoveredApartmentId}
          onSelectApartment={onSelectApartment}
          onHoverApartment={onHoverApartment}
        />
      )}
    </group>
  );
}

function CameraRig({
  sceneMode,
  selectedLevel,
  resetTrigger,
}: {
  sceneMode: SceneMode;
  selectedLevel: number;
  resetTrigger: number;
}) {
  const { camera, size } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const transitioningRef = useRef(false);
  const goalPos = useRef(new THREE.Vector3(12.5, 9.5, 16.5));
  const goalTarget = useRef(new THREE.Vector3(0, 5.2, 0));

  useEffect(() => {
    const floorY = levelToY(selectedLevel);
    const isPortrait = size.width < size.height;
    const portraitScale = isPortrait ? 1.45 : 1;

    if (sceneMode === "floor") {
      const centerX = selectedLevel >= 13 ? 3.2 : 0;
      goalTarget.current.set(centerX, floorY + 0.2, 0);
      goalPos.current.set(
        centerX + 0.4,
        floorY + 10.5 * portraitScale,
        6.2 * portraitScale
      );
    } else {
      goalTarget.current.set(0, isPortrait ? 4.4 : 5.2, 0);
      goalPos.current.set(
        12.8 * portraitScale,
        9.2 * (isPortrait ? 1.25 : 1),
        16.6 * portraitScale
      );
    }
    transitioningRef.current = true;
  }, [sceneMode, selectedLevel, resetTrigger, size.width, size.height]);

  useFrame((_, delta) => {
    if (!transitioningRef.current || !controlsRef.current) return;
    const step = 1 - Math.exp(-delta * 4.5);
    camera.position.lerp(goalPos.current, step);
    controlsRef.current.target.lerp(goalTarget.current, step);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(goalPos.current) < 0.04 &&
      controlsRef.current.target.distanceTo(goalTarget.current) < 0.04
    ) {
      transitioningRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.07}
      minDistance={7}
      maxDistance={32}
      minPolarAngle={0.18}
      maxPolarAngle={Math.PI / 2 - 0.05}
      onStart={() => {
        transitioningRef.current = false;
      }}
    />
  );
}

function SceneReadyNotifier({ onSceneReady }: { onSceneReady?: () => void }) {
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      onSceneReady?.();
    });
    return () => cancelAnimationFrame(id);
  }, [onSceneReady]);
  return null;
}

export default function BuildingScene(props: BuildingSceneProps) {
  const palette = SKY_PALETTES[props.timeOfDay];

  return (
    <div className="relative h-full w-full select-none">
      <Canvas
        shadows
        frameloop={props.paused ? "demand" : "always"}
        dpr={[1, 1.75]}
        camera={{ position: [12.8, 9.2, 16.6], fov: 40, near: 0.2, far: 160 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }}
      >
        <fog attach="fog" args={[palette.fog, 28, 78]} />
        <SkyDome timeOfDay={props.timeOfDay} />

        <ambientLight color={palette.ambientColor} intensity={palette.ambientIntensity} />
        <hemisphereLight args={[palette.hemiSky, palette.hemiGround, 0.7]} />
        <directionalLight
          position={palette.sunPos}
          color={palette.sunColor}
          intensity={palette.sunIntensity}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={65}
          shadow-camera-left={-15}
          shadow-camera-right={15}
          shadow-camera-top={18}
          shadow-camera-bottom={-10}
          shadow-bias={-0.0005}
        />

        {/* Procedural Studio Environment for Crisp Glass/Bronze Reflections */}
        <Environment resolution={128}>
          <Lightformer
            form="rect"
            intensity={props.timeOfDay === "night" ? 0.5 : 2.2}
            color={props.timeOfDay === "sunset" ? "#ffaf78" : "#ffffff"}
            position={[0, 12, 8]}
            scale={[20, 6, 1]}
            target={[0, 4, 0]}
          />
          <Lightformer
            form="rect"
            intensity={props.timeOfDay === "sunset" ? 1.8 : 1.0}
            color={props.timeOfDay === "night" ? "#3b598a" : "#ffe1c2"}
            position={[-14, 6, 10]}
            scale={[12, 8, 1]}
            target={[0, 4, 0]}
          />
        </Environment>

        <HarborWater color={palette.waterColor} timeOfDay={props.timeOfDay} />
        <PodiumAndSite timeOfDay={props.timeOfDay} />

        <Towers
          timeOfDay={props.timeOfDay}
          sceneMode={props.sceneMode}
          selectedLevel={props.selectedLevel}
          hoveredLevel={props.hoveredLevel}
          selectedApartmentId={props.selectedApartmentId}
          hoveredApartmentId={props.hoveredApartmentId}
          paused={props.paused}
          onSelectLevel={props.onSelectLevel}
          onHoverLevel={props.onHoverLevel}
          onSelectApartment={props.onSelectApartment}
          onHoverApartment={props.onHoverApartment}
        />

        <CameraRig
          sceneMode={props.sceneMode}
          selectedLevel={props.selectedLevel}
          resetTrigger={props.resetTrigger}
        />
        <SceneReadyNotifier onSceneReady={props.onSceneReady} />
      </Canvas>
    </div>
  );
}
