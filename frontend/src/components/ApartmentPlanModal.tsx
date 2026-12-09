"use client";

import React, { useState } from "react";
import {
  Bath,
  BedDouble,
  Calendar,
  Compass,
  Maximize2,
  Ruler,
  Sun,
  X,
} from "lucide-react";
import type { Apartment, PlanRoom } from "@/data/residences";
import type { TourRoomId } from "@/data/tours";

interface ApartmentPlanModalProps {
  apartment: Apartment;
  onClose: () => void;
  onBookViewing: (apt: Apartment) => void;
  onOpenTour: (roomId?: TourRoomId) => void;
}

const CATEGORY_STYLES: Record<
  PlanRoom["category"],
  { fill: string; hoverFill: string; stroke: string; badge: string }
> = {
  living: {
    fill: "rgba(200, 164, 107, 0.12)",
    hoverFill: "rgba(200, 164, 107, 0.25)",
    stroke: "#c8a46b",
    badge: "Living & Culinary",
  },
  bedroom: {
    fill: "rgba(130, 162, 182, 0.10)",
    hoverFill: "rgba(130, 162, 182, 0.22)",
    stroke: "#8fb1c4",
    badge: "Private Quarters",
  },
  bath: {
    fill: "rgba(174, 166, 152, 0.09)",
    hoverFill: "rgba(174, 166, 152, 0.20)",
    stroke: "#9c9488",
    badge: "Wellness & Bath",
  },
  terrace: {
    fill: "rgba(116, 158, 128, 0.11)",
    hoverFill: "rgba(116, 158, 128, 0.24)",
    stroke: "#7ea889",
    badge: "Outdoor Loggia",
  },
  utility: {
    fill: "rgba(125, 117, 107, 0.08)",
    hoverFill: "rgba(125, 117, 107, 0.18)",
    stroke: "#7d756b",
    badge: "Gallery & Service",
  },
};

function RoomFurnitureDetail({ room }: { room: PlanRoom }) {
  const cx = room.x + room.w / 2;
  const cy = room.y + room.h / 2;

  if (room.category === "living") {
    return (
      <g opacity={0.28} stroke="#e8dcc8" strokeWidth={0.35} fill="none">
        {/* Sofa silhouette */}
        <rect x={room.x + 5} y={room.y + 8} width={room.w * 0.36} height={11} rx={1.2} />
        <rect x={room.x + 9} y={room.y + 22} width={room.w * 0.22} height={6} rx={0.8} />
        {/* Kitchen Island */}
        <rect
          x={room.x + room.w * 0.54}
          y={room.y + room.h * 0.22}
          width={room.w * 0.34}
          height={9}
          rx={0.8}
        />
        <line
          x1={room.x + room.w * 0.54}
          y1={room.y + room.h * 0.65}
          x2={room.x + room.w * 0.92}
          y2={room.y + room.h * 0.65}
        />
      </g>
    );
  }

  if (room.category === "bedroom") {
    return (
      <g opacity={0.26} stroke="#cbe0ec" strokeWidth={0.35} fill="none">
        <rect
          x={cx - Math.min(room.w * 0.3, 9)}
          y={cy - Math.min(room.h * 0.28, 8)}
          width={Math.min(room.w * 0.6, 18)}
          height={Math.min(room.h * 0.56, 16)}
          rx={1}
        />
        {/* Pillows */}
        <rect
          x={cx - Math.min(room.w * 0.25, 7)}
          y={cy - Math.min(room.h * 0.24, 7)}
          width={5}
          height={3}
          rx={0.5}
        />
        <rect
          x={cx + 2}
          y={cy - Math.min(room.h * 0.24, 7)}
          width={5}
          height={3}
          rx={0.5}
        />
      </g>
    );
  }

  if (room.category === "terrace") {
    return (
      <g opacity={0.22} stroke="#a6cfb0" strokeWidth={0.25}>
        {Array.from({ length: 14 }, (_, idx) => {
          const lx = room.x + (room.w / 15) * (idx + 1);
          return <line key={idx} x1={lx} y1={room.y + 1} x2={lx} y2={room.y + room.h - 1} />;
        })}
      </g>
    );
  }

  return null;
}

export default function ApartmentPlanModal({
  apartment,
  onClose,
  onBookViewing,
  onOpenTour,
}: ApartmentPlanModalProps) {
  const [hoveredRoom, setHoveredRoom] = useState<PlanRoom | null>(null);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6">
      <div className="relative flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-[#c8a46b]/35 bg-[#12100e] shadow-2xl">
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-8">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-mono-tech text-xs font-semibold tracking-[0.2em] text-[#c8a46b] uppercase">
                Residence {apartment.unitNumber} · Level {String(apartment.level).padStart(2, "0")} ·{" "}
                {apartment.tower}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase ${
                  apartment.status === "Available"
                    ? "bg-emerald-500/15 text-emerald-300"
                    : apartment.status === "Reserved"
                      ? "bg-amber-500/15 text-amber-200"
                      : "bg-stone-500/20 text-stone-300"
                }`}
              >
                {apartment.status}
              </span>
            </div>
            <h2 className="font-serif-editorial mt-1 text-2xl font-medium text-white sm:text-3xl">
              {apartment.type} — Architectural Floor Plan
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/15 bg-white/5 p-2 text-[#d6cec0] transition-colors hover:border-[#c8a46b] hover:text-white"
            aria-label="Close floor plan"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Split: Blueprint Canvas + Specs Sidebar */}
        <div className="grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12">
          {/* Interactive CAD Blueprint */}
          <div className="relative flex flex-col justify-between bg-[#0e0c0a] p-5 sm:p-8 lg:col-span-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#9f9689]">
              <span className="flex items-center gap-2">
                <Ruler className="h-3.5 w-3.5 text-[#c8a46b]" />
                <span>Hover a room for dimensions · Click highlighted rooms for 360° tour</span>
              </span>
              <span className="font-mono-tech text-[11px] text-[#c8a46b]">
                {apartment.exposure}
              </span>
            </div>

            <div className="relative mx-auto w-full max-w-2xl rounded-2xl border border-[#c8a46b]/20 bg-[#14120f] p-4 shadow-inner sm:p-6">
              {/* Architectural Grid Overlay */}
              <svg
                viewBox="0 0 100 100"
                className="h-auto w-full select-none"
                role="img"
                aria-label={`Architectural floor plan for ${apartment.unitNumber}`}
              >
                <defs>
                  <pattern id="cadGrid" width="5" height="5" patternUnits="userSpaceOnUse">
                    <path
                      d="M 5 0 L 0 0 0 5"
                      fill="none"
                      stroke="rgba(200, 164, 107, 0.06)"
                      strokeWidth="0.2"
                    />
                  </pattern>
                </defs>
                <rect x="0" y="0" width="100" height="100" fill="url(#cadGrid)" />

                {/* Outer Structural Slab Perimeter */}
                <rect
                  x="3.5"
                  y="3.5"
                  width="93"
                  height="93"
                  fill="none"
                  stroke="#e5dccb"
                  strokeWidth="0.85"
                />

                {/* Render Rooms */}
                {apartment.rooms.map((room) => {
                  const style = CATEGORY_STYLES[room.category];
                  const isHovered = hoveredRoom?.id === room.id;
                  const hasTour = Boolean(room.tourRoomId);

                  return (
                    <g
                      key={room.id}
                      onMouseEnter={() => setHoveredRoom(room)}
                      onMouseLeave={() => setHoveredRoom(null)}
                      onClick={() => {
                        if (room.tourRoomId) {
                          onOpenTour(room.tourRoomId);
                        }
                      }}
                      className={hasTour ? "cursor-pointer" : "cursor-default"}
                    >
                      <rect
                        x={room.x}
                        y={room.y}
                        width={room.w}
                        height={room.h}
                        fill={isHovered ? style.hoverFill : style.fill}
                        stroke={isHovered ? "#f2d6a2" : style.stroke}
                        strokeWidth={isHovered ? 0.65 : 0.4}
                      />

                      <RoomFurnitureDetail room={room} />

                      {/* Room Label & Area */}
                      <text
                        x={room.x + room.w / 2}
                        y={room.y + room.h / 2 - 1.4}
                        textAnchor="middle"
                        fill="#f5f1ea"
                        fontSize={room.w < 25 ? "2.1" : "2.5"}
                        fontWeight="600"
                        letterSpacing="0.06"
                      >
                        {room.label}
                      </text>
                      <text
                        x={room.x + room.w / 2}
                        y={room.y + room.h / 2 + 2.1}
                        textAnchor="middle"
                        fill="#c8a46b"
                        fontSize="1.9"
                        fontFamily="monospace"
                      >
                        {room.dimensions} · {room.areaSqFt} ft²
                      </text>

                      {hasTour && (
                        <g transform={`translate(${room.x + room.w - 6.8}, ${room.y + 1.8})`}>
                          <rect
                            width="5.6"
                            height="2.6"
                            rx="1.2"
                            fill="rgba(200, 164, 107, 0.9)"
                          />
                          <text
                            x="2.8"
                            y="1.85"
                            textAnchor="middle"
                            fill="#110f0d"
                            fontSize="1.45"
                            fontWeight="700"
                          >
                            360°
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Compass & Scale Bar */}
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-[#9f9689]">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-block h-1.5 w-10 border-x border-b border-[#c8a46b]" />
                    <span className="font-mono-tech">0 — 10 FT</span>
                  </div>
                  <span className="hidden sm:inline">· N ↑ Harbor Aspect</span>
                </div>
                {hoveredRoom ? (
                  <span className="font-medium text-[#e2c593]">
                    {hoveredRoom.label}: {hoveredRoom.dimensions} ({hoveredRoom.areaSqFt} sq ft)
                  </span>
                ) : (
                  <span>All dimensions approximate architectural net area</span>
                )}
              </div>
            </div>
          </div>

          {/* Right Key Numbers & Actions Sidebar */}
          <div className="flex flex-col justify-between border-t border-white/10 bg-[#161411] p-5 sm:p-7 lg:col-span-4 lg:border-t-0 lg:border-l">
            <div>
              <div className="flex items-baseline justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-[10px] tracking-[0.2em] text-[#9f9689] uppercase">
                    Offering Price
                  </p>
                  <p className="font-serif-editorial mt-1 text-3xl font-medium text-[#e2c593]">
                    {apartment.price}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] tracking-[0.2em] text-[#9f9689] uppercase">
                    Ceiling Height
                  </p>
                  <p className="font-mono-tech mt-1 text-sm text-white">
                    {apartment.ceilingHeight}
                  </p>
                </div>
              </div>

              {/* Key Architectural Numbers */}
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="flex items-center gap-1.5 text-[10px] text-[#9f9689] uppercase">
                    <Maximize2 className="h-3.5 w-3.5 text-[#c8a46b]" />
                    <span>Total Area</span>
                  </div>
                  <p className="font-mono-tech mt-1 text-base font-semibold text-white">
                    {apartment.areaSqFt.toLocaleString()} sq ft
                  </p>
                  <p className="text-[11px] text-[#8f8679]">
                    {apartment.interiorSqFt.toLocaleString()} int + {apartment.balconySqFt} ext ({apartment.areaSqM} m²)
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="flex items-center gap-1.5 text-[10px] text-[#9f9689] uppercase">
                    <BedDouble className="h-3.5 w-3.5 text-[#c8a46b]" />
                    <span>Bedrooms</span>
                  </div>
                  <p className="font-mono-tech mt-1 text-base font-semibold text-white">
                    {apartment.bedrooms} Bedrooms
                  </p>
                  <p className="text-[11px] text-[#8f8679]">En-suite primary wing</p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="flex items-center gap-1.5 text-[10px] text-[#9f9689] uppercase">
                    <Bath className="h-3.5 w-3.5 text-[#c8a46b]" />
                    <span>Bathrooms</span>
                  </div>
                  <p className="font-mono-tech mt-1 text-base font-semibold text-white">
                    {apartment.bathrooms} Baths
                  </p>
                  <p className="text-[11px] text-[#8f8679]">Honed travertine slabs</p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="flex items-center gap-1.5 text-[10px] text-[#9f9689] uppercase">
                    <Sun className="h-3.5 w-3.5 text-[#c8a46b]" />
                    <span>Balconies</span>
                  </div>
                  <p className="font-mono-tech mt-1 text-base font-semibold text-white">
                    {apartment.balconies} {apartment.balconies === 1 ? "Loggia" : "Terraces"}
                  </p>
                  <p className="text-[11px] text-[#8f8679]">{apartment.exposure}</p>
                </div>
              </div>

              {/* Residence Highlights */}
              <div className="mt-5">
                <h3 className="text-[11px] font-semibold tracking-[0.18em] text-[#c8a46b] uppercase">
                  Signature Specifications
                </h3>
                <ul className="mt-2.5 space-y-2 text-xs text-[#d6cec0]">
                  {apartment.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#c8a46b]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={() => onBookViewing(apartment)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c8a46b] px-5 py-3 text-xs font-semibold tracking-[0.14em] text-[#110f0d] uppercase transition-all hover:bg-[#dfb97e]"
              >
                <Calendar className="h-4 w-4" />
                <span>Book a viewing</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenTour("living-kitchen")}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#c8a46b]/45 bg-white/[0.04] px-5 py-3 text-xs font-medium tracking-[0.14em] text-[#f0dec0] uppercase transition-colors hover:border-[#c8a46b] hover:bg-[#c8a46b]/15"
              >
                <Compass className="h-4 w-4 text-[#c8a46b]" />
                <span>Enter 360° Room Tour</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
