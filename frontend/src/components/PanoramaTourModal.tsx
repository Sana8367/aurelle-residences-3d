"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Compass, Info, Minus, Plus, Sparkles, X } from "lucide-react";
import { TOUR_ROOMS, type TourHotspot, type TourRoom, type TourRoomId } from "@/data/tours";

interface PanoramaTourModalProps {
  initialRoomId?: TourRoomId;
  onClose: () => void;
  onBookViewing: () => void;
}

function createSeamBlendedTexture(image: HTMLImageElement): THREE.CanvasTexture {
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.drawImage(image, 0, 0, width, height);
    // Feather left & right 32px edges for seamless 360 wrapping
    const seamWidth = 32;
    for (let i = 0; i < seamWidth; i++) {
      const alpha = 0.5 * (1 - i / seamWidth);
      ctx.globalAlpha = alpha;
      ctx.drawImage(image, image.width - 1 - i, 0, 1, image.height, i, 0, 1, height);
      ctx.drawImage(image, i, 0, 1, image.height, width - 1 - i, 0, 1, height);
    }
    ctx.globalAlpha = 1;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}

function PanoramaSphere({
  room,
  fov,
  onTextureLoaded,
}: {
  room: TourRoom;
  fov: number;
  onTextureLoaded: () => void;
}) {
  const { camera } = useThree();
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const [loadError, setLoadError] = useState(false);
  const textureCacheRef = useRef<Map<string, THREE.Texture>>(new Map());
  const onTextureLoadedRef = useRef(onTextureLoaded);
  onTextureLoadedRef.current = onTextureLoaded;

  useEffect(() => {
    const cached = textureCacheRef.current.get(room.imageUrl);
    if (cached) {
      setLoadError(false);
      setTexture(cached);
      onTextureLoadedRef.current();
      return;
    }

    let cancelled = false;
    setLoadError(false);
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      const nextTex = createSeamBlendedTexture(img);
      textureCacheRef.current.set(room.imageUrl, nextTex);
      setTexture(nextTex);
      onTextureLoadedRef.current();
    };
    img.onerror = () => {
      if (cancelled) return;
      setLoadError(true);
      onTextureLoadedRef.current();
    };
    img.src = room.imageUrl;

    return () => {
      cancelled = true;
    };
  }, [room.imageUrl]);

  useEffect(() => {
    const cache = textureCacheRef.current;
    return () => {
      cache.forEach((tex) => tex.dispose());
      cache.clear();
    };
  }, []);

  useFrame(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      if (Math.abs(camera.fov - fov) > 0.1) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, fov, 0.14);
        camera.updateProjectionMatrix();
      }
    }
  });

  return (
    <group rotation={[0, room.initialYaw, 0]}>
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[24, 64, 48]} />
        {texture ? (
          <meshBasicMaterial
            key={`tex-${room.id}`}
            map={texture}
            color="#ffffff"
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        ) : (
          <meshBasicMaterial
            key={`fallback-${room.id}`}
            color={loadError ? "#241918" : "#181512"}
            side={THREE.DoubleSide}
          />
        )}
      </mesh>
    </group>
  );
}

export default function PanoramaTourModal({
  initialRoomId = "living-kitchen",
  onClose,
  onBookViewing,
}: PanoramaTourModalProps) {
  const [activeRoomId, setActiveRoomId] = useState<TourRoomId>(initialRoomId);
  const [fov, setFov] = useState(72);
  const [loadingRoom, setLoadingRoom] = useState(true);
  const [activeHotspot, setActiveHotspot] = useState<TourHotspot | null>(null);
  const [showDetails, setShowDetails] = useState(true);

  const activeRoom = TOUR_ROOMS.find((r) => r.id === activeRoomId) ?? TOUR_ROOMS[0]!;

  const handleRoomSwitch = (roomId: TourRoomId) => {
    if (roomId === activeRoomId) return;
    setLoadingRoom(true);
    setActiveHotspot(null);
    setActiveRoomId(roomId);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-[#090807]"
      onWheel={(e) => {
        setFov((prev) => Math.min(92, Math.max(46, prev + e.deltaY * 0.03)));
      }}
    >
      {/* Full-Bleed 360 Interactive Three.js Sphere */}
      <div className="absolute inset-0 cursor-grab active:cursor-grabbing">
        <Canvas dpr={[1, 1.5]} camera={{ fov: 72, position: [0, 0, 0.08], near: 0.05, far: 100 }}>
          <PanoramaSphere
            room={activeRoom}
            fov={fov}
            onTextureLoaded={() => setLoadingRoom(false)}
          />
          <OrbitControls
            makeDefault
            target={[0, 0, 0]}
            enableZoom={false}
            enablePan={false}
            enableDamping
            dampingFactor={0.07}
            rotateSpeed={-0.42}
          />
        </Canvas>
      </div>

      {/* Loading Shimmer */}
      {loadingRoom && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#0c0b0a]/70 backdrop-blur-sm">
          <div className="flex items-center gap-3 rounded-full border border-[#c8a46b]/35 bg-[#141210] px-5 py-2.5 text-xs tracking-[0.18em] text-[#e2c593] uppercase">
            <Sparkles className="h-4 w-4 animate-pulse" />
            <span>Preparing 360° Interior...</span>
          </div>
        </div>
      )}

      {/* Top Bar: Title + Room Switcher Tabs + Close */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 p-3 sm:p-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 sm:gap-3">
          <div className="pointer-events-auto rounded-2xl border border-[#c8a46b]/25 bg-[#12100e]/80 px-3.5 py-2 backdrop-blur-xl sm:px-4 sm:py-2.5">
            <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-[#c8a46b] uppercase">
              <Compass className="h-3.5 w-3.5" />
              <span>360° Interior Tour</span>
            </div>
            <h2 className="font-serif-editorial text-lg font-medium text-white sm:text-2xl">
              {activeRoom.title}
            </h2>
          </div>

          {/* Room Switcher Tabs */}
          <div className="pointer-events-auto order-3 flex w-full items-center justify-center gap-1 overflow-x-auto rounded-full border border-[#c8a46b]/30 bg-[#12100e]/85 p-1 backdrop-blur-xl sm:order-2 sm:w-auto sm:gap-1.5 sm:p-1.5">
            {TOUR_ROOMS.map((room) => {
              const isSelected = room.id === activeRoomId;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => handleRoomSwitch(room.id)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-medium tracking-wide transition-all sm:px-4 sm:text-xs ${
                    isSelected
                      ? "bg-[#c8a46b] font-semibold text-[#110f0d] shadow"
                      : "text-[#cfc7b8] hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {room.title}
                </button>
              );
            })}
          </div>

          {/* Close & Book Actions */}
          <div className="pointer-events-auto order-2 flex items-center gap-2 sm:order-3">
            <button
              type="button"
              onClick={onBookViewing}
              className="rounded-full bg-[#c8a46b] px-3.5 py-2 text-[11px] font-semibold tracking-[0.12em] text-[#110f0d] uppercase transition-all hover:bg-[#dfb97e] sm:px-4 sm:text-xs"
            >
              Book a viewing
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/20 bg-[#12100e]/85 p-2 text-white backdrop-blur-xl transition-colors hover:border-[#c8a46b] sm:p-2.5"
              aria-label="Close 360 tour"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Bar: Interactive Highlights + Room Finishes Card & Zoom Controls */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 p-3 sm:p-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-2.5">
          {/* Interactive Architectural Highlight Pills */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-2">
            {activeRoom.hotspots.map((hs) => {
              const isOpen = activeHotspot?.id === hs.id;
              return (
                <button
                  key={hs.id}
                  type="button"
                  onClick={() => {
                    if (hs.targetRoomId) {
                      handleRoomSwitch(hs.targetRoomId);
                    } else {
                      setActiveHotspot(isOpen ? null : hs);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium shadow-lg backdrop-blur-md transition-all ${
                    hs.targetRoomId
                      ? "border-[#c8a46b] bg-[#c8a46b] text-[#110f0d] hover:bg-[#e1be83]"
                      : isOpen
                        ? "border-[#e2c593] bg-[#141210]/95 text-[#f2d6a2]"
                        : "border-white/25 bg-[#12100e]/80 text-white hover:border-[#c8a46b]"
                  }`}
                >
                  {hs.targetRoomId ? (
                    <Compass className="h-3.5 w-3.5" />
                  ) : (
                    <Info className="h-3.5 w-3.5 text-[#c8a46b]" />
                  )}
                  <span>{hs.label}</span>
                </button>
              );
            })}
          </div>

          {activeHotspot && !activeHotspot.targetRoomId && (
            <div className="pointer-events-auto max-w-md rounded-xl border border-[#c8a46b]/40 bg-[#12100e]/92 p-3 text-xs text-[#dfd7c9] shadow-2xl backdrop-blur-xl">
              <p className="font-semibold text-[#e2c593]">{activeHotspot.label}</p>
              <p className="mt-1 leading-relaxed text-[#c6bdb0]">{activeHotspot.detail}</p>
            </div>
          )}

          <div className="flex items-end justify-between gap-4">
            {showDetails ? (
              <div className="pointer-events-auto max-w-md rounded-2xl border border-[#c8a46b]/25 bg-[#12100e]/82 p-3.5 backdrop-blur-xl sm:p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-[#e2c593]">{activeRoom.subtitle}</p>
                    <p className="font-mono-tech mt-0.5 text-[11px] text-[#9f9689]">
                      {activeRoom.dimensions}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowDetails(false)}
                    className="text-[11px] text-[#9f9689] hover:text-white"
                  >
                    Hide
                  </button>
                </div>
                <ul className="mt-2 grid grid-cols-1 gap-1 text-xs text-[#d6cec0] sm:grid-cols-2">
                  {activeRoom.finishes.map((f) => (
                    <li key={f} className="flex items-center gap-1.5">
                      <span className="h-1 w-1 shrink-0 rounded-full bg-[#c8a46b]" />
                      <span className="truncate">{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowDetails(true)}
                className="pointer-events-auto rounded-full border border-white/15 bg-[#12100e]/80 px-4 py-2 text-xs text-[#e2c593] backdrop-blur-xl"
              >
                Show Room Finishes
              </button>
            )}

            <div className="pointer-events-auto flex items-center gap-2">
              <div className="hidden rounded-full border border-white/10 bg-[#12100e]/75 px-4 py-2 text-xs text-[#cfc7b8] backdrop-blur-xl md:block">
                Drag to look 360° · Scroll to zoom
              </div>
              <div className="flex items-center rounded-full border border-[#c8a46b]/30 bg-[#12100e]/85 p-1 backdrop-blur-xl">
                <button
                  type="button"
                  onClick={() => setFov((f) => Math.min(92, f + 8))}
                  className="rounded-full p-2 text-[#cfc7b8] hover:bg-white/10 hover:text-white"
                  aria-label="Zoom out"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setFov((f) => Math.max(46, f - 8))}
                  className="rounded-full p-2 text-[#cfc7b8] hover:bg-white/10 hover:text-white"
                  aria-label="Zoom in"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
