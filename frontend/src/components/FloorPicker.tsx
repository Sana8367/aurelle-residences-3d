"use client";

import React from "react";
import { ArrowRight, Building2, Layers } from "lucide-react";
import { FLOOR_LEVELS, getFloorByLevel } from "@/data/residences";

interface FloorPickerProps {
  selectedLevel: number;
  hoveredLevel: number | null;
  onSelectLevel: (level: number) => void;
  onHoverLevel: (level: number | null) => void;
  onViewFloorPlan: () => void;
}

export default function FloorPicker({
  selectedLevel,
  hoveredLevel,
  onSelectLevel,
  onHoverLevel,
  onViewFloorPlan,
}: FloorPickerProps) {
  const activeLevel = hoveredLevel ?? selectedLevel;
  const floor = getFloorByLevel(activeLevel);
  const selectedFloor = getFloorByLevel(selectedLevel);
  const availableCount = selectedFloor.apartments.filter((a) => a.status === "Available").length;

  return (
    <>
      {/* Left Side Floor Picker Rail (Desktop / Tablet) */}
      <aside className="pointer-events-auto fixed left-4 top-[42%] z-20 hidden -translate-y-1/2 flex-col rounded-2xl border border-[#c8a46b]/25 bg-[#12100e]/75 p-2.5 shadow-2xl backdrop-blur-xl sm:left-8 md:flex">
        <div className="mb-2 flex items-center gap-2 border-b border-white/10 px-2 pb-2">
          <Layers className="h-3.5 w-3.5 text-[#c8a46b]" />
          <span className="text-[10px] font-semibold tracking-[0.2em] text-[#c8bfae] uppercase">
            Levels
          </span>
        </div>
        <div className="flex max-h-[38vh] min-h-[180px] flex-col gap-0.5 overflow-y-auto pr-1 xl:max-h-[44vh]">
          {FLOOR_LEVELS.map((lvl) => {
            const isSelected = lvl.level === selectedLevel;
            const isHovered = lvl.level === hoveredLevel;
            const isPenthouse = lvl.level >= 15;
            return (
              <button
                key={lvl.level}
                type="button"
                onClick={() => onSelectLevel(lvl.level)}
                onMouseEnter={() => onHoverLevel(lvl.level)}
                onMouseLeave={() => onHoverLevel(null)}
                className={`group flex items-center justify-between gap-4 rounded-lg px-2.5 py-1.5 text-left transition-all ${
                  isSelected
                    ? "bg-[#c8a46b] text-[#110f0d] shadow-md"
                    : isHovered
                      ? "bg-white/10 text-white"
                      : "text-[#cfc7b8] hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="font-mono-tech text-xs font-medium">
                  {String(lvl.level).padStart(2, "0")}
                </span>
                <span
                  className={`text-[10px] tracking-wider uppercase ${
                    isSelected
                      ? "font-semibold text-[#110f0d]"
                      : isPenthouse
                        ? "text-[#c8a46b]"
                        : "text-[#8e8579]"
                  }`}
                >
                  {isPenthouse ? "PH" : `${lvl.apartments.length} units`}
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Bottom Selected Floor Card & Mobile Level Strip */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 px-4 pb-4 sm:px-8 sm:pb-7">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 md:flex-row md:items-end md:justify-between">
          {/* Selected Level Summary Card */}
          <div className="pointer-events-auto w-full max-w-md rounded-2xl border border-[#c8a46b]/30 bg-[#12100e]/82 p-4 shadow-2xl backdrop-blur-xl sm:p-5">
            {/* Mobile Horizontal Floor Pills */}
            <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1 md:hidden">
              {FLOOR_LEVELS.map((lvl) => {
                const isSelected = lvl.level === selectedLevel;
                return (
                  <button
                    key={lvl.level}
                    type="button"
                    onClick={() => onSelectLevel(lvl.level)}
                    className={`shrink-0 rounded-full px-3 py-1 font-mono-tech text-xs transition-all ${
                      isSelected
                        ? "bg-[#c8a46b] font-semibold text-[#110f0d]"
                        : "border border-white/15 bg-white/5 text-[#d6cec0]"
                    }`}
                  >
                    L{String(lvl.level).padStart(2, "0")}
                  </button>
                );
              })}
            </div>

            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-[#c8a46b] uppercase">
                  <Building2 className="h-3.5 w-3.5" />
                  <span>{selectedFloor.collection}</span>
                </div>
                <h2 className="font-serif-editorial mt-1 text-2xl font-medium text-white sm:text-3xl">
                  {selectedFloor.name}
                </h2>
                <p className="mt-1 text-xs text-[#b8afa2]">
                  {availableCount} of {selectedFloor.apartments.length} residences available ·{" "}
                  {selectedFloor.ceilingHeight} ceilings · {selectedFloor.elevationFt} ft elevation
                </p>
              </div>

              {hoveredLevel && hoveredLevel !== selectedLevel && (
                <span className="hidden rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-[#e2c593] sm:inline-block">
                  Hovering {floor.name}
                </span>
              )}
            </div>

            <div className="mt-4 flex items-center gap-3">
              <button
                type="button"
                onClick={onViewFloorPlan}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#c8a46b] px-4 py-2.5 text-xs font-semibold tracking-[0.14em] text-[#110f0d] uppercase transition-all hover:bg-[#dfb97e]"
              >
                <span>View floor plan</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Orbit / Interaction Hint */}
          <div className="hidden items-center gap-3 rounded-full border border-white/10 bg-[#12100e]/65 px-4 py-2 text-[11px] tracking-wide text-[#bdb4a6] backdrop-blur-md lg:flex">
            <span>Drag to orbit</span>
            <span className="h-1 w-1 rounded-full bg-[#c8a46b]" />
            <span>Scroll to zoom</span>
            <span className="h-1 w-1 rounded-full bg-[#c8a46b]" />
            <span>Click any floor on the towers</span>
          </div>
        </div>
      </div>
    </>
  );
}
