export type TourRoomId = "living-kitchen" | "primary-bedroom" | "terrace-lounge";

export interface TourHotspot {
  id: string;
  label: string;
  detail: string;
  /** Spherical coordinates on the inside of the 360 sphere */
  theta: number;
  phi: number;
  targetRoomId?: TourRoomId;
}

export interface TourRoom {
  id: TourRoomId;
  title: string;
  subtitle: string;
  imageUrl: string;
  dimensions: string;
  finishes: string[];
  initialYaw: number;
  hotspots: TourHotspot[];
}

export const TOUR_ROOMS: TourRoom[] = [
  {
    id: "living-kitchen",
    title: "Living + Kitchen",
    subtitle: "Double-Aspect Great Room & Show Kitchen",
    imageUrl: "/panoramas/living-kitchen.jpg",
    dimensions: "30'0\" × 21'0\" · 630 sq ft",
    finishes: [
      "Honed Roman travertine flooring",
      "Calacatta Gold waterfall island",
      "Fluted American walnut cabinetry",
      "Motorized bronze solar shading",
    ],
    initialYaw: 0.25,
    hotspots: [
      {
        id: "island",
        label: "Calacatta Island",
        detail: "Monolithic honed Calacatta Gold marble with integrated Gaggenau induction & brushed brass fixtures.",
        theta: 0.72,
        phi: 1.72,
      },
      {
        id: "glazing",
        label: "Triple-Glazed Curtain Wall",
        detail: "11'6\" floor-to-ceiling low-iron acoustic glass framing unobstructed harbor panoramas.",
        theta: -1.1,
        phi: 1.55,
      },
      {
        id: "to-terrace",
        label: "Step onto Sky Terrace",
        detail: "Move seamlessly through pocket bronze sliders to the cantilevered outdoor loggia.",
        theta: -0.25,
        phi: 1.62,
        targetRoomId: "terrace-lounge",
      },
    ],
  },
  {
    id: "primary-bedroom",
    title: "Primary Bedroom",
    subtitle: "Corner Harbor Sanctuary Suite",
    imageUrl: "/panoramas/primary-bedroom.jpg",
    dimensions: "17'6\" × 15'0\" · 265 sq ft",
    finishes: [
      "Wide-plank European white oak",
      "Custom fluted oak acoustic headboard wall",
      "Recessed 2700K architectural cove lighting",
      "Dual-zone silent hydronic climate control",
    ],
    initialYaw: -0.1,
    hotspots: [
      {
        id: "millwork",
        label: "Fluted Oak Sanctuary Wall",
        detail: "Hand-finished solid European oak battens with concealed perimeter ambient illumination.",
        theta: -0.45,
        phi: 1.56,
      },
      {
        id: "bay-view",
        label: "Corner Marina Aspect",
        detail: "Dual-aspect corner glazing captures sunrise reflections across the harbor.",
        theta: 0.55,
        phi: 1.52,
      },
    ],
  },
  {
    id: "terrace-lounge",
    title: "Sky Terrace",
    subtitle: "Cantilevered Loggia & Plunge Deck",
    imageUrl: "/panoramas/terrace-lounge.jpg",
    dimensions: "38'0\" × 9'0\" · 340 sq ft",
    finishes: [
      "Slip-resistant sandblasted travertine pavers",
      "Heated saltwater infinity-edge plunge pool",
      "Architectural cedar soffit with warm linear LED",
      "Frameless laminated structural glass balustrade",
    ],
    initialYaw: -0.35,
    hotspots: [
      {
        id: "pool",
        label: "Infinity Plunge Edge",
        detail: "Year-round heated saltwater plunge basin aligned to the western sunset horizon.",
        theta: -0.78,
        phi: 1.76,
      },
      {
        id: "to-living",
        label: "Enter Living + Kitchen",
        detail: "Return inside to the great room and chef's show kitchen.",
        theta: 1.2,
        phi: 1.58,
        targetRoomId: "living-kitchen",
      },
    ],
  },
];
