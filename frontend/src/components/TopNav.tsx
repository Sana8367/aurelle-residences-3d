"use client";

import React from "react";
import { Compass, Moon, RotateCcw, Sun, Sunset } from "lucide-react";
import type { TimeOfDay } from "./BuildingScene";

interface TopNavProps {
  timeOfDay: TimeOfDay;
  onChangeTimeOfDay: (t: TimeOfDay) => void;
  onOpenAbout: () => void;
  onOpenContact: () => void;
  onOpenBookViewing: () => void;
  onOpenTour: () => void;
  onResetCamera: () => void;
}

export default function TopNav({
  timeOfDay,
  onChangeTimeOfDay,
  onOpenAbout,
  onOpenContact,
  onOpenBookViewing,
  onOpenTour,
  onResetCamera,
}: TopNavProps) {
  const lightModes: Array<{ id: TimeOfDay; label: string; icon: React.ReactNode }> = [
    { id: "day", label: "Day", icon: <Sun className="h-3.5 w-3.5" /> },
    { id: "sunset", label: "Sunset", icon: <Sunset className="h-3.5 w-3.5" /> },
    { id: "night", label: "Night", icon: <Moon className="h-3.5 w-3.5" /> },
  ];

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 px-4 pt-4 sm:px-8 sm:pt-6">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        {/* Brand Identity */}
        <div className="pointer-events-auto flex items-center gap-4">
          <button
            type="button"
            onClick={onResetCamera}
            className="group text-left focus:outline-none"
            title="Reset 3D camera"
          >
            <div className="flex items-center gap-2.5">
              <span className="inline-block h-2 w-2 rotate-45 bg-[#c8a46b] transition-transform group-hover:rotate-90" />
              <span className="font-serif-editorial text-2xl font-medium tracking-[0.22em] text-[#f5f1ea] sm:text-3xl">
                AURELLE
              </span>
            </div>
            <p className="mt-0.5 hidden text-[11px] tracking-[0.14em] text-[#c8bfae] uppercase xl:block">
              Sculpted waterfront residences where light meets harbor
            </p>
          </button>
        </div>

        {/* Center Lighting Switch (Desktop) */}
        <div className="pointer-events-auto hidden items-center gap-1 rounded-full border border-[#c8a46b]/25 bg-[#12100e]/75 p-1 backdrop-blur-xl lg:flex">
          {lightModes.map((mode) => {
            const active = timeOfDay === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => onChangeTimeOfDay(mode.id)}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium tracking-wide transition-all xl:px-3.5 ${
                  active
                    ? "bg-[#c8a46b] text-[#110f0d] shadow-sm"
                    : "text-[#cfc7b8] hover:text-white"
                }`}
              >
                {mode.icon}
                <span>{mode.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={onResetCamera}
            className="ml-1 flex items-center gap-1 rounded-full border-l border-white/10 pl-3 pr-2.5 py-1.5 text-xs text-[#cfc7b8] transition-colors hover:text-[#e2c593]"
            title="Reset 3D view"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Navigation Links + Primary CTA */}
        <nav className="pointer-events-auto flex items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={onOpenAbout}
            className="hidden whitespace-nowrap rounded-full px-3 py-2 text-xs font-medium tracking-[0.12em] text-[#e8e1d5] uppercase transition-colors hover:bg-white/10 sm:inline-flex"
          >
            About
          </button>
          <button
            type="button"
            onClick={onOpenTour}
            className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-[#12100e]/65 px-3 py-2 text-xs font-medium tracking-[0.1em] text-[#e8e1d5] uppercase backdrop-blur-md transition-colors hover:border-[#c8a46b]/60 hover:text-[#f2d6a2] md:inline-flex"
          >
            <Compass className="h-3.5 w-3.5 text-[#c8a46b]" />
            <span>360° Tour</span>
          </button>
          <button
            type="button"
            onClick={onOpenContact}
            className="hidden whitespace-nowrap rounded-full px-3 py-2 text-xs font-medium tracking-[0.12em] text-[#e8e1d5] uppercase transition-colors hover:bg-white/10 sm:inline-flex"
          >
            Contact
          </button>
          <button
            type="button"
            onClick={onOpenBookViewing}
            className="whitespace-nowrap rounded-full bg-[#c8a46b] px-3.5 py-2 text-[11px] font-semibold tracking-[0.12em] text-[#110f0d] uppercase shadow-lg shadow-black/30 transition-all hover:bg-[#dcba82] sm:px-5 sm:py-2.5 sm:text-xs"
          >
            Book a viewing
          </button>
        </nav>
      </div>

      {/* Mobile Lighting & Quick Menu Row */}
      <div className="pointer-events-auto mt-2 flex items-center justify-between gap-1.5 lg:hidden">
        <div className="flex items-center gap-0.5 rounded-full border border-[#c8a46b]/25 bg-[#12100e]/75 p-0.5 backdrop-blur-xl sm:gap-1 sm:p-1">
          {lightModes.map((mode) => {
            const active = timeOfDay === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => onChangeTimeOfDay(mode.id)}
                className={`flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-medium transition-all sm:px-2.5 sm:text-[11px] ${
                  active ? "bg-[#c8a46b] text-[#110f0d]" : "text-[#cfc7b8]"
                }`}
              >
                <span className="hidden sm:inline">{mode.icon}</span>
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 sm:hidden">
          <button
            type="button"
            onClick={onOpenAbout}
            className="rounded-full border border-white/15 bg-[#12100e]/75 px-2.5 py-1 text-[10px] font-medium text-[#e8e1d5] backdrop-blur-md"
          >
            About
          </button>
          <button
            type="button"
            onClick={onOpenContact}
            className="rounded-full border border-white/15 bg-[#12100e]/75 px-2.5 py-1 text-[10px] font-medium text-[#e8e1d5] backdrop-blur-md"
          >
            Contact
          </button>
          <button
            type="button"
            onClick={onOpenTour}
            className="rounded-full border border-[#c8a46b]/40 bg-[#12100e]/75 px-2.5 py-1 text-[10px] font-medium text-[#e2c593] backdrop-blur-md"
          >
            360°
          </button>
        </div>
      </div>
    </header>
  );
}
