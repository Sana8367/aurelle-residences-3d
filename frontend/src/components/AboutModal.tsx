"use client";

import React from "react";
import { Building, Compass, Sparkles, Waves, X } from "lucide-react";

interface AboutModalProps {
  onClose: () => void;
  onBookViewing: () => void;
}

export default function AboutModal({ onClose, onBookViewing }: AboutModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6">
      <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#c8a46b]/35 bg-[#13110f] p-6 shadow-2xl sm:p-10">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 rounded-full border border-white/15 bg-white/5 p-2 text-[#d6cec0] transition-colors hover:border-[#c8a46b] hover:text-white"
          aria-label="Close about"
        >
          <X className="h-5 w-5" />
        </button>

        <p className="text-[10px] font-semibold tracking-[0.25em] text-[#c8a46b] uppercase">
          Architectural Monograph
        </p>
        <h2 className="font-serif-editorial mt-2 text-4xl font-medium text-white">
          AURELLE — Waterfront Sanctuary
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-[#cfc7b8]">
          Rising from a sculpted Roman travertine podium along the Bayside Marina, Aurelle pairs
          two rotated bronze-and-limestone residential towers—West Tower (12 levels) and East
          Tower (16 levels)—carefully angled so every residence captures uninterrupted harbor
          light and sunset horizon reflections.
        </p>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <Building className="h-5 w-5 text-[#c8a46b]" />
            <h3 className="mt-3 text-sm font-semibold text-white">Sculpted Dual Towers</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#a89f93]">
              50 bespoke residences ranging from 2-bedroom harbor suites to 3,480 sq ft sky
              penthouses with private infinity plunge terraces.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <Waves className="h-5 w-5 text-[#c8a46b]" />
            <h3 className="mt-3 text-sm font-semibold text-white">Private Podium &amp; Spa</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#a89f93]">
              Two-level landscaped podium featuring a cypress reflection court, thermal wellness
              circuit, private marina promenade, and 24-hour concierge.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <Sparkles className="h-5 w-5 text-[#c8a46b]" />
            <h3 className="mt-3 text-sm font-semibold text-white">Curated Materiality</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#a89f93]">
              Honed Roman travertine, fluted American walnut cabinetry, Calacatta Gold marble
              islands, and triple-glazed low-iron bronze curtain walls.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <Compass className="h-5 w-5 text-[#c8a46b]" />
            <h3 className="mt-3 text-sm font-semibold text-white">Delivery Q4 2027</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#a89f93]">
              Private gallery previews now open by appointment. Explore any level in 3D or walk
              through our 360° interiors before visiting in person.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
          <p className="text-xs text-[#9f9689]">180 Bayside Promenade · Harborfront District</p>
          <button
            type="button"
            onClick={() => {
              onClose();
              onBookViewing();
            }}
            className="rounded-full bg-[#c8a46b] px-6 py-2.5 text-xs font-semibold tracking-[0.14em] text-[#110f0d] uppercase transition-all hover:bg-[#dfb97e]"
          >
            Schedule Private Viewing
          </button>
        </div>
      </div>
    </div>
  );
}
