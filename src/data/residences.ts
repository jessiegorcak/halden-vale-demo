export interface FloorTier {
  id: string;
  name: string;
  levels: string;
  topPct: number;
  heightPct: number;
  priceCad: number;
  priceLabel: string;
  interiorSqFt: number;
  terraceSqFt: number;
  beds: string;
  baths: string;
  exposure: string;
  status: "Available" | "Limited" | "Last Residence";
  availableCount: number;
  totalCount: number;
  ceilingHeight: string;
  planId: string;
  summary: string;
  highlights: string[];
}

export const FLOOR_TIERS: FloorTier[] = [
  {
    id: "crown-duplex",
    name: "The Crown Duplex Penthouse",
    levels: "Levels 41 – 42",
    topPct: 6.5,
    heightPct: 7.5,
    priceCad: 18900000,
    priceLabel: "$18,900,000",
    interiorSqFt: 5420,
    terraceSqFt: 1680,
    beds: "4 Bed + Study",
    baths: "5.5 Bath",
    exposure: "360° Inlet, Stanley Park & Skyline",
    status: "Last Residence",
    availableCount: 1,
    totalCount: 1,
    ceilingHeight: "13 ft 6 in Double-Height Great Room",
    planId: "crown-41",
    summary: "Two crowning levels sculpted in honed Roman travertine and curved low-iron glass, complete with a private rooftop infinity plunge pool and direct elevator foyer.",
    highlights: [
      "Private rooftop infinity plunge pool & linear fire court",
      "600-bottle temperature-controlled architectural wine gallery",
      "Private 4-car subterranean climate-controlled vault"
    ]
  },
  {
    id: "sky-penthouses",
    name: "The Sky Penthouse Collection",
    levels: "Levels 37 – 40",
    topPct: 14.5,
    heightPct: 12.5,
    priceCad: 11450000,
    priceLabel: "$11,450,000",
    interiorSqFt: 4120,
    terraceSqFt: 840,
    beds: "3 Bed + Library",
    baths: "4.5 Bath",
    exposure: "360° Full-Floor Panoramic",
    status: "Limited",
    availableCount: 2,
    totalCount: 4,
    ceilingHeight: "11 ft 6 in Clear Architectural Glass",
    planId: "crown-41",
    summary: "Uninterrupted full-floor residences floating above the harbour mist line with wraparound cantilevered limestone loggias.",
    highlights: [
      "Direct dual-elevator private marble foyer",
      "Honed Calacatta Viola monolithic chef kitchen + wok scullery",
      "Radiant limestone flooring with circadian lighting scenes"
    ]
  },
  {
    id: "half-floor-estates",
    name: "Half-Floor Waterfront Estates",
    levels: "Levels 29 – 36",
    topPct: 27.5,
    heightPct: 18.5,
    priceCad: 6280000,
    priceLabel: "$6,280,000",
    interiorSqFt: 3280,
    terraceSqFt: 420,
    beds: "3 Bed + Den",
    baths: "3.5 Bath",
    exposure: "North-West Inlet & Stanley Park",
    status: "Available",
    availableCount: 3,
    totalCount: 14,
    ceilingHeight: "10 ft 8 in Sculpted Oak Ceilings",
    planId: "estate-34b",
    summary: "Two residences per floor oriented directly toward the Lions Gate Bridge, North Shore peaks, and golden-hour water reflections.",
    highlights: [
      "270-degree corner great room with bookmatched travertine hearth",
      "Primary sanctuary with private sunset terrace & steam room",
      "Concealed German integrated culinary suite"
    ]
  },
  {
    id: "harbour-sky",
    name: "The Harbour Sky Residences",
    levels: "Levels 19 – 28",
    topPct: 46.5,
    heightPct: 18.5,
    priceCad: 3650000,
    priceLabel: "$3,650,000",
    interiorSqFt: 2140,
    terraceSqFt: 280,
    beds: "2 Bed + Den",
    baths: "2.5 Bath",
    exposure: "North-West Harbour & Mountains",
    status: "Available",
    availableCount: 5,
    totalCount: 18,
    ceilingHeight: "10 ft 2 in Floor-to-Ceiling Glazing",
    planId: "harbour-24a",
    summary: "Refined architectural proportions designed for effortless lock-and-leave waterfront living with deep outdoor dining loggias.",
    highlights: [
      "Wide-plank European white oak floors throughout",
      "Integrated outdoor infrared terrace heating for four-season use",
      "Two side-by-side EV-ready parking stalls + private wine locker"
    ]
  },
  {
    id: "seawall-collection",
    name: "The Seawall Collection",
    levels: "Levels 08 – 18",
    topPct: 65.5,
    heightPct: 16.0,
    priceCad: 2450000,
    priceLabel: "$2,450,000",
    interiorSqFt: 1620,
    terraceSqFt: 210,
    beds: "2 Bed",
    baths: "2 Bath",
    exposure: "Coal Harbour Marina & Seawall",
    status: "Limited",
    availableCount: 2,
    totalCount: 11,
    ceilingHeight: "9 ft 10 in Recessed Cove Lighting",
    planId: "harbour-24a",
    summary: "Intimate connection to the Coal Harbour marina masts, swaying Douglas firs, and the tranquil rhythm of the seawall below.",
    highlights: [
      "Direct sightlines over Coal Harbour yacht slips",
      "Fluted walnut millwork & brushed champagne bronze hardware",
      "Priority access to private 60-ft marina berths"
    ]
  }
];

export interface PanoHotspot {
  id: string;
  yaw: number;
  pitch: number;
  label: string;
  sublabel: string;
  targetRoomId?: string;
  detail?: string;
}

export interface PanoRoom {
  id: string;
  name: string;
  subtitle: string;
  elevation: string;
  image: string;
  initialYaw: number;
  initialPitch: number;
  description: string;
  specs: { label: string; value: string }[];
  hotspots: PanoHotspot[];
}

export const PANO_ROOMS: PanoRoom[] = [
  {
    id: "great-room",
    name: "Penthouse Great Room",
    subtitle: "Level 41 · 270° Burrard Inlet Panorama",
    elevation: "442 FT ELEVATION",
    image: "/media/pano-living.webp",
    initialYaw: 0,
    initialPitch: -2,
    description: "Curved acoustic European oak ceiling meets bookmatched Roman travertine and uninterrupted sunset glazing across the harbour.",
    specs: [
      { label: "Clear Span", value: "48 ft × 26 ft" },
      { label: "Glazing", value: "Triple-Pane Low-Iron" },
      { label: "Flooring", value: "Honed Roman Travertine" }
    ],
    hotspots: [
      {
        id: "to-kitchen",
        yaw: 52,
        pitch: -4,
        label: "Chef's Kitchen & Wine Gallery",
        sublabel: "Step into culinary wing",
        targetRoomId: "chefs-kitchen"
      },
      {
        id: "to-terrace",
        yaw: -48,
        pitch: -3,
        label: "Cantilevered Sky Terrace",
        sublabel: "Step outdoors to plunge pool",
        targetRoomId: "sky-terrace"
      },
      {
        id: "hearth-detail",
        yaw: 0,
        pitch: -8,
        label: "Bookmatched Travertine Hearth",
        sublabel: "Material specification",
        detail: "Quarried in Tivoli, Italy. Hand-honed monolithic slabs framing a 96-inch architectural linear ribbon fireplace."
      }
    ]
  },
  {
    id: "chefs-kitchen",
    name: "Chef's Kitchen & Wine Gallery",
    subtitle: "Level 41 · Calacatta Viola & Fluted Walnut",
    elevation: "442 FT ELEVATION",
    image: "/media/pano-kitchen.webp",
    initialYaw: -6,
    initialPitch: -4,
    description: "A sculpted monolithic Calacatta Viola island anchors the culinary gallery, backed by fluted dark walnut millwork and a 600-bottle cellar.",
    specs: [
      { label: "Island Slab", value: "Honed Calacatta Viola" },
      { label: "Wine Vault", value: "600-Bottle Dual-Zone" },
      { label: "Millwork", value: "Fluted Smoked Walnut" }
    ],
    hotspots: [
      {
        id: "back-great-room",
        yaw: 68,
        pitch: -4,
        label: "Return to Great Room",
        sublabel: "Main living & dining gallery",
        targetRoomId: "great-room"
      },
      {
        id: "to-terrace-from-kitchen",
        yaw: 18,
        pitch: 0,
        label: "Sky Terrace & Plunge Pool",
        sublabel: "Outdoor entertaining deck",
        targetRoomId: "sky-terrace"
      },
      {
        id: "wine-detail",
        yaw: -36,
        pitch: 2,
        label: "600-Bottle Wine Gallery",
        sublabel: "Climate specification",
        detail: "Floor-to-ceiling bronzed glass enclosure with vibration-isolated cedar racking and whisper-quiet humidity control."
      }
    ]
  },
  {
    id: "sky-terrace",
    name: "Cantilevered Sky Terrace",
    subtitle: "Level 42 · Sunken Fire Court & Plunge Pool",
    elevation: "456 FT ELEVATION",
    image: "/media/pano-terrace.webp",
    initialYaw: 0,
    initialPitch: -6,
    description: "1,680 square feet of heated travertine deck suspended above Coal Harbour, with an infinity plunge pool mirroring the sunset.",
    specs: [
      { label: "Outdoor Area", value: "1,680 sq ft" },
      { label: "Water Feature", value: "Heated Infinity Plunge Pool" },
      { label: "Fire Lounge", value: "Sunken 10-Seat Travertine Pit" }
    ],
    hotspots: [
      {
        id: "back-to-living",
        yaw: -62,
        pitch: -3,
        label: "Enter Penthouse Great Room",
        sublabel: "Return inside",
        targetRoomId: "great-room"
      },
      {
        id: "pool-detail",
        yaw: 34,
        pitch: -10,
        label: "Heated Infinity Plunge Pool",
        sublabel: "Architectural feature",
        detail: "Saltwater infinity-edge plunge pool lined in dark basalt mosaic with year-round geothermal heating."
      }
    ]
  }
];

export interface FloorPlanRoom {
  id: string;
  name: string;
  dimensions: string;
  x: number;
  y: number;
  finish: string;
  description: string;
  previewImage: string;
}

export interface FloorPlan {
  id: string;
  code: string;
  title: string;
  levels: string;
  priceCad: number;
  priceLabel: string;
  interiorSqFt: number;
  terraceSqFt: number;
  beds: string;
  baths: string;
  exposure: string;
  rooms: FloorPlanRoom[];
}

export const FLOOR_PLANS: FloorPlan[] = [
  {
    id: "harbour-24a",
    code: "PLAN 24A",
    title: "Harbour Sky Residence",
    levels: "Levels 19 – 28",
    priceCad: 3650000,
    priceLabel: "$3,650,000",
    interiorSqFt: 2140,
    terraceSqFt: 280,
    beds: "2 Bed + Den",
    baths: "2.5 Bath",
    exposure: "North-West Harbour",
    rooms: [
      {
        id: "24a-great",
        name: "Harbour Great Room",
        dimensions: "28.5 ft × 19.0 ft",
        x: 34,
        y: 34,
        finish: "Wide-plank European white oak & travertine hearth",
        description: "Corner floor-to-ceiling glazing capturing Lions Gate Bridge sunsets and North Shore alpine peaks.",
        previewImage: "/media/pano-living.webp"
      },
      {
        id: "24a-kitchen",
        name: "Architectural Kitchen",
        dimensions: "17.3 ft × 13.2 ft",
        x: 68,
        y: 36,
        finish: "Honed Calacatta Viola stone & fluted walnut",
        description: "Monolithic 11-foot island with concealed German integrated induction, steam oven, and integrated wine column.",
        previewImage: "/media/pano-kitchen.webp"
      },
      {
        id: "24a-primary",
        name: "Primary Waterfront Suite",
        dimensions: "19.0 ft × 15.7 ft",
        x: 28,
        y: 72,
        finish: "Fluted oak paneling & private limestone spa bath",
        description: "Corner suite with direct harbour sightlines, bespoke dressing gallery, and radiant heated travertine ensuite.",
        previewImage: "/media/primary-suite.webp"
      },
      {
        id: "24a-loggia",
        name: "Sunset Loggia",
        dimensions: "28.0 ft × 10.0 ft",
        x: 34,
        y: 12,
        finish: "Heated travertine pavers & frameless glass",
        description: "Recessed four-season outdoor room with flush ceiling infrared heaters and natural gas BBQ connection.",
        previewImage: "/media/pano-terrace.webp"
      }
    ]
  },
  {
    id: "estate-34b",
    code: "PLAN 34B",
    title: "Half-Floor Waterfront Estate",
    levels: "Levels 29 – 36",
    priceCad: 6280000,
    priceLabel: "$6,280,000",
    interiorSqFt: 3280,
    terraceSqFt: 420,
    beds: "3 Bed + Den",
    baths: "3.5 Bath",
    exposure: "270° North, West & South",
    rooms: [
      {
        id: "34b-salon",
        name: "Panoramic Salon & Dining",
        dimensions: "38.0 ft × 21.5 ft",
        x: 38,
        y: 33,
        finish: "Bookmatched Roman travertine & acoustic oak ceiling",
        description: "Sweeping half-floor entertaining gallery framed by three uninterrupted exposures over water and forest.",
        previewImage: "/media/pano-living.webp"
      },
      {
        id: "34b-culinary",
        name: "Show Kitchen & Wok Scullery",
        dimensions: "22.0 ft × 14.5 ft",
        x: 72,
        y: 35,
        finish: "Calacatta Viola stone & bronze glass wine wall",
        description: "Dual-kitchen arrangement separating formal hosting from heavy culinary prep with dedicated ventilation.",
        previewImage: "/media/pano-kitchen.webp"
      },
      {
        id: "34b-primary",
        name: "Primary Wing & Dressing Room",
        dimensions: "23.3 ft × 16.5 ft",
        x: 26,
        y: 74,
        finish: "Custom oak millwork, steam shower & soaking tub",
        description: "Privately buffered west-wing sanctuary with dual vanities, heated stone floors, and Stanley Park views.",
        previewImage: "/media/primary-suite.webp"
      },
      {
        id: "34b-terrace",
        name: "Cantilevered Sky Loggia",
        dimensions: "42.0 ft × 10.0 ft",
        x: 42,
        y: 11,
        finish: "Honed travertine deck & architectural linear fire",
        description: "Seamless zero-threshold sliding glass doors extend the living gallery directly into the coastal air.",
        previewImage: "/media/pano-terrace.webp"
      }
    ]
  },
  {
    id: "crown-41",
    code: "PENTHOUSE 41",
    title: "The Crown Full-Floor Residence",
    levels: "Levels 41 – 42",
    priceCad: 18900000,
    priceLabel: "$18,900,000",
    interiorSqFt: 5420,
    terraceSqFt: 1680,
    beds: "4 Bed + Study",
    baths: "5.5 Bath",
    exposure: "360° Full Horizon",
    rooms: [
      {
        id: "41-great",
        name: "Double-Height Great Room",
        dimensions: "48.0 ft × 26.0 ft",
        x: 38,
        y: 35,
        finish: "13.5 ft curved oak ceiling & 96 in travertine fireplace",
        description: "Sculptural crown living space commanding uninterrupted 360-degree views from English Bay to Mount Baker.",
        previewImage: "/media/pano-living.webp"
      },
      {
        id: "41-kitchen",
        name: "Chef's Gallery & 600-Bottle Vault",
        dimensions: "26.0 ft × 17.0 ft",
        x: 73,
        y: 38,
        finish: "Monolithic Calacatta Viola & climate wine gallery",
        description: "Museum-grade culinary wing engineered for private chef dinners and serious oenophile collections.",
        previewImage: "/media/pano-kitchen.webp"
      },
      {
        id: "41-primary",
        name: "North-West Primary Pavilion",
        dimensions: "26.7 ft × 19.0 ft",
        x: 24,
        y: 74,
        finish: "Fluted oak sanctuary, private study & spa suite",
        description: "Occupying the entire southwest corner with sunrise-to-sunset glass, private balcony, and bespoke leather-lined dressing room.",
        previewImage: "/media/primary-suite.webp"
      },
      {
        id: "41-sky",
        name: "Rooftop Pool & Sunken Fire Court",
        dimensions: "54.0 ft × 31.0 ft",
        x: 50,
        y: 12,
        finish: "Heated infinity plunge pool & sunken travertine lounge",
        description: "Private 1,680 sq ft rooftop estate suspended 456 feet above Burrard Inlet.",
        previewImage: "/media/pano-terrace.webp"
      }
    ]
  }
];

export interface NeighbourhoodPoi {
  id: string;
  name: string;
  category: "Marina & Seawall" | "Dining" | "Aviation & Transit" | "Culture & Luxury" | "Wellness";
  distance: string;
  time: string;
  x: number;
  y: number;
  note: string;
}

export const NEIGHBOURHOOD_POIS: NeighbourhoodPoi[] = [
  {
    id: "marina",
    name: "Coal Harbour Marina",
    category: "Marina & Seawall",
    distance: "140 m",
    time: "2 min walk",
    x: 42,
    y: 42,
    note: "Private deep-water slips accommodating yachts up to 110 ft directly below the promenade."
  },
  {
    id: "stanley-park",
    name: "Stanley Park Seawall Entrance",
    category: "Marina & Seawall",
    distance: "260 m",
    time: "3 min walk",
    x: 19,
    y: 34,
    note: "Immediate access to 1,000 acres of ancient temperate rainforest and the 9 km waterfront seawall."
  },
  {
    id: "seaplane",
    name: "Vancouver Harbour Flight Centre",
    category: "Aviation & Transit",
    distance: "420 m",
    time: "4 min walk",
    x: 68,
    y: 47,
    note: "Direct floatplane departures to Victoria, Whistler, and Gulf Island estates in under 35 minutes."
  },
  {
    id: "helijet",
    name: "Waterfront Heliport Terminal",
    category: "Aviation & Transit",
    distance: "950 m",
    time: "4 min drive",
    x: 84,
    y: 52,
    note: "Private helicopter charters to YVR South Terminal, Whistler Blackcomb, and Vancouver Island."
  },
  {
    id: "alberni",
    name: "Alberni Street Luxury Zone",
    category: "Culture & Luxury",
    distance: "480 m",
    time: "5 min walk",
    x: 54,
    y: 74,
    note: "Vancouver's premier haute horlogerie, couture flagships, and Michelin-starred dining corridor."
  },
  {
    id: "dining-waterfront",
    name: "Five Sails & Cardero's Waterfront",
    category: "Dining",
    distance: "310 m",
    time: "4 min walk",
    x: 59,
    y: 53,
    note: "Acclaimed Pacific Northwest seafood, grand cru cellars, and harbour-view terraces."
  },
  {
    id: "art-gallery",
    name: "Vancouver Art Gallery & Orpheum",
    category: "Culture & Luxury",
    distance: "880 m",
    time: "9 min walk",
    x: 66,
    y: 83,
    note: "Flagship exhibitions, symphony performances, and private collectors' previews."
  },
  {
    id: "wellness-club",
    name: "Terminal City & Private Thermal Spa",
    category: "Wellness",
    distance: "520 m",
    time: "6 min walk",
    x: 74,
    y: 66,
    note: "Private members' athletic club, Nordic hydrotherapy circuit, and squash courts."
  }
];
