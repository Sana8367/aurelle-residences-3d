"use client";

import React from "react";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  ChevronLeft,
  ChevronRight,
  Compass,
  Maximize2,
  Sun,
} from "lucide-react";
import { FLOOR_LEVELS, getFloorByLevel, type Apartment } from "@/data/residences";

interface FloorViewOverlayProps {
  selectedLevel: number;
  selectedApartment: Apartment | null;
  hoveredApartmentId: string | null;
  onSelectLevel: (level: number) => void;
  onSelectApartment: (apt: Apartment) => void;
  onHoverApartment: (aptId: string | null) => void;
  onOpenApartmentPlan: (apt: Apartment) => void;
  onOpenTour: () => void;
  onBackToHero: () => void;
}

function StatusBadge({ status }: { status: Apartment["status"] }) {
  const styles =
    status === "Available"
      ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-300"
      : status === "Reserved"
        ? "border-amber-400/35 bg-amber-500/15 text-amber-200"
        : "border-stone-400/30 bg-stone-500/20 text-stone-300";

  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase ${styles}`}>
      {status}
    </span>
  );
}

export default function FloorViewOverlay({
  selectedLevel,
  selectedApartment,
  hoveredApartmentId,
  onSelectLevel,
  onSelectApartment,
  onHoverApartment,
  onOpenApartmentPlan,
  onOpenTour,
  onBackToHero,
}: FloorViewOverlayProps) {
  const pointerTypeRef = React.useRef<string>("mouse");
  const floor = getFloorByLevel(selectedLevel);
  const minLevel = FLOOR_LEVELS[FLOOR_LEVELS.length - 1]!.level;
  const maxLevel = FLOOR_LEVELS[0]!.level;

  const activeApt =
    floor.apartments.find((a) => a.id === hoveredApartmentId) ??
    selectedApartment ??
    floor.apartments[0]!;

  return (
    <>
      {/* Top Sub-Header for Floor Mode */}
      <div className="pointer-events-none fixed inset-x-0 top-28 z-20 px-4 sm:px-8 lg:top-24">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onBackToHero}
            className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[#c8a46b]/35 bg-[#12100e]/85 px-4 py-2 text-xs font-medium tracking-wider text-[#f5f1ea] uppercase backdrop-blur-xl transition-all hover:border-[#c8a46b] hover:text-[#e2c593]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to 3D Towers</span>
          </button>

          {/* Level Stepper */}
          <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-[#c8a46b]/30 bg-[#12100e]/85 px-2 py-1 backdrop-blur-xl">
            <button
              type="button"
              disabled={selectedLevel <= minLevel}
              onClick={() => onSelectLevel(Math.max(minLevel, selectedLevel - 1))}
              className="rounded-full p-1.5 text-[#cfc7b8] transition-colors hover:bg-white/10 disabled:opacity-30"
              aria-label="Previous floor"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="px-2 text-center">
              <span className="font-serif-editorial text-lg font-medium text-white">
                {floor.name}
              </span>
              <span className="ml-2 hidden text-[10px] tracking-[0.16em] text-[#c8a46b] uppercase sm:inline">
                {floor.collection}
              </span>
            </div>
            <button
              type="button"
              disabled={selectedLevel >= maxLevel}
              onClick={() => onSelectLevel(Math.min(maxLevel, selectedLevel + 1))}
              className="rounded-full p-1.5 text-[#cfc7b8] transition-colors hover:bg-white/10 disabled:opacity-30"
              aria-label="Next floor"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Interactive Floor Plate Selector + Hovered/Selected Apartment Card */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 px-3 pb-3 sm:px-8 sm:pb-6">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-2.5 lg:grid-cols-12 lg:items-end lg:gap-4">
          {/* Interactive Top-Down Unit Strip (for instant hover/tap alongside 3D volumes) */}
          <div className="pointer-events-auto rounded-2xl border border-[#c8a46b]/25 bg-[#12100e]/84 p-3 shadow-2xl backdrop-blur-xl sm:p-4 lg:col-span-7">
            <div className="mb-2 flex items-center justify-between sm:mb-3">
              <span className="text-[10px] font-semibold tracking-[0.16em] text-[#c8a46b] uppercase sm:text-[11px]">
                {floor.name} Residences — Hover or tap a unit
              </span>
              <span className="font-mono-tech text-[10px] text-[#9f9689] sm:text-[11px]">
                {floor.apartments.length} units
              </span>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-0.5 sm:grid sm:grid-cols-4 sm:gap-2.5 sm:overflow-visible sm:pb-0">
              {floor.apartments.map((apt) => {
                const isActive = activeApt.id === apt.id;
                return (
                  <button
                    key={apt.id}
                    type="button"
                    onPointerDown={(e) => {
                      pointerTypeRef.current = e.pointerType || "mouse";
                    }}
                    onClick={() => {
                      const isMouse = pointerTypeRef.current === "mouse";
                      if (isMouse || selectedApartment?.id === apt.id) {
                        onSelectApartment(apt);
                        onOpenApartmentPlan(apt);
                      } else {
                        onSelectApartment(apt);
                      }
                    }}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") {
                        onHoverApartment(apt.id);
                      }
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType === "mouse") {
                        onHoverApartment(null);
                      }
                    }}
                    className={`group flex min-w-[128px] shrink-0 flex-col justify-between rounded-xl border p-2.5 text-left transition-all sm:min-w-0 sm:p-3 ${
                      isActive
                        ? "border-[#c8a46b] bg-[#c8a46b]/15 shadow-lg shadow-[#c8a46b]/10"
                        : "border-white/10 bg-white/[0.03] hover:border-[#c8a46b]/50 hover:bg-white/[0.06]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono-tech text-xs font-semibold text-white sm:text-sm">
                        {apt.unitNumber}
                      </span>
                      <span
                        className={`h-2 w-2 rounded-full ${
                          apt.status === "Available"
                            ? "bg-emerald-400"
                            : apt.status === "Reserved"
                              ? "bg-amber-400"
                              : "bg-stone-500"
                        }`}
                        title={apt.status}
                      />
                    </div>
                    <div className="mt-1 sm:mt-2">
                      <p className="text-[11px] font-medium text-[#f0ebe1] line-clamp-1 sm:text-xs">
                        {apt.type}
                      </p>
                      <p className="mt-0.5 text-[10px] text-[#9f9689] sm:text-[11px]">
                        {apt.areaSqFt.toLocaleString()} ft² · {apt.tower.replace(" Tower", "")}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detailed Hovered / Selected Apartment Card */}
          <div className="pointer-events-auto rounded-2xl border border-[#c8a46b]/35 bg-[#12100e]/90 p-3.5 shadow-2xl backdrop-blur-xl sm:p-5 lg:col-span-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono-tech text-[11px] font-semibold tracking-wider text-[#c8a46b] uppercase sm:text-xs">
                    Unit {activeApt.unitNumber} · {activeApt.tower}
                  </span>
                  <StatusBadge status={activeApt.status} />
                </div>
                <h3 className="font-serif-editorial mt-0.5 text-xl font-medium text-white sm:mt-1 sm:text-2xl">
                  {activeApt.type}
                </h3>
                <p className="mt-0.5 hidden text-xs text-[#b8afa2] sm:block">{activeApt.tagline}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[10px] tracking-wider text-[#9f9689] uppercase">Offering</p>
                <p className="font-mono-tech text-xs font-semibold text-[#e2c593] sm:text-sm">
                  {activeApt.price}
                </p>
              </div>
            </div>

            {/* Key Numbers Grid */}
            <div className="mt-2.5 grid grid-cols-4 gap-2 border-y border-white/10 py-2 sm:mt-4 sm:py-3">
              <div>
                <div className="flex items-center gap-1 text-[10px] text-[#9f9689] uppercase">
                  <Maximize2 className="h-3 w-3 text-[#c8a46b]" />
                  <span>Area</span>
                </div>
                <p className="font-mono-tech mt-0.5 text-xs font-semibold text-white">
                  {activeApt.areaSqFt.toLocaleString()} ft²
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1 text-[10px] text-[#9f9689] uppercase">
                  <BedDouble className="h-3 w-3 text-[#c8a46b]" />
                  <span>Beds</span>
                </div>
                <p className="font-mono-tech mt-0.5 text-xs font-semibold text-white">
                  {activeApt.bedrooms}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1 text-[10px] text-[#9f9689] uppercase">
                  <Bath className="h-3 w-3 text-[#c8a46b]" />
                  <span>Baths</span>
                </div>
                <p className="font-mono-tech mt-0.5 text-xs font-semibold text-white">
                  {activeApt.bathrooms}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1 text-[10px] text-[#9f9689] uppercase">
                  <Sun className="h-3 w-3 text-[#c8a46b]" />
                  <span>Balconies</span>
                </div>
                <p className="font-mono-tech mt-0.5 text-xs font-semibold text-white">
                  {activeApt.balconies}
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2 sm:mt-4 sm:gap-2.5">
              <button
                type="button"
                onClick={() => onOpenApartmentPlan(activeApt)}
                className="flex-1 rounded-xl bg-[#c8a46b] px-4 py-2 text-xs font-semibold tracking-[0.12em] text-[#110f0d] uppercase transition-all hover:bg-[#dfb97e] sm:py-2.5"
              >
                Inspect Floor Plan
              </button>
              <button
                type="button"
                onClick={onOpenTour}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#c8a46b]/45 bg-white/[0.04] px-4 py-2 text-xs font-medium tracking-[0.1em] text-[#f0dec0] uppercase transition-colors hover:border-[#c8a46b] hover:bg-[#c8a46b]/15 sm:py-2.5"
              >
                <Compass className="h-3.5 w-3.5 text-[#c8a46b]" />
                <span>360° Tour</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
