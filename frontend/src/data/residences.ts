export type AvailabilityStatus = "Available" | "Reserved" | "Sold";

export type RoomCategory = "living" | "bedroom" | "bath" | "terrace" | "utility";

export interface PlanRoom {
  id: string;
  label: string;
  dimensions: string;
  areaSqFt: number;
  /** Normalized 0..100 coordinates within the apartment plan canvas */
  x: number;
  y: number;
  w: number;
  h: number;
  category: RoomCategory;
  tourRoomId?: "living-kitchen" | "primary-bedroom" | "terrace-lounge";
}

export interface Apartment {
  id: string;
  unitNumber: string;
  level: number;
  tower: "East Tower" | "West Tower";
  type: string;
  tagline: string;
  areaSqFt: number;
  interiorSqFt: number;
  balconySqFt: number;
  areaSqM: number;
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  exposure: string;
  ceilingHeight: string;
  price: string;
  status: AvailabilityStatus;
  /** Normalized 0..100 footprint inside its tower plate (each tower plate is 100x100) */
  plateRect: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
  /** Highlight features shown on card & plan */
  features: string[];
  rooms: PlanRoom[];
}

export interface FloorLevel {
  level: number;
  name: string;
  collection: string;
  elevationFt: number;
  ceilingHeight: string;
  hasWestTower: boolean;
  hasEastTower: boolean;
  apartments: Apartment[];
}

const PLAN_TEMPLATES: Record<
  "2bed-harbor" | "3bed-corner" | "2bed-courtyard" | "3bed-dual" | "4bed-sky" | "4bed-penthouse",
  PlanRoom[]
> = {
  "2bed-harbor": [
    {
      id: "terrace",
      label: "Harbor Loggia",
      dimensions: "26'0\" × 8'6\"",
      areaSqFt: 220,
      x: 4,
      y: 4,
      w: 92,
      h: 18,
      category: "terrace",
      tourRoomId: "terrace-lounge",
    },
    {
      id: "living",
      label: "Living + Kitchen",
      dimensions: "26'0\" × 19'6\"",
      areaSqFt: 510,
      x: 4,
      y: 22,
      w: 56,
      h: 46,
      category: "living",
      tourRoomId: "living-kitchen",
    },
    {
      id: "primary",
      label: "Primary Suite",
      dimensions: "16'6\" × 14'0\"",
      areaSqFt: 235,
      x: 60,
      y: 22,
      w: 36,
      h: 36,
      category: "bedroom",
      tourRoomId: "primary-bedroom",
    },
    {
      id: "primary-bath",
      label: "Primary Bath",
      dimensions: "11'0\" × 9'0\"",
      areaSqFt: 105,
      x: 60,
      y: 58,
      w: 36,
      h: 18,
      category: "bath",
    },
    {
      id: "bed2",
      label: "Guest Suite",
      dimensions: "13'6\" × 12'0\"",
      areaSqFt: 165,
      x: 4,
      y: 68,
      w: 34,
      h: 28,
      category: "bedroom",
    },
    {
      id: "bath2",
      label: "Guest Bath",
      dimensions: "8'6\" × 7'6\"",
      areaSqFt: 65,
      x: 38,
      y: 68,
      w: 22,
      h: 28,
      category: "bath",
    },
    {
      id: "foyer",
      label: "Foyer + Utility",
      dimensions: "14'0\" × 8'0\"",
      areaSqFt: 115,
      x: 60,
      y: 76,
      w: 36,
      h: 20,
      category: "utility",
    },
  ],
  "3bed-corner": [
    {
      id: "terrace-main",
      label: "Wrap-Around Terrace",
      dimensions: "38'0\" × 9'0\"",
      areaSqFt: 340,
      x: 4,
      y: 4,
      w: 92,
      h: 16,
      category: "terrace",
      tourRoomId: "terrace-lounge",
    },
    {
      id: "living",
      label: "Great Room + Chef's Kitchen",
      dimensions: "30'0\" × 21'0\"",
      areaSqFt: 630,
      x: 4,
      y: 20,
      w: 58,
      h: 44,
      category: "living",
      tourRoomId: "living-kitchen",
    },
    {
      id: "primary",
      label: "Primary Bedroom",
      dimensions: "17'6\" × 15'0\"",
      areaSqFt: 265,
      x: 62,
      y: 20,
      w: 34,
      h: 34,
      category: "bedroom",
      tourRoomId: "primary-bedroom",
    },
    {
      id: "primary-bath",
      label: "Spa Bath + Dressing",
      dimensions: "15'0\" × 11'0\"",
      areaSqFt: 165,
      x: 62,
      y: 54,
      w: 34,
      h: 22,
      category: "bath",
    },
    {
      id: "bed2",
      label: "Bedroom 02",
      dimensions: "14'0\" × 12'6\"",
      areaSqFt: 175,
      x: 4,
      y: 64,
      w: 28,
      h: 32,
      category: "bedroom",
    },
    {
      id: "bed3",
      label: "Bedroom 03 / Study",
      dimensions: "13'0\" × 12'0\"",
      areaSqFt: 155,
      x: 32,
      y: 64,
      w: 26,
      h: 32,
      category: "bedroom",
    },
    {
      id: "bath-gallery",
      label: "Bathrooms + Gallery",
      dimensions: "16'0\" × 10'0\"",
      areaSqFt: 160,
      x: 58,
      y: 76,
      w: 38,
      h: 20,
      category: "utility",
    },
  ],
  "2bed-courtyard": [
    {
      id: "terrace",
      label: "Cypress Balcony",
      dimensions: "22'0\" × 7'6\"",
      areaSqFt: 165,
      x: 4,
      y: 4,
      w: 92,
      h: 16,
      category: "terrace",
      tourRoomId: "terrace-lounge",
    },
    {
      id: "living",
      label: "Living + Dining + Kitchen",
      dimensions: "24'6\" × 18'0\"",
      areaSqFt: 445,
      x: 4,
      y: 20,
      w: 54,
      h: 48,
      category: "living",
      tourRoomId: "living-kitchen",
    },
    {
      id: "primary",
      label: "Primary Bedroom",
      dimensions: "15'6\" × 13'6\"",
      areaSqFt: 210,
      x: 58,
      y: 20,
      w: 38,
      h: 36,
      category: "bedroom",
      tourRoomId: "primary-bedroom",
    },
    {
      id: "primary-bath",
      label: "En-Suite Bath",
      dimensions: "10'6\" × 8'6\"",
      areaSqFt: 90,
      x: 58,
      y: 56,
      w: 38,
      h: 18,
      category: "bath",
    },
    {
      id: "bed2",
      label: "Second Bedroom",
      dimensions: "13'0\" × 11'6\"",
      areaSqFt: 150,
      x: 4,
      y: 68,
      w: 34,
      h: 28,
      category: "bedroom",
    },
    {
      id: "bath2",
      label: "Bath 02 + Laundry",
      dimensions: "12'0\" × 9'0\"",
      areaSqFt: 110,
      x: 38,
      y: 68,
      w: 24,
      h: 28,
      category: "bath",
    },
    {
      id: "foyer",
      label: "Private Entry",
      dimensions: "11'0\" × 7'0\"",
      areaSqFt: 80,
      x: 62,
      y: 74,
      w: 34,
      h: 22,
      category: "utility",
    },
  ],
  "3bed-dual": [
    {
      id: "terrace-se",
      label: "Sunrise Terrace",
      dimensions: "28'0\" × 8'6\"",
      areaSqFt: 240,
      x: 4,
      y: 4,
      w: 62,
      h: 16,
      category: "terrace",
      tourRoomId: "terrace-lounge",
    },
    {
      id: "terrace-nw",
      label: "Sunset Balcony",
      dimensions: "15'0\" × 7'0\"",
      areaSqFt: 105,
      x: 66,
      y: 4,
      w: 30,
      h: 16,
      category: "terrace",
    },
    {
      id: "living",
      label: "Salon + Kitchen Island",
      dimensions: "32'0\" × 20'0\"",
      areaSqFt: 640,
      x: 4,
      y: 20,
      w: 58,
      h: 46,
      category: "living",
      tourRoomId: "living-kitchen",
    },
    {
      id: "primary",
      label: "Primary Wing",
      dimensions: "18'0\" × 15'0\"",
      areaSqFt: 270,
      x: 62,
      y: 20,
      w: 34,
      h: 36,
      category: "bedroom",
      tourRoomId: "primary-bedroom",
    },
    {
      id: "primary-bath",
      label: "Marble Bath Suite",
      dimensions: "14'0\" × 10'0\"",
      areaSqFt: 140,
      x: 62,
      y: 56,
      w: 34,
      h: 20,
      category: "bath",
    },
    {
      id: "bed2",
      label: "Bedroom 02",
      dimensions: "14'0\" × 12'0\"",
      areaSqFt: 168,
      x: 4,
      y: 66,
      w: 28,
      h: 30,
      category: "bedroom",
    },
    {
      id: "bed3",
      label: "Bedroom 03",
      dimensions: "13'6\" × 11'6\"",
      areaSqFt: 155,
      x: 32,
      y: 66,
      w: 26,
      h: 30,
      category: "bedroom",
    },
    {
      id: "utility",
      label: "Powder + Foyer",
      dimensions: "15'0\" × 9'0\"",
      areaSqFt: 135,
      x: 58,
      y: 76,
      w: 38,
      h: 20,
      category: "utility",
    },
  ],
  "4bed-sky": [
    {
      id: "terrace",
      label: "Panoramic Sky Loggia",
      dimensions: "46'0\" × 10'0\"",
      areaSqFt: 460,
      x: 4,
      y: 4,
      w: 92,
      h: 17,
      category: "terrace",
      tourRoomId: "terrace-lounge",
    },
    {
      id: "living",
      label: "Double-Aspect Great Room + Kitchen",
      dimensions: "36'0\" × 23'0\"",
      areaSqFt: 825,
      x: 4,
      y: 21,
      w: 58,
      h: 45,
      category: "living",
      tourRoomId: "living-kitchen",
    },
    {
      id: "primary",
      label: "Primary Harbor Suite",
      dimensions: "19'0\" × 16'0\"",
      areaSqFt: 304,
      x: 62,
      y: 21,
      w: 34,
      h: 34,
      category: "bedroom",
      tourRoomId: "primary-bedroom",
    },
    {
      id: "primary-bath",
      label: "Travertine Spa + Walk-In",
      dimensions: "16'0\" × 11'6\"",
      areaSqFt: 184,
      x: 62,
      y: 55,
      w: 34,
      h: 20,
      category: "bath",
    },
    {
      id: "bed2",
      label: "Bedroom 02",
      dimensions: "14'6\" × 13'0\"",
      areaSqFt: 188,
      x: 4,
      y: 66,
      w: 22,
      h: 30,
      category: "bedroom",
    },
    {
      id: "bed3",
      label: "Bedroom 03",
      dimensions: "14'0\" × 12'6\"",
      areaSqFt: 175,
      x: 26,
      y: 66,
      w: 22,
      h: 30,
      category: "bedroom",
    },
    {
      id: "bed4",
      label: "Library / Bedroom 04",
      dimensions: "13'6\" × 12'0\"",
      areaSqFt: 162,
      x: 48,
      y: 66,
      w: 22,
      h: 30,
      category: "bedroom",
    },
    {
      id: "foyer",
      label: "Private Lift Lobby + Service",
      dimensions: "16'0\" × 10'0\"",
      areaSqFt: 160,
      x: 70,
      y: 75,
      w: 26,
      h: 21,
      category: "utility",
    },
  ],
  "4bed-penthouse": [
    {
      id: "terrace",
      label: "Infinity Plunge Sky Terrace",
      dimensions: "54'0\" × 13'0\"",
      areaSqFt: 702,
      x: 4,
      y: 4,
      w: 92,
      h: 20,
      category: "terrace",
      tourRoomId: "terrace-lounge",
    },
    {
      id: "living",
      label: "Grand Penthouse Salon + Show Kitchen",
      dimensions: "40'0\" × 24'0\"",
      areaSqFt: 960,
      x: 4,
      y: 24,
      w: 60,
      h: 42,
      category: "living",
      tourRoomId: "living-kitchen",
    },
    {
      id: "primary",
      label: "Primary Owner's Sanctuary",
      dimensions: "21'0\" × 17'0\"",
      areaSqFt: 357,
      x: 64,
      y: 24,
      w: 32,
      h: 32,
      category: "bedroom",
      tourRoomId: "primary-bedroom",
    },
    {
      id: "primary-bath",
      label: "Owner's Wellness Spa + Dressing",
      dimensions: "18'0\" × 12'0\"",
      areaSqFt: 216,
      x: 64,
      y: 56,
      w: 32,
      h: 19,
      category: "bath",
    },
    {
      id: "bed2",
      label: "Guest Suite 02",
      dimensions: "15'6\" × 13'6\"",
      areaSqFt: 209,
      x: 4,
      y: 66,
      w: 22,
      h: 30,
      category: "bedroom",
    },
    {
      id: "bed3",
      label: "Guest Suite 03",
      dimensions: "15'0\" × 13'0\"",
      areaSqFt: 195,
      x: 26,
      y: 66,
      w: 22,
      h: 30,
      category: "bedroom",
    },
    {
      id: "bed4",
      label: "Private Study / Suite 04",
      dimensions: "14'6\" × 12'6\"",
      areaSqFt: 181,
      x: 48,
      y: 66,
      w: 20,
      h: 30,
      category: "bedroom",
    },
    {
      id: "foyer",
      label: "Direct Elevator Gallery + Wine Room",
      dimensions: "18'0\" × 12'0\"",
      areaSqFt: 216,
      x: 68,
      y: 75,
      w: 28,
      h: 21,
      category: "utility",
    },
  ],
};

function formatPrice(baseMillions: number): string {
  const formatted = Math.round(baseMillions * 1_000_000).toLocaleString("en-US");
  return `$${formatted}`;
}

function getStatus(level: number, slot: number): AvailabilityStatus {
  if (level === 4 && slot === 1) return "Sold";
  if (level === 6 && slot === 2) return "Reserved";
  if (level === 8 && slot === 0) return "Sold";
  if (level === 10 && slot === 3) return "Reserved";
  if (level === 12 && slot === 1) return "Reserved";
  if (level === 15 && slot === 1) return "Sold";
  return "Available";
}

function buildFloor(level: number): FloorLevel {
  const elevationFt = 28 + (level - 3) * 12;

  if (level >= 15) {
    const isTop = level === 16;
    return {
      level,
      name: `Level ${String(level).padStart(2, "0")}`,
      collection: isTop ? "Crown Penthouse" : "Sky Penthouse",
      elevationFt,
      ceilingHeight: "13' 6\"",
      hasWestTower: false,
      hasEastTower: true,
      apartments: [
        {
          id: `L${level}-PH1`,
          unitNumber: `PH${level}A`,
          level,
          tower: "East Tower",
          type: "4 Bed Sky Penthouse",
          tagline: "Full-horizon harbor panorama with private infinity plunge terrace",
          areaSqFt: 3480,
          interiorSqFt: 2778,
          balconySqFt: 702,
          areaSqM: 323,
          bedrooms: 4,
          bathrooms: 4.5,
          balconies: 2,
          exposure: "360° Harbor & Skyline",
          ceilingHeight: "13' 6\"",
          price: formatPrice(isTop ? 9.85 : 8.6),
          status: "Available",
          plateRect: { x: 4, y: 6, w: 92, h: 42 },
          features: ["Private elevator lobby", "Heated plunge terrace", "Wine cellar", "Boffi show kitchen"],
          rooms: PLAN_TEMPLATES["4bed-penthouse"],
        },
        {
          id: `L${level}-PH2`,
          unitNumber: `PH${level}B`,
          level,
          tower: "East Tower",
          type: "4 Bed Sunset Penthouse",
          tagline: "Cantilevered west-facing glass residence with wrap-around loggia",
          areaSqFt: 3120,
          interiorSqFt: 2560,
          balconySqFt: 560,
          areaSqM: 290,
          bedrooms: 4,
          bathrooms: 4,
          balconies: 2,
          exposure: "South-West Sunset",
          ceilingHeight: "13' 6\"",
          price: formatPrice(isTop ? 8.95 : 7.9),
          status: getStatus(level, 1),
          plateRect: { x: 4, y: 52, w: 92, h: 42 },
          features: ["Private elevator foyer", "Travertine spa bath", "Outdoor summer kitchen"],
          rooms: PLAN_TEMPLATES["4bed-sky"],
        },
      ],
    };
  }

  if (level >= 13) {
    return {
      level,
      name: `Level ${String(level).padStart(2, "0")}`,
      collection: "Skyline Collection",
      elevationFt,
      ceilingHeight: "11' 6\"",
      hasWestTower: false,
      hasEastTower: true,
      apartments: [
        {
          id: `L${level}-A`,
          unitNumber: `${level}A`,
          level,
          tower: "East Tower",
          type: "4 Bed Horizon Residence",
          tagline: "Expansive half-floor residence overlooking the bayside marina",
          areaSqFt: 2790,
          interiorSqFt: 2330,
          balconySqFt: 460,
          areaSqM: 259,
          bedrooms: 4,
          bathrooms: 3.5,
          balconies: 2,
          exposure: "South-East Harbor",
          ceilingHeight: "11' 6\"",
          price: formatPrice(4.85 + (level - 13) * 0.25),
          status: "Available",
          plateRect: { x: 4, y: 6, w: 92, h: 42 },
          features: ["Private lift vestibule", "Double-aspect living salon", "Walk-in dressing suite"],
          rooms: PLAN_TEMPLATES["4bed-sky"],
        },
        {
          id: `L${level}-B`,
          unitNumber: `${level}B`,
          level,
          tower: "East Tower",
          type: "3 Bed Corner",
          tagline: "Dual-aspect corner layout bathed in golden afternoon light",
          areaSqFt: 2140,
          interiorSqFt: 1800,
          balconySqFt: 340,
          areaSqM: 199,
          bedrooms: 3,
          bathrooms: 3,
          balconies: 1,
          exposure: "South-West Sunset",
          ceilingHeight: "11' 6\"",
          price: formatPrice(3.65 + (level - 13) * 0.18),
          status: "Available",
          plateRect: { x: 4, y: 52, w: 50, h: 42 },
          features: ["Wrap-around glass terrace", "Calacatta island kitchen", "Study alcove"],
          rooms: PLAN_TEMPLATES["3bed-corner"],
        },
        {
          id: `L${level}-C`,
          unitNumber: `${level}C`,
          level,
          tower: "East Tower",
          type: "2 Bed Sky Suite",
          tagline: "Refined urban sanctuary framed by bronze floor-to-ceiling glazing",
          areaSqFt: 1580,
          interiorSqFt: 1360,
          balconySqFt: 220,
          areaSqM: 147,
          bedrooms: 2,
          bathrooms: 2.5,
          balconies: 1,
          exposure: "North-East Skyline",
          ceilingHeight: "11' 6\"",
          price: formatPrice(2.55 + (level - 13) * 0.12),
          status: "Reserved",
          plateRect: { x: 58, y: 52, w: 38, h: 42 },
          features: ["Deep harbor loggia", "Fluted walnut millwork", "En-suite guest bedroom"],
          rooms: PLAN_TEMPLATES["2bed-harbor"],
        },
      ],
    };
  }

  const collection = level <= 5 ? "Podium Garden Collection" : "Harbor Mid-Rise Collection";
  const priceStep = (level - 3) * 0.11;

  return {
    level,
    name: `Level ${String(level).padStart(2, "0")}`,
    collection,
    elevationFt,
    ceilingHeight: level <= 5 ? "11' 0\"" : "10' 6\"",
    hasWestTower: true,
    hasEastTower: true,
    apartments: [
      {
        id: `L${level}-A`,
        unitNumber: `${level}A`,
        level,
        tower: "West Tower",
        type: "2 Bed Harbor Suite",
        tagline: "Light-filled waterfront residence above the cypress reflection pool",
        areaSqFt: 1520,
        interiorSqFt: 1300,
        balconySqFt: 220,
        areaSqM: 141,
        bedrooms: 2,
        bathrooms: 2.5,
        balconies: 1,
        exposure: "South-West Marina",
        ceilingHeight: level <= 5 ? "11' 0\"" : "10' 6\"",
        price: formatPrice(1.95 + priceStep),
        status: getStatus(level, 0),
        plateRect: { x: 4, y: 6, w: 44, h: 88 },
        features: ["Travertine foyer", "Calacatta marble island", "Deep waterfront loggia"],
        rooms: PLAN_TEMPLATES["2bed-harbor"],
      },
      {
        id: `L${level}-B`,
        unitNumber: `${level}B`,
        level,
        tower: "West Tower",
        type: "3 Bed Corner",
        tagline: "Signature corner residence with 270° marina and garden views",
        areaSqFt: 2090,
        interiorSqFt: 1750,
        balconySqFt: 340,
        areaSqM: 194,
        bedrooms: 3,
        bathrooms: 3,
        balconies: 1,
        exposure: "South-East Corner",
        ceilingHeight: level <= 5 ? "11' 0\"" : "10' 6\"",
        price: formatPrice(2.85 + priceStep),
        status: getStatus(level, 1),
        plateRect: { x: 52, y: 6, w: 44, h: 88 },
        features: ["Wrap-around terrace", "Primary spa bath", "Convertible third bedroom"],
        rooms: PLAN_TEMPLATES["3bed-corner"],
      },
      {
        id: `L${level}-C`,
        unitNumber: `${level}C`,
        level,
        tower: "East Tower",
        type: "3 Bed Dual-Aspect",
        tagline: "Through-floor East Tower residence catching both sunrise and dusk light",
        areaSqFt: 1980,
        interiorSqFt: 1635,
        balconySqFt: 345,
        areaSqM: 184,
        bedrooms: 3,
        bathrooms: 2.5,
        balconies: 2,
        exposure: "East-West Dual Aspect",
        ceilingHeight: level <= 5 ? "11' 0\"" : "10' 6\"",
        price: formatPrice(2.68 + priceStep),
        status: getStatus(level, 2),
        plateRect: { x: 4, y: 6, w: 48, h: 88 },
        features: ["Two private balconies", "Private elevator corridor", "European oak floors"],
        rooms: PLAN_TEMPLATES["3bed-dual"],
      },
      {
        id: `L${level}-D`,
        unitNumber: `${level}D`,
        level,
        tower: "East Tower",
        type: "2 Bed Courtyard",
        tagline: "Quiet architectural sanctuary overlooking the landscaped podium gardens",
        areaSqFt: 1390,
        interiorSqFt: 1225,
        balconySqFt: 165,
        areaSqM: 129,
        bedrooms: 2,
        bathrooms: 2,
        balconies: 1,
        exposure: "North-East Courtyard",
        ceilingHeight: level <= 5 ? "11' 0\"" : "10' 6\"",
        price: formatPrice(1.78 + priceStep),
        status: getStatus(level, 3),
        plateRect: { x: 56, y: 6, w: 40, h: 88 },
        features: ["Acoustic triple glazing", "Custom fluted millwork", "Walk-in wardrobe"],
        rooms: PLAN_TEMPLATES["2bed-courtyard"],
      },
    ],
  };
}

export const FLOOR_LEVELS: FloorLevel[] = Array.from({ length: 14 }, (_, idx) =>
  buildFloor(16 - idx)
);

export const DEFAULT_LEVEL = 10;

export function getFloorByLevel(level: number): FloorLevel {
  return FLOOR_LEVELS.find((f) => f.level === level) ?? FLOOR_LEVELS[6]!;
}
