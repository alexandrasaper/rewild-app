import { trip } from './trip';

// Approx coordinates of the three stops, for a "distance travelled" figure.
const STOP_COORDS = [
  { lat: -17.9243, lon: 25.8572 }, // Victoria Falls
  { lat: -19.9953, lon: 23.4181 }, // Maun / Okavango Delta
  { lat: -33.9249, lon: 18.4241 }, // Cape Town
];

function haversine(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const R = 6371; // km
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export type Recap = { days: number; nights: number; countries: number; stops: number; km: number };

export function computeRecap(): Recap {
  const days = trip.days.length;
  const countries = new Set(trip.days.map((d) => d.country)).size;
  let km = 0;
  for (let i = 0; i < STOP_COORDS.length - 1; i++) km += haversine(STOP_COORDS[i], STOP_COORDS[i + 1]);
  return {
    days,
    nights: days - 1,
    countries,
    stops: trip.legs.length,
    km: Math.round(km / 10) * 10,
  };
}
