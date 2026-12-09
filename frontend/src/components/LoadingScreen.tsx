"use client";

import React from "react";

export default function LoadingScreen({ visible }: { visible: boolean }) {
  return (
    <div
      className={`pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0c0b0a] transition-opacity duration-700 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className="flex items-center gap-3">
        <span className="h-2.5 w-2.5 rotate-45 bg-[#c8a46b] animate-pulse" />
        <span className="font-serif-editorial text-4xl font-medium tracking-[0.28em] text-[#f5f1ea]">
          AURELLE
        </span>
      </div>
      <p className="mt-3 text-[11px] tracking-[0.26em] text-[#9f9689] uppercase">
        Preparing Architectural 3D Model
      </p>
      <div className="mt-6 h-[1px] w-44 overflow-hidden bg-white/10">
        <div className="h-full w-1/2 animate-[pulse_1.4s_ease-in-out_infinite] bg-[#c8a46b]" />
      </div>
    </div>
  );
}
