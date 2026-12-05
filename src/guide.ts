// ─────────────────────────────────────────────────────────────────────────
// PLACEHOLDER field-guide content: packing, visas & vaccines, safety, library.
// All editable later from the host admin. Orientation only — always point to
// official sources for visas/health. Swap for real content when ready.
// ─────────────────────────────────────────────────────────────────────────

export type PackCategory = { title: string; items: string[] };

export const packing: PackCategory[] = [
  {
    title: 'Safari & bush',
    items: [
      'Neutral tones (khaki, olive, sand) — no bright white or black',
      'Lightweight long sleeves & trousers (sun + insects)',
      'Wide-brim hat & sunglasses',
      'Closed walking shoes + sandals',
      'Swimsuit',
    ],
  },
  {
    title: 'Layers & weather',
    items: ['Warm fleece for dawn drives', 'Light rain shell / poncho (the Falls)', 'Scarf or buff for dust'],
  },
  {
    title: 'Tech & power',
    items: ['Phone + charger', 'UK/SA plug adapter (Type G / M / N)', 'Power bank', 'Camera & spare batteries', 'Binoculars (optional)'],
  },
  {
    title: 'Health & toiletries',
    items: ['Any prescriptions (in original packaging)', 'Insect repellent (DEET)', 'High-SPF sunscreen', 'Rehydration salts', 'Reef-safe basics'],
  },
  {
    title: 'Documents',
    items: ['Passport (6+ months validity, blank pages)', 'Visa confirmations if needed', 'Travel insurance details', 'Vaccination records'],
  },
];

export type CountryInfo = {
  country: string;
  visa: string;
  health: string;
  currency: string;
  plug: string;
};

export const countries: CountryInfo[] = [
  {
    country: 'Zimbabwe · Victoria Falls',
    visa: 'Placeholder — many nationalities get a visa on arrival or eVisa; a KAZA Univisa may cover Zimbabwe + Zambia. Confirm for YOUR passport before travel.',
    health: 'Placeholder — yellow fever certificate may be required if arriving from a risk country; malaria precautions advised. Confirm with a travel clinic.',
    currency: 'USD widely used',
    plug: 'Type D / G',
  },
  {
    country: 'Botswana · Okavango Delta',
    visa: 'Placeholder — many nationalities are visa-free for short stays; confirm for your passport.',
    health: 'Placeholder — malaria area; prophylaxis commonly recommended. Confirm with a travel clinic.',
    currency: 'Botswana Pula (BWP)',
    plug: 'Type D / G / M',
  },
  {
    country: 'South Africa · Cape Town',
    visa: 'Placeholder — many nationalities get a visa-free entry stamp; confirm for your passport.',
    health: 'Placeholder — Cape Town is not a malaria area; standard precautions. Confirm with a travel clinic.',
    currency: 'South African Rand (ZAR)',
    plug: 'Type M / N / C',
  },
];

export const visaNote =
  'This is orientation, not official advice. Visa and vaccine rules depend on your nationality and can change — always confirm with the official government/embassy source and your travel clinic. Travel insurance with medical + evacuation cover is required for REWILD.';

export type SafetyContact = { label: string; value: string };

export const safety: {
  hostContacts: SafetyContact[];
  emergency: { country: string; numbers: string }[];
  insuranceNote: string;
} = {
  hostContacts: [
    { label: 'Alexandra (host)', value: 'Placeholder — add number' },
    { label: 'Local fixer / ground team', value: 'Placeholder — add number' },
    { label: 'Lead guide (Delta)', value: 'Placeholder — add number' },
  ],
  emergency: [
    { country: 'Zimbabwe', numbers: 'Police 995 · Ambulance 994 (confirm locally)' },
    { country: 'Botswana', numbers: 'Police 999 · Ambulance 997 (confirm locally)' },
    { country: 'South Africa', numbers: 'All emergencies 112 (mobile) · 10111 police (confirm locally)' },
  ],
  insuranceNote:
    'Carry your travel-insurance policy number and the 24-hour assistance line. Placeholder — add the group policy details here.',
};

export type LibraryItem = { title: string; by: string; kind: 'Read' | 'Watch' | 'Listen'; link: string };

export const library: LibraryItem[] = [
  { title: 'Placeholder book title', by: 'Author name', kind: 'Read', link: '#' },
  { title: 'Placeholder memoir', by: 'Author name', kind: 'Read', link: '#' },
  { title: 'Placeholder documentary', by: 'Director', kind: 'Watch', link: '#' },
  { title: 'Placeholder film', by: 'Director', kind: 'Watch', link: '#' },
  { title: 'REWILD trip playlist', by: 'The Wayfaress', kind: 'Listen', link: '#' },
  { title: 'Placeholder podcast episode', by: 'Show name', kind: 'Listen', link: '#' },
];
