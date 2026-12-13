import YAML from 'yaml';
import { marked } from 'marked';
import type {
  BudgetData,
  FamilyOptionsData,
  FlightsData,
  HotelsData,
  PackingData,
  RestaurantsData,
  TransportData,
  TripData,
  TripOverview,
  TripStop,
} from './types';

export function parseMarkdownDocument<T>(raw: string): { frontmatter: T; bodyMarkdown: string; bodyHtml: string } {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    throw new Error('Markdown document is missing YAML frontmatter delimited by ---');
  }
  const frontmatter = YAML.parse(match[1]) as T;
  const bodyMarkdown = match[2].trim();
  const bodyHtml = marked.parse(bodyMarkdown, { async: false }) as string;
  return { frontmatter, bodyMarkdown, bodyHtml };
}

const rawFiles = import.meta.glob<string>('../../../trip/**/*.md', {
  query: '?raw',
  eager: true,
  import: 'default',
});

function getRawBySuffix(suffix: string): string {
  const entry = Object.entries(rawFiles).find(([path]) => path.endsWith(suffix));
  if (!entry) {
    throw new Error(`Missing required trip Markdown file ending with: ${suffix}`);
  }
  return entry[1];
}

export function loadTripData(): TripData {
  const overviewParsed = parseMarkdownDocument<Omit<TripOverview, 'bodyHtml'>>(getRawBySuffix('trip/overview.md'));
  const overview: TripOverview = {
    ...overviewParsed.frontmatter,
    bodyHtml: overviewParsed.bodyHtml,
  };

  const stopEntries = Object.entries(rawFiles)
    .filter(([path]) => path.includes('/trip/stops/') && path.endsWith('.md'))
    .map(([, raw]) => {
      const parsed = parseMarkdownDocument<Omit<TripStop, 'bodyHtml' | 'bodyMarkdown'>>(raw);
      return {
        ...parsed.frontmatter,
        bodyMarkdown: parsed.bodyMarkdown,
        bodyHtml: parsed.bodyHtml,
      } as TripStop;
    })
    .sort((a, b) => a.order - b.order);

  const flightsParsed = parseMarkdownDocument<Omit<FlightsData, 'bodyHtml'>>(getRawBySuffix('trip/logistics/flights.md'));
  const hotelsParsed = parseMarkdownDocument<Omit<HotelsData, 'bodyHtml'>>(getRawBySuffix('trip/logistics/hotels.md'));
  const transportParsed = parseMarkdownDocument<Omit<TransportData, 'bodyHtml'>>(getRawBySuffix('trip/logistics/transport.md'));
  const restaurantsParsed = parseMarkdownDocument<Omit<RestaurantsData, 'bodyHtml'>>(getRawBySuffix('trip/logistics/restaurants.md'));
  const packingParsed = parseMarkdownDocument<Omit<PackingData, 'bodyHtml'>>(getRawBySuffix('trip/logistics/packing-and-prep.md'));
  const budgetParsed = parseMarkdownDocument<Omit<BudgetData, 'bodyHtml'>>(getRawBySuffix('trip/budget.md'));
  const optionsParsed = parseMarkdownDocument<Omit<FamilyOptionsData, 'bodyHtml'>>(getRawBySuffix('trip/options.md'));

  return {
    overview,
    stops: stopEntries,
    flights: { ...flightsParsed.frontmatter, bodyHtml: flightsParsed.bodyHtml },
    hotels: { ...hotelsParsed.frontmatter, bodyHtml: hotelsParsed.bodyHtml },
    transport: { ...transportParsed.frontmatter, bodyHtml: transportParsed.bodyHtml },
    restaurants: { ...restaurantsParsed.frontmatter, bodyHtml: restaurantsParsed.bodyHtml },
    packing: { ...packingParsed.frontmatter, bodyHtml: packingParsed.bodyHtml },
    budget: { ...budgetParsed.frontmatter, bodyHtml: budgetParsed.bodyHtml },
    options: { ...optionsParsed.frontmatter, bodyHtml: optionsParsed.bodyHtml },
  };
}

export const tripData: TripData = loadTripData();
