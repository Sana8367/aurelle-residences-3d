"use client";

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import TopNav from "@/components/TopNav";
import FloorPicker from "@/components/FloorPicker";
import FloorViewOverlay from "@/components/FloorViewOverlay";
import ApartmentPlanModal from "@/components/ApartmentPlanModal";
import ContactModal from "@/components/ContactModal";
import AboutModal from "@/components/AboutModal";
import LoadingScreen from "@/components/LoadingScreen";
import type { SceneMode, TimeOfDay } from "@/components/BuildingScene";
import { DEFAULT_LEVEL, getFloorByLevel, type Apartment } from "@/data/residences";
import type { TourRoomId } from "@/data/tours";

const BuildingScene = dynamic(() => import("@/components/BuildingScene"), {
  ssr: false,
});

const PanoramaTourModal = dynamic(() => import("@/components/PanoramaTourModal"), {
  ssr: false,
});

export default function HomePage() {
  const [sceneReady, setSceneReady] = useState(false);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>("sunset");
  const [sceneMode, setSceneMode] = useState<SceneMode>("hero");
  const [selectedLevel, setSelectedLevel] = useState<number>(DEFAULT_LEVEL);
  const [hoveredLevel, setHoveredLevel] = useState<number | null>(null);
  const [selectedApartment, setSelectedApartment] = useState<Apartment | null>(null);
  const [hoveredApartmentId, setHoveredApartmentId] = useState<string | null>(null);
  const [planApartment, setPlanApartment] = useState<Apartment | null>(null);
  const [tourRoomId, setTourRoomId] = useState<TourRoomId | null>(null);
  const [contactOpen, setContactOpen] = useState<{ open: boolean; residence?: string; title?: string }>({
    open: false,
  });
  const [aboutOpen, setAboutOpen] = useState(false);
  const [resetTrigger, setResetTrigger] = useState(0);

  // Safety fallback so loading screen never stays stuck on slower GPUs
  useEffect(() => {
    const timer = window.setTimeout(() => setSceneReady(true), 1600);
    return () => window.clearTimeout(timer);
  }, []);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handleSelectLevel = useCallback(
    (level: number, tower?: "West Tower" | "East Tower") => {
      setSelectedLevel(level);
      const floor = getFloorByLevel(level);
      const preferredApt = tower
        ? floor.apartments.find((a) => a.tower === tower) ?? floor.apartments[0]
        : floor.apartments[0];
      setSelectedApartment(preferredApt ?? null);
    },
    []
  );

  const handleViewFloorPlan = useCallback(() => {
    const floor = getFloorByLevel(selectedLevel);
    setSelectedApartment((prev) =>
      prev && prev.level === selectedLevel ? prev : (floor.apartments[0] ?? null)
    );
    setSceneMode("floor");
  }, [selectedLevel]);

  const handleOpenApartmentPlan = useCallback((apt: Apartment) => {
    setSelectedApartment(apt);
    setPlanApartment(apt);
  }, []);

  const handleClickApartmentIn3D = useCallback(
    (apt: Apartment) => {
      if (selectedApartment?.id === apt.id) {
        setPlanApartment(apt);
      } else {
        setSelectedApartment(apt);
      }
    },
    [selectedApartment]
  );

  const formatResidenceLabel = (apt: Apartment) =>
    `${apt.tower} · Level ${String(apt.level).padStart(2, "0")} · Unit ${apt.unitNumber} (${apt.type})`;

  const handleBookFromApartment = useCallback((apt: Apartment) => {
    setSelectedApartment(apt);
    setPlanApartment(null);
    setContactOpen({
      open: true,
      residence: formatResidenceLabel(apt),
      title: `Inquire About Residence ${apt.unitNumber}`,
    });
  }, []);

  const handleOpenTour = useCallback((roomId: TourRoomId = "living-kitchen") => {
    setTourRoomId(roomId);
  }, []);

  const handleResetCamera = useCallback(() => {
    setSceneMode("hero");
    setResetTrigger((n) => n + 1);
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#0c0b0a]">
      <LoadingScreen visible={!sceneReady} />

      {/* Full-Screen 3D Architectural Canvas */}
      <div className="absolute inset-0">
        <BuildingScene
          timeOfDay={timeOfDay}
          sceneMode={sceneMode}
          selectedLevel={selectedLevel}
          hoveredLevel={hoveredLevel}
          selectedApartmentId={selectedApartment?.id ?? null}
          hoveredApartmentId={hoveredApartmentId}
          paused={Boolean(planApartment || tourRoomId || contactOpen.open || aboutOpen)}
          onSelectLevel={handleSelectLevel}
          onHoverLevel={setHoveredLevel}
          onSelectApartment={handleClickApartmentIn3D}
          onHoverApartment={setHoveredApartmentId}
          onSceneReady={handleSceneReady}
          resetTrigger={resetTrigger}
        />
      </div>

      {/* Subtle Edge Vignette for Editorial Readability */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-10 h-32 bg-gradient-to-b from-[#0c0b0a]/75 to-transparent" />
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 h-44 bg-gradient-to-t from-[#0c0b0a]/80 to-transparent" />

      {/* Top Navigation */}
      <TopNav
        timeOfDay={timeOfDay}
        onChangeTimeOfDay={setTimeOfDay}
        onOpenAbout={() => setAboutOpen(true)}
        onOpenContact={() =>
          setContactOpen({
            open: true,
            title: "Contact Private Sales",
            residence: selectedApartment ? formatResidenceLabel(selectedApartment) : undefined,
          })
        }
        onOpenBookViewing={() =>
          setContactOpen({
            open: true,
            title: "Book a Private Viewing",
            residence: selectedApartment ? formatResidenceLabel(selectedApartment) : undefined,
          })
        }
        onOpenTour={() => handleOpenTour("living-kitchen")}
        onResetCamera={handleResetCamera}
      />

      {/* Mode 1: Hero + Floor Picker */}
      {sceneMode === "hero" && (
        <FloorPicker
          selectedLevel={selectedLevel}
          hoveredLevel={hoveredLevel}
          onSelectLevel={handleSelectLevel}
          onHoverLevel={setHoveredLevel}
          onViewFloorPlan={handleViewFloorPlan}
        />
      )}

      {/* Mode 2: Interactive 3D Floor View */}
      {sceneMode === "floor" && (
        <FloorViewOverlay
          selectedLevel={selectedLevel}
          selectedApartment={selectedApartment}
          hoveredApartmentId={hoveredApartmentId}
          onSelectLevel={handleSelectLevel}
          onSelectApartment={setSelectedApartment}
          onHoverApartment={setHoveredApartmentId}
          onOpenApartmentPlan={handleOpenApartmentPlan}
          onOpenTour={() => handleOpenTour("living-kitchen")}
          onBackToHero={() => setSceneMode("hero")}
        />
      )}

      {/* Mode 3: Detailed Apartment Floor Plan Modal */}
      {planApartment && (
        <ApartmentPlanModal
          apartment={planApartment}
          onClose={() => setPlanApartment(null)}
          onBookViewing={handleBookFromApartment}
          onOpenTour={(roomId) => handleOpenTour(roomId ?? "living-kitchen")}
        />
      )}

      {/* Mode 4: 360° Panoramic Room Tour Modal */}
      {tourRoomId && (
        <PanoramaTourModal
          initialRoomId={tourRoomId}
          onClose={() => setTourRoomId(null)}
          onBookViewing={() => {
            const activeApt = planApartment ?? selectedApartment;
            setTourRoomId(null);
            setPlanApartment(null);
            setContactOpen({
              open: true,
              title: "Book a Private Viewing",
              residence: activeApt ? formatResidenceLabel(activeApt) : undefined,
            });
          }}
        />
      )}

      {/* About Modal */}
      {aboutOpen && (
        <AboutModal
          onClose={() => setAboutOpen(false)}
          onBookViewing={() =>
            setContactOpen({
              open: true,
              title: "Book a Private Viewing",
              residence: selectedApartment ? formatResidenceLabel(selectedApartment) : undefined,
            })
          }
        />
      )}

      {/* Contact / Book a Viewing Modal */}
      {contactOpen.open && (
        <ContactModal
          initialResidence={contactOpen.residence}
          title={contactOpen.title}
          onClose={() => setContactOpen({ open: false })}
        />
      )}
    </main>
  );
}
