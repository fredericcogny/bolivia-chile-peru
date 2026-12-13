export type TransportMode = 'flight' | 'van' | '4x4' | 'bus' | 'boat' | 'train' | 'cablecar';

export type VibeTag = 'adventure' | 'photography' | 'food' | 'wildlife' | 'culture' | 'chill';

export type PhotoCategory = 'landscape' | 'activity' | 'food';

export interface TripPhoto {
  category: PhotoCategory;
  url: string;
  caption: string;
  footnote?: string;
  credit: string;
}

export interface OptionalChoice {
  id: string;
  label: string;
  note: string;
}

export interface StopDay {
  day: number;
  date: string;
  weekday: string;
  title: string;
  summary: string;
  highlights: string[];
  overnight: string;
  optionalChoices?: OptionalChoice[];
}

export interface TypicalFood {
  name: string;
  description: string;
  kidAppeal: string;
}

export interface LocalPhrase {
  term: string;
  meaning: string;
  lang: string;
}

export interface StopCulture {
  history: string;
  funFacts: string[];
  typicalFoods: TypicalFood[];
  phrases?: LocalPhrase[];
}

export interface TripStop {
  id: string;
  order: number;
  name: string;
  region: string;
  country: string;
  tagline: string;
  planetId: string;
  dayStart: number;
  dayEnd: number;
  dateStart: string;
  dateEnd: string;
  nights: number;
  extraNightsNote?: string;
  coordinates: [number, number];
  altitudeM: number;
  maxAltitudeM: number;
  tempDayC: number;
  tempNightC: number;
  transportFromPrev: {
    mode: TransportMode;
    label: string;
    duration: string;
    distanceKm: number;
    alternativeRoute?: {
      mode: TransportMode;
      label: string;
      duration: string;
      note: string;
    };
  };
  vibes: VibeTag[];
  familyPitch: {
    teens: string;
    parents: string;
  };
  photos: TripPhoto[];
  days: StopDay[];
  culture: StopCulture;
  bodyHtml: string;
  bodyMarkdown: string;
}

export interface PlanetChapter {
  id: string;
  numeral: string;
  title: string;
  places: string;
  hook: string;
  stops: string[];
}

export interface TripOverview {
  title: string;
  subtitle: string;
  windowLabel: string;
  flexibilityNote?: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  groundNights: number;
  flightNights: number;
  originCity: string;
  countries: string[];
  travelers: {
    total: number;
    adults: number;
    teens: number;
    roster: Array<{ name: string; detail: string }>;
  };
  stats: Array<{ label: string; value: string; detail: string }>;
  planets: PlanetChapter[];
  bodyHtml: string;
}

export interface FlightLeg {
  id: string;
  day: number;
  date: string;
  route: string;
  from: string;
  to: string;
  airline: string;
  duration: string;
  totalEur: number;
  perPersonEur: number;
  baggage: string;
  status: string;
  notes: string;
}

export interface RoutingComparisonOption {
  id: string;
  title: string;
  badge: string;
  flightTotalRangeEur: string;
  perPersonRangeEur: string;
  deltaVsBaseline: string;
  bufferNightNote: string;
  pros: string;
  cons: string;
}

export interface FlightsData {
  title: string;
  subtitle: string;
  currency: string;
  travelers: number;
  legs: FlightLeg[];
  routingComparison?: RoutingComparisonOption[];
  alternativeOption: {
    title: string;
    summary: string;
  };
  bodyHtml: string;
}

export interface HotelTierOption {
  name: string;
  stars: string;
  nightlyPerRoomEur: number;
  totalEur: number;
  highlight: string;
  neighborhood: string;
  coordinates: [number, number];
  photo: string;
  bookingUrl: string;
  mapsUrl: string;
  amenities?: string[];
}

export interface HotelStay {
  stopId: string;
  location: string;
  nights: number;
  dates: string;
  comfortable: HotelTierOption;
  luxury: HotelTierOption;
}

export interface HotelsData {
  title: string;
  subtitle: string;
  roomsPerNight: number;
  totalGroundNights: number;
  stays: HotelStay[];
  bodyHtml: string;
}

export interface TransportOperator {
  name: string;
  url: string;
  note: string;
}

export interface TransportSegment {
  id: string;
  from: string;
  to: string;
  mode: TransportMode;
  modeLabel: string;
  duration: string;
  estCostEur: number;
  languageNote?: string;
  highlights: string;
  operators?: TransportOperator[];
}

export interface TransportData {
  title: string;
  subtitle: string;
  segments: TransportSegment[];
  bodyHtml: string;
}

export interface RestaurantSpot {
  name: string;
  style: string;
  tier: string;
  priceRange: string;
  neighborhood: string;
  signatureDish: string;
  coordinates: [number, number];
  photo: string;
  bookingUrl: string;
  mapsUrl: string;
  note: string;
}

export interface StopRestaurants {
  stopId: string;
  city: string;
  mustTry: string[];
  spots: RestaurantSpot[];
}

export interface RestaurantsData {
  title: string;
  subtitle: string;
  stops: StopRestaurants[];
  bodyHtml: string;
}

export interface PackingData {
  title: string;
  subtitle: string;
  countdown: Array<{
    timeframe: string;
    title: string;
    priority: string;
    detail: string;
  }>;
  packingGroups: Array<{
    id: string;
    title: string;
    items: string[];
  }>;
  bodyHtml: string;
}

export interface BudgetLineItem {
  name: string;
  comfortableEur: number;
  luxuryEur: number;
  note: string;
}

export interface BudgetCategory {
  id: 'flights' | 'transports' | 'tours' | 'accommodation' | 'food';
  label: string;
  icon: string;
  description: string;
  comfortableEur: number;
  luxuryEur: number;
  items: BudgetLineItem[];
}

export interface BudgetUpgrade {
  id: string;
  label: string;
  deltaEur: number;
  defaultEnabled: boolean;
  category: BudgetCategory['id'];
  rationale: string;
}

export interface BudgetData {
  title: string;
  subtitle: string;
  currency: string;
  symbol: string;
  travelers: number;
  durationDays: number;
  groundNights: number;
  categories: BudgetCategory[];
  optionalUpgrades: BudgetUpgrade[];
  bodyHtml: string;
}

export interface DiscussionOption {
  id: string;
  name: string;
  region: string;
  country: string;
  coordinates: [number, number];
  photo: string;
  credit: string;
  daysNeeded: string;
  winterFit: string;
  vibe: string;
  whyCool: string;
  tradeOff: string;
  howToSwap: string;
  mapsUrl: string;
  infoUrl: string;
}

export interface FamilyOptionsData {
  title: string;
  subtitle: string;
  options: DiscussionOption[];
  bodyHtml: string;
}

export interface TripData {
  overview: TripOverview;
  stops: TripStop[];
  flights: FlightsData;
  hotels: HotelsData;
  transport: TransportData;
  restaurants: RestaurantsData;
  packing: PackingData;
  budget: BudgetData;
  options: FamilyOptionsData;
}
