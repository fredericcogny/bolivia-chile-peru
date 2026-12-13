import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { tripData } from '../app/src/data/tripLoader';

const publicDir = path.resolve(import.meta.dirname, '../app/public');

function expectBundledOrHttps(url: string) {
  if (url.startsWith('https://')) {
    expect(url).toMatch(/^https:\/\//);
  } else {
    const fullPath = path.resolve(publicDir, url);
    expect(fs.existsSync(fullPath), `Missing bundled image: ${url}`).toBe(true);
    expect(fs.statSync(fullPath).size).toBeGreaterThan(5000);
  }
}

describe('Trip Markdown Data Integrity (trip/)', () => {
  it('loads trip overview metadata for 27 days confirmed Jul 18 – Aug 13, 2027', () => {
    expect(tripData.overview.durationDays).toBe(27);
    expect(tripData.overview.travelers.total).toBe(5);
    expect(tripData.overview.travelers.adults).toBe(2);
    expect(tripData.overview.travelers.teens).toBe(3);
    expect(tripData.overview.startDate).toBe('2027-07-18');
    expect(tripData.overview.endDate).toBe('2027-08-13');
  });

  it('loads all 8 stops in sequential order with contiguous Days 1–27 and upgrade routes', () => {
    expect(tripData.stops).toHaveLength(8);
    expect(tripData.stops.map((s) => s.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);

    const allDays = tripData.stops.flatMap((s) => s.days);
    expect(allDays).toHaveLength(27);
    expect(allDays.map((d) => d.day)).toEqual(Array.from({ length: 27 }, (_, i) => i + 1));

    expect(allDays[0].date).toBe('2027-07-18');
    expect(allDays[26].date).toBe('2027-08-13');
    for (let i = 1; i < allDays.length; i++) {
      const prev = new Date(allDays[i - 1].date + 'T00:00:00Z').getTime();
      const curr = new Date(allDays[i].date + 'T00:00:00Z').getTime();
      expect(curr - prev).toBe(86_400_000);
    }

    // Verify Day 13 Uyuni -> La Paz upgrade route exists for map rendering
    const laPaz = tripData.stops.find((s) => s.id === '05-la-paz')!;
    expect(laPaz.transportFromPrev.alternativeRoute?.mode).toBe('flight');
  });

  it('validates South American coordinates, bundled photos, and culture content for every stop', () => {
    for (const stop of tripData.stops) {
      const [lat, lng] = stop.coordinates;
      expect(lat).toBeGreaterThan(-40);
      expect(lat).toBeLessThan(-10);
      expect(lng).toBeGreaterThan(-76);
      expect(lng).toBeLessThan(-64);

      expect(stop.altitudeM).toBeGreaterThanOrEqual(0);
      expect(stop.photos.length).toBeGreaterThanOrEqual(3);
      for (const photo of stop.photos) {
        expectBundledOrHttps(photo.url);
        expect(photo.caption.length).toBeGreaterThan(10);
      }

      expect(stop.culture.history.length).toBeGreaterThan(40);
      expect(stop.culture.funFacts.length).toBeGreaterThanOrEqual(3);
      expect(stop.culture.typicalFoods.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('validates every hotel and restaurant has bundled photography, coordinates, and booking links', () => {
    for (const stay of tripData.hotels.stays) {
      for (const opt of [stay.comfortable, stay.luxury]) {
        expectBundledOrHttps(opt.photo);
        expect(opt.bookingUrl).toMatch(/^https:\/\//);
        expect(opt.mapsUrl).toMatch(/^https:\/\//);
        expect(opt.coordinates[0]).toBeLessThan(-10);
        expect(opt.coordinates[1]).toBeLessThan(-64);
      }
    }

    for (const city of tripData.restaurants.stops) {
      expect(city.spots.length).toBeGreaterThanOrEqual(2);
      for (const spot of city.spots) {
        expectBundledOrHttps(spot.photo);
        expect(spot.bookingUrl).toMatch(/^https:\/\//);
        expect(spot.mapsUrl).toMatch(/^https:\/\//);
        expect(spot.coordinates[0]).toBeLessThan(-10);
        expect(spot.coordinates[1]).toBeLessThan(-64);
      }
    }
  });

  it('verifies hotel nights match the 26 ground nights and budget categories reconcile accurately', () => {
    const hotelNights = tripData.hotels.stays.reduce((sum, s) => sum + s.nights, 0);
    expect(hotelNights).toBe(26);

    const hotelsComfTotal = tripData.hotels.stays.reduce((sum, s) => sum + s.comfortable.totalEur, 0);
    const hotelsLuxTotal = tripData.hotels.stays.reduce((sum, s) => sum + s.luxury.totalEur, 0);
    const accomCat = tripData.budget.categories.find((c) => c.id === 'accommodation')!;
    expect(hotelsComfTotal).toBe(accomCat.comfortableEur);
    expect(hotelsLuxTotal).toBe(accomCat.luxuryEur);

    for (const cat of tripData.budget.categories) {
      const sumComf = cat.items.reduce((sum, i) => sum + i.comfortableEur, 0);
      const sumLux = cat.items.reduce((sum, i) => sum + i.luxuryEur, 0);
      expect(sumComf).toBe(cat.comfortableEur);
      expect(sumLux).toBe(cat.luxuryEur);
    }
  });

  it('validates all 6 Family Options to Discuss and verified transport operator links', () => {
    expect(tripData.options.options).toHaveLength(6);
    for (const opt of tripData.options.options) {
      expectBundledOrHttps(opt.photo);
      expect(opt.mapsUrl).toMatch(/^https:\/\//);
      expect(opt.infoUrl).toMatch(/^https:\/\//);
      expect(opt.coordinates[0]).toBeLessThan(-20);
      expect(opt.coordinates[1]).toBeLessThan(-65);
    }

    for (const seg of tripData.transport.segments) {
      expect(seg.operators && seg.operators.length).toBeGreaterThanOrEqual(1);
      for (const op of seg.operators ?? []) {
        expect(op.url).toMatch(/^https:\/\//);
      }
    }
  });
});
