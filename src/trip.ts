// ─────────────────────────────────────────────────────────────────────────
// REWILD trip data — real itinerary (March 26 – April 5, 2027).
//
// Some details are still TBC in Alexandra's plan (marked `// TBC`). They're
// written as the current intent; the night-before reveal means they can be
// finalised right up until each day unlocks.
//
// How the nightly reveal works (no wifi required):
//   • Every day is bundled into the app, so once a phone has opened the app
//     once (with signal), the whole trip is stored ON the phone.
//   • Each day's DETAIL stays hidden until `revealAt` — an absolute moment the
//     app compares against the phone's own clock. Airplane mode doesn't stop
//     the clock, so the reveal happens offline, on schedule.
//   • `revealAt` uses the +02:00 offset (Zimbabwe, Botswana and South Africa
//     all run on UTC+2, no daylight saving), so it unlocks at the right local
//     moment regardless of the phone's timezone.
// ─────────────────────────────────────────────────────────────────────────

export type ScheduleItem = { time: string; text: string };

export type DayDetail = {
  revealAt: string; // the evening before: "2027-03-25T18:00:00+02:00"
  whatToWear?: string;
  bring?: string[];
  schedule: ScheduleItem[];
  note?: string;
};

export type TripDay = {
  dayNumber: number;
  date: string; // "YYYY-MM-DD", trip-local
  country: string;
  region: string;
  title: string;
  overview: string; // always visible
  stay?: string; // overnight location
  people?: string[]; // expert ids (from people.ts) guiding/joining this day
  detail?: DayDetail; // hidden until revealAt
};

export type Leg = {
  label: string;
  country: string;
  dayNumbers: number[];
  chapter: string; // I, II, III
  nights: number;
  dateLabel: string;
  hook: string; // one evocative line
  accent: string; // per-country accent color
  tint: string; // soft background tint for the chapter header
};

export type Trip = {
  name: string;
  tagline: string;
  startDate: string;
  endDate: string;
  timezoneLabel: string;
  legs: Leg[];
  days: TripDay[];
};

const reveal = (prevEveningDate: string) => `${prevEveningDate}T18:00:00+02:00`;

export const trip: Trip = {
  name: 'REWILD',
  tagline: 'Ten nights across Zimbabwe, Botswana, and South Africa. A journey across wild places, and back to self.',
  startDate: '2027-03-26',
  endDate: '2027-04-05',
  timezoneLabel: 'CAT/SAST · UTC+2',
  legs: [
    {
      label: 'Victoria Falls', country: 'Zimbabwe', dayNumbers: [1, 2, 3],
      chapter: 'I', nights: 3, dateLabel: 'March 26–29',
      hook: 'Mosi-oa-Tunya — The Smoke That Thunders.',
      accent: '#5B7891', tint: '#DEE6EB',
    },
    {
      label: 'Okavango Delta', country: 'Botswana', dayNumbers: [4, 5, 6, 7],
      chapter: 'II', nights: 4, dateLabel: 'March 29–April 2',
      hook: 'A flood that arrives once a year in the middle of a desert. Elephants wade. Lions swim.',
      accent: '#5E7A6B', tint: '#E0E8E1',
    },
    {
      label: 'Cape Town', country: 'South Africa', dayNumbers: [8, 9, 10, 11],
      chapter: 'III', nights: 3, dateLabel: 'April 2–5',
      hook: 'ǁHui !Gaeb — Where Clouds Gather. A city at the foot of one of the oldest mountains on Earth.',
      accent: '#AE5A3C', tint: '#F3DFD4',
    },
  ],
  days: [
    {
      dayNumber: 1,
      date: '2027-03-26',
      country: 'Zimbabwe',
      region: 'Victoria Falls',
      title: 'Arrivals & welcome',
      overview: 'We gather in Victoria Falls and open the trip with a welcome dinner by the river.',
      stay: 'A riverside lodge on the Zambezi',
      detail: {
        revealAt: reveal('2027-03-25'),
        whatToWear: 'Travel-comfortable, with something easy for dinner and a light layer for the evening.',
        bring: ['Passport', 'Patience for the journey'],
        schedule: [
          { time: 'Afternoon', text: 'Arrivals & transfers to the lodge' },
          { time: 'Evening', text: 'Welcome dinner at the lodge' },
        ],
        note: 'Settle in — no early start tomorrow.',
      },
    },
    {
      dayNumber: 2,
      date: '2027-03-27',
      country: 'Zimbabwe',
      region: 'Victoria Falls',
      title: 'The Falls & the river',
      overview: 'A private guided morning at the Falls, a game drive, and sundowners on the Zambezi.',
      stay: 'A riverside lodge on the Zambezi',
      people: ['e1'],
      detail: {
        revealAt: reveal('2027-03-26'),
        whatToWear: 'Quick-dry layers and closed shoes for the Falls — you will get misted.',
        bring: ['Rain shell or poncho', 'Dry bag for your phone', 'Sunglasses'],
        schedule: [
          { time: 'Morning', text: 'Breakfast at the lodge' },
          { time: 'Morning', text: 'Private small-group guided tour of Victoria Falls' },
          { time: 'Lunch', text: 'Lunch at the lodge' },
          { time: 'Afternoon', text: 'Game drive' },
          { time: 'Sunset', text: 'Sundowners by the river' },
          { time: 'Evening', text: 'Dinner at the lodge' },
        ],
      },
    },
    {
      dayNumber: 3,
      date: '2027-03-28',
      country: 'Zimbabwe',
      region: 'Victoria Falls',
      title: 'Game drives & conservation',
      overview: 'Dawn and afternoon game drives, a snare walk and conservation talk, and a private dinner at the edge of the falls.',
      stay: 'A riverside lodge on the Zambezi',
      detail: {
        revealAt: reveal('2027-03-27'),
        whatToWear: 'Safari neutrals and a warm layer for the early drive.',
        bring: ['Camera', 'Sun protection'],
        schedule: [
          { time: 'Early', text: 'Morning game drive' },
          { time: 'Morning', text: 'Breakfast at the lodge' },
          { time: 'Late morning', text: 'Snare walk & conservation talk with a leading conservation expert' },
          { time: 'Lunch', text: 'Lunch at the lodge' },
          { time: 'Afternoon', text: 'Game drive' },
          { time: 'Evening', text: 'Sundowners & a private bush dinner at the edge of the falls' },
        ],
        note: 'Repack into a soft bag tonight — strict luggage limits on tomorrow’s bush flight.',
      },
    },
    {
      dayNumber: 4,
      date: '2027-03-29',
      country: 'Botswana',
      region: 'Okavango Delta',
      title: 'Into the Delta',
      overview: 'Border crossing, a flight from Kasane, and into the Okavango Delta to our mobile camp.',
      stay: 'Mobile camp, Okavango Delta',
      detail: {
        revealAt: reveal('2027-03-28'),
        whatToWear: 'Neutral safari tones, layers for the cool morning.',
        bring: ['Soft duffel only (bush-flight limits)', 'Camera', 'Refillable water bottle'],
        schedule: [
          { time: 'Early', text: 'Departure & drive to the border crossing' },
          { time: '11:00', text: 'Flight from Kasane' },
          { time: '12:15', text: 'Arrive Maun' }, // TBC timings
          { time: 'Lunch', text: 'Lunch on arrival in Maun' },
          { time: 'Afternoon', text: 'Transfer to camp in the Delta (game drive en route)' },
          { time: 'Evening', text: 'Settle in & dinner at camp' },
        ],
        note: 'From here, signal is minimal — the off-grid stretch begins. The app works fully offline.',
      },
    },
    {
      dayNumber: 5,
      date: '2027-03-30',
      country: 'Botswana',
      region: 'Okavango Delta',
      title: 'Sunrise drive & bush concert',
      overview: 'A sunrise game drive, conservation talks, a boat safari, and a bush concert at sundown.',
      stay: 'Mobile camp, Okavango Delta',
      people: ['e2', 'e1'],
      detail: {
        revealAt: reveal('2027-03-29'),
        whatToWear: 'Safari neutrals, warm layer for the dawn drive.',
        bring: ['Layers', 'Sun protection', 'Camera'],
        schedule: [
          { time: 'Sunrise', text: 'Game drive' },
          { time: 'Morning', text: 'Breakfast at camp' },
          { time: 'Midday', text: 'Rest & conservation talks' },
          { time: 'Afternoon', text: 'Boat safari' }, // TBC boat safari day
          { time: 'Sunset', text: 'Sundowners & bush concert' },
          { time: 'Evening', text: 'Dinner at camp' },
        ],
      },
    },
    {
      dayNumber: 6,
      date: '2027-03-31',
      country: 'Botswana',
      region: 'Okavango Delta',
      title: 'A full day in the bush',
      overview: 'A long day out in the Delta with lunch in the bush.',
      stay: 'Mobile camp, Okavango Delta',
      detail: {
        revealAt: reveal('2027-03-30'),
        schedule: [
          { time: 'Morning', text: 'Breakfast at camp' },
          { time: 'All day', text: 'Game drive (or boat safari, depending on route)' },
          { time: 'Lunch', text: 'Lunch in the bush' },
          { time: 'Evening', text: 'Dinner at camp' },
        ],
      },
    },
    {
      dayNumber: 7,
      date: '2027-04-01',
      country: 'Botswana',
      region: 'Okavango Delta',
      title: 'To the island',
      overview: 'Helicopter and mokoro to an island fly-in camp, and an evening of connection.',
      stay: 'Fly-in camp (island)',
      detail: {
        revealAt: reveal('2027-03-31'),
        bring: ['Light overnight essentials', 'Camera'],
        schedule: [
          { time: 'Morning', text: 'Breakfast at camp' },
          { time: 'Midday', text: 'Helicopter & mokoro to the island' },
          { time: 'Afternoon', text: 'Settle in at the fly-in camp' },
          { time: 'Evening', text: 'Group connection — meditation & quiet' },
        ],
      },
    },
    {
      dayNumber: 8,
      date: '2027-04-02',
      country: 'South Africa',
      region: 'Cape Town',
      title: 'South to Cape Town',
      overview: 'Out of the Delta and down to Cape Town — sundowners, live music, and a braai at the hotel.',
      stay: 'Our Cape Town hotel',
      detail: {
        revealAt: reveal('2027-04-01'),
        whatToWear: 'City-casual; Cape Town is cooler and breezy by the sea.',
        bring: ['A light jacket', 'Comfortable walking shoes'],
        schedule: [
          { time: 'Morning', text: 'Breakfast & mokoro back from the island' },
          { time: 'Midday', text: 'Drive to Maun, lunch (or boxed lunch)' },
          { time: 'Afternoon', text: 'Flight Maun → Cape Town, check in at our hotel' },
          { time: 'Evening', text: 'Sundowners & live music, then a braai at the hotel' },
        ],
        note: 'Back to signal and soft beds.',
      },
    },
    {
      dayNumber: 9,
      date: '2027-04-03',
      country: 'South Africa',
      region: 'Cape Town',
      title: 'Foraging, penguins & a feast',
      overview: 'A coastal food-foraging workshop, penguins on the way back, and a dinner of pan-African cuisine with live drumming.',
      stay: 'Our Cape Town hotel',
      detail: {
        revealAt: reveal('2027-04-02'),
        schedule: [
          { time: 'Morning', text: 'Breakfast, then to a coastal foraging workshop' },
          { time: 'Lunch', text: 'A foraged lunch by the sea' },
          { time: 'Afternoon', text: 'Visit the penguins on the drive back; rest at the hotel' },
          { time: '18:45', text: 'Depart for dinner — pan-African cuisine with live drumming (seated 19:15)' },
          { time: '22:30', text: 'Home to the hotel' },
        ],
      },
    },
    {
      dayNumber: 10,
      date: '2027-04-04',
      country: 'South Africa',
      region: 'Cape Town',
      title: 'Langa Township, Bo-Kaap & farewell',
      overview: 'A music workshop in Langa Township, Cape Malay lunch and stories in Bo-Kaap, and a goodbye dinner.',
      stay: 'Our Cape Town hotel',
      detail: {
        revealAt: reveal('2027-04-03'),
        schedule: [
          { time: 'Morning', text: 'Depart for Langa Township' },
          { time: '09:00', text: 'Music workshop in Langa Township — sound healing, Amapiano, performance' },
          { time: '13:00', text: 'Cape Malay lunch in Bo-Kaap, with talk on food & culture' },
          { time: '14:00', text: 'Storytelling walks & home visits' },
          { time: '16:30', text: 'Back at the hotel; sunset at the hotel bar' },
          { time: 'Evening', text: 'A goodbye dinner in the city' },
        ],
      },
    },
    {
      dayNumber: 11,
      date: '2027-04-05',
      country: 'South Africa',
      region: 'Cape Town',
      title: 'Sunrise & farewells',
      overview: 'Sunrise kayaking and a guided sauna & ice-bath to close the circle.',
      detail: {
        revealAt: reveal('2027-04-04'),
        whatToWear: 'Swimwear under warm layers; bring a towel.',
        schedule: [
          { time: 'Early', text: 'Sunrise kayaking' },
          { time: 'Morning', text: 'Guided sauna & ice-bath session' },
          { time: 'Later', text: 'Departures' },
        ],
      },
    },
  ],
};
