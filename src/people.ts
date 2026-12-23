// ─────────────────────────────────────────────────────────────────────────
// PLACEHOLDER people data. Everything here is sample content.
//   • Guests will fill their own bios via a private link (later phase).
//   • You (host) maintain the guides & experts, including their links.
// Swap this file's contents for the real roster when ready.
// ─────────────────────────────────────────────────────────────────────────

export type Guest = {
  id: string;
  name: string;
  homeBase: string;
  does: string; // what you do
  drew: string; // what drew you to REWILD
  funFact: string;
};

export type Expert = {
  id: string;
  name: string;
  role: string; // what they lead on the trip
  short?: string; // 2–3 word label for the compact grid tile, e.g. "Botswana safari guide"
  region?: string; // which leg they're with: "Victoria Falls" | "Okavango Delta" | "Cape Town" | "Throughout"
  photo?: string; // headshot URL/data-URL (falls back to initials)
  bio: string;
  website?: string;
  instagram?: string; // handle without the @
};

// Sample guests — real profiles replace these.
export const guests: Guest[] = [
  { id: 'g1', name: 'Ava R.', homeBase: 'Austin, USA', does: 'Founder, wellness studio', drew: 'Wanted wilderness + women who get it.', funFact: 'Has swum in four oceans.' },
  { id: 'g2', name: 'Maya L.', homeBase: 'London, UK', does: 'Documentary editor', drew: 'The Delta has been on my list for a decade.', funFact: 'Speaks three languages.' },
  { id: 'g3', name: 'Priya S.', homeBase: 'Toronto, Canada', does: 'ER physician', drew: 'A real break, in a place that humbles you.', funFact: 'Former competitive rower.' },
  { id: 'g4', name: 'Elena M.', homeBase: 'Lisbon, Portugal', does: 'Ceramicist', drew: 'Light, landscape, and quiet.', funFact: 'Keeps bees.' },
  { id: 'g5', name: 'Jordan K.', homeBase: 'Melbourne, AUS', does: 'Climate lawyer', drew: 'To see Southern Africa properly, with intention.', funFact: 'Has run six marathons.' },
  { id: 'g6', name: 'Noor A.', homeBase: 'Dubai, UAE', does: 'Product designer', drew: 'The combination of adventure and rest.', funFact: 'Collects vintage maps.' },
  { id: 'g7', name: 'Sofia T.', homeBase: 'Mexico City, MX', does: 'Chef & cookbook author', drew: 'Fire, bush dinners, and new flavours.', funFact: 'Grows 20 kinds of chili.' },
  { id: 'g8', name: 'Hana W.', homeBase: 'Seoul, KR', does: 'VC investor', drew: 'To unplug somewhere with no signal.', funFact: 'Plays cello.' },
];

// Guides & experts — you control these, including website + Instagram links.
export const experts: Expert[] = [
  {
    id: 'e1',
    name: 'Alexandra Saper',
    role: 'Host & curator',
    short: 'Host & curator',
    region: 'Throughout',
    bio: 'Founder of The Wayfaress. She left a Washington, D.C. law career for a one-way flight to Bali — choosing to pursue her passions and build the kind of life ten-year-old Alexandra would have been proud of. Today she works across two worlds: as a travel content creator, and as a curator and host of group trips, including REWILD Women’s Expeditions. She’s traveled to 77 countries so far, and lives in Cape Town.',
    website: 'https://rewild.thewayfaress.com',
    instagram: 'thewayfaress',
  },
  {
    id: 'e2',
    name: 'Guide Name',
    role: 'Lead safari guide · Okavango Delta',
    short: 'Botswana safari guide',
    region: 'Okavango Delta',
    bio: 'Placeholder bio — your Delta guide. What they specialise in, years in the bush, why guests love them.',
    website: '#',
    instagram: 'placeholder_handle',
  },
  {
    id: 'e3',
    name: 'Workshop Leader',
    role: 'Workshop · reflection & storytelling',
    short: 'Workshop leader',
    region: 'Cape Town',
    bio: 'Placeholder bio — the expert leading your workshop sessions. Their background and what the session gives guests.',
    website: '#',
    instagram: 'placeholder_handle',
  },
  {
    id: 'e4',
    name: 'Visiting Expert',
    role: 'Guest speaker · Cape Town',
    short: 'Cape Town speaker',
    region: 'Cape Town',
    bio: 'Placeholder bio — a visiting voice joining for a session in Cape Town.',
    website: '#',
    instagram: 'placeholder_handle',
  },
];

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}
