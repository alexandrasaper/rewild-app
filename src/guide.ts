// ─────────────────────────────────────────────────────────────────────────
// REWILD field-guide content — real, from Alexandra's trip packet.
// Orientation only for visas/health; always points to official sources.
// ─────────────────────────────────────────────────────────────────────────

export type Note = { title: string; body: string };

// ── Packing ───────────────────────────────────────────────────
export type PackCategory = { title: string; items: string[] };

export const packing: PackCategory[] = [
  {
    title: 'Clothes',
    items: [
      '3–4 light long-sleeve shirts in neutral colors',
      '4–5 T-shirts or tops',
      '2–3 pairs of light long pants',
      '1–2 pairs of shorts',
      '1 warm fleece or sweater',
      '1 light rain or wind jacket',
      'Leggings or sweatpants',
      '2–3 dresses or nicer outfits for special dinners, particularly in Cape Town',
      'Swimsuit',
      'Sleepwear, underwear, and socks',
      'Activewear for the hike and kayak',
    ],
  },
  {
    title: 'Shoes',
    items: [
      'Slip-on boots or closed walking shoes with grip',
      'Sneakers for hiking and the city',
      'Sandals for camp and the lodge',
    ],
  },
  {
    title: 'Accessories',
    items: [
      'Snug brimmed hat or cap',
      'Polarized sunglasses',
      'Bandana, for dust or to wet and cool off',
      'Scarf or sarong',
      'Day bag or backpack, also for our fly-camping overnight',
      'Headlamp or small flashlight',
      'Eye mask and earplugs',
      'A plastic bag and toilet paper for the bush',
      'An extra water bottle, if you tend to lose them',
    ],
  },
  {
    title: 'Tech',
    items: [
      'Universal adapter covering Types G, M, and N',
      'Power bank',
      'Phone, charger, and cables',
      'Camera, lenses, spare batteries, and memory cards',
      'Binoculars, if you have them',
      'Book or e-reader, and a journal',
      'This app, saved offline',
    ],
  },
  {
    title: 'Health & toiletries',
    items: [
      'Prescription medicines',
      'Anti-malaria tablets, if you’re taking them',
      'First aid kit: pain relief, allergy, anti-diarrhea, and motion-sickness medicine',
      'Electrolytes',
      'Melatonin or a sleep aid, if you use one',
      'Insect repellent, high-SPF sunscreen, and SPF lip balm',
      'Toiletries and sanitary products',
      'Hand sanitizer and biodegradable wet wipes',
      'A little detergent for handwashing',
    ],
  },
  {
    title: 'Essentials',
    items: [
      'Passport, valid to October 5, 2027',
      'A printed copy of your passport, and a photo of it on your phone',
      'US dollars in cash for your visa and tips',
      'A bank card for Cape Town',
      'Insurance policy details',
      'Yellow fever certificate, if needed',
    ],
  },
];

export const packingNotes: Note[] = [
  {
    title: 'What to wear on safari',
    body: 'Neutral colors: khaki, olive, tan, soft greens, and browns. Leave bright colors and bright white at home. Do not pack camouflage print, which is illegal for civilians to wear in Zimbabwe. Bring layers, because dawn on an open vehicle is cold and midday is hot.',
  },
  {
    title: 'Camera gear',
    body: 'If you’re bringing a proper camera, I personally recommend a lens of at least 400mm for wildlife, and 600mm is ideal. You can rent one from a camera store. Smartphone cameras are amazing these days, and people always take incredible safari photos on their phones alone.',
  },
];

// ── Visas & borders ───────────────────────────────────────────
export const passportRules: string[] = [
  'Valid until at least October 5, 2027.',
  'At least four completely blank visa pages.',
  'In good condition, with no torn or loose pages.',
  'The name on every flight booking must match your passport exactly.',
];

export const visaPlan: Note[] = [
  {
    title: '1. Zimbabwe — visa on arrival',
    body: 'Most of us buy a single-entry tourist visa at Victoria Falls Airport when we land — a short line, a form, and a cash payment in US dollars. A single entry is all you need. If you’d rather do it ahead, apply for an e-visa at evisa.gov.zw at least two weeks before.',
  },
  {
    title: '2. Botswana — no visa for most',
    body: 'US, UK, EU, Canadian, and Australian passports get up to 90 days visa-free. You’ll get a stamp when our charter flights land.',
  },
  {
    title: '3. South Africa — no visa for most, one online form for everyone',
    body: 'Most of us enter visa-free for up to 90 days. Since July 2026, every traveler must also submit a free online traveler declaration to South African customs (SARS) within 24 hours before flying in. We’ll do this together before we leave Botswana.',
  },
];

export type VisaRow = { passport: string; zimbabwe: string; botswana: string; southAfrica: string };

export const visaTable: VisaRow[] = [
  { passport: 'United States', zimbabwe: 'Visa on arrival, US$30', botswana: 'No visa (up to 90 days)', southAfrica: 'No visa (up to 90 days)' },
  { passport: 'United Kingdom, Ireland', zimbabwe: 'Visa on arrival, US$55', botswana: 'No visa (up to 90 days)', southAfrica: 'No visa (up to 90 days)' },
  { passport: 'Canada', zimbabwe: 'Visa on arrival, US$75', botswana: 'No visa (up to 90 days)', southAfrica: 'No visa (up to 90 days)' },
  { passport: 'Australia', zimbabwe: 'Visa on arrival, US$30', botswana: 'No visa (up to 90 days)', southAfrica: 'No visa (up to 90 days)' },
  { passport: 'Most European (incl. Germany, France, Norway)', zimbabwe: 'Visa on arrival, usually US$30', botswana: 'No visa for most (90 days)', southAfrica: 'No visa for most (90 days)' },
  { passport: 'Any other passport', zimbabwe: 'Check evisa.gov.zw — some must apply ahead', botswana: 'Check evisa.gov.bw', southAfrica: 'Check SA Home Affairs' },
];

export const visaLinks: string[] = [
  'Zimbabwe e-visa & categories: evisa.gov.zw',
  'Botswana e-visa: evisa.gov.bw',
  'South Africa traveler declaration: sars.gov.za (search “traveler declaration”)',
  'US: travel.state.gov · UK: gov.uk/foreign-travel-advice',
  'Canada: travel.gc.ca · Australia: smartraveller.gov.au',
];

export const visaNote =
  'Each traveler is responsible for holding the right documents to enter all three countries and return home. Entry rules and fees can change without warning — check the official sites for your own passport now, and again about a month before we leave (around February 26, 2027). Zimbabwe visa fees are single-entry, paid in US dollars; bring the exact amount in clean notes. If you hold two passports, use the same one for the whole trip.';

// ── Health ────────────────────────────────────────────────────
export type HealthSection = { heading: string; body?: string; items?: string[] };

export const health: HealthSection[] = [
  { heading: 'Malaria', body: 'Victoria Falls and the Okavango Delta are both malaria-risk areas; Cape Town is malaria-free. Many travelers take anti-malaria tablets for this part of the trip — a personal choice to make with your doctor or a travel clinic, ideally 4–6 weeks before departure. For everyone: use repellent from late afternoon, wear long sleeves and pants in the evening, and sleep under the nets provided.' },
  { heading: 'Yellow fever', body: 'There is no yellow fever in Zimbabwe, Botswana, or South Africa, and no vaccine is needed if you fly in from Europe, North America, Australia, or the Middle East. You DO need a certificate if you arrive from (or spend 12+ hours in transit in) a yellow-fever-risk country — Kenya and Ethiopia are on that list, so check any route through Nairobi or Addis Ababa. South Africa enforces this strictly.' },
  { heading: 'Vaccines', body: 'No vaccinations are required to enter any of the three countries. Make sure your routine ones are up to date, and ask your doctor about hepatitis A, typhoid, and a tetanus booster.' },
  { heading: 'How fit do I need to be?', body: 'No special fitness is needed — just ordinary everyday mobility. The walking safaris, bush walks, and foraging day cross uneven terrain at a relaxed pace, and the sunrise hike in Cape Town is optional. There is always a gentler option.' },
  { heading: 'In the bush', items: [
    'Your guides’ instructions are not suggestions. Wild animals move through and around camp.',
    'Never walk alone after dark — you’ll be escorted to and from your tent.',
    'On vehicles, stay seated and keep your voice low near animals.',
    'We’ll often be hours from a hospital, which is why evacuation insurance is required.',
  ] },
  { heading: 'Food & water', body: 'Safe drinking water is provided throughout. I’ll give everyone a refillable bottle, but bring yours if you prefer. Tell me about any dietary needs or allergies now and I’ll arrange them with every kitchen.' },
  { heading: 'Your personal first aid kit', items: [
    'Prescription medicines in original packaging, with more than you think you need',
    'Anti-malaria tablets, if you’re taking them',
    'Pain relief, antihistamines, anti-diarrhea tablets, and rehydration salts',
    'Motion-sickness tablets for small planes and boats',
    'High-SPF sunscreen, SPF lip balm, and insect repellent',
    'Bandages and blister pads',
  ] },
];

export const healthDisclaimer =
  'I’m not a doctor, and this is a starting point for the conversation with yours. Please tell me about any medical condition, allergy, or mobility concern well before we travel, so I can plan around it with our camps and guides.';

// ── Safety & contacts ─────────────────────────────────────────
export type Contact = { label: string; value: string; href?: string };

export const safety: {
  reach: Contact[];
  emergencyIntro: string;
  emergency: { country: string; numbers: string }[];
  notes: string[];
} = {
  reach: [
    { label: 'Email', value: 'grouptrips@thewayfaress.com', href: 'mailto:grouptrips@thewayfaress.com' },
    { label: 'WhatsApp', value: '+1 602-615-5106', href: 'https://wa.me/16026155106' },
    { label: 'Instagram', value: '@thewayfaress', href: 'https://instagram.com/thewayfaress' },
  ],

  emergencyIntro: 'On the trip, your first call is always me or your guide. These are the local emergency numbers in each country.',
  emergency: [
    { country: 'Zimbabwe', numbers: 'Police 995 · Ambulance 994' },
    { country: 'Botswana', numbers: 'Police 999 · Ambulance 997' },
    { country: 'South Africa', numbers: 'Police 10111 · Ambulance 10177' },
  ],
  notes: [
    'Save your insurer’s 24-hour assistance line in your phone or write it down somewhere reliable.',
    'Look up and save your embassy in each country before you fly.',
    'Leave a copy of the route, dates, and flights with someone at home.',
  ],
};

// ── Read · Watch · Listen ─────────────────────────────────────
export type LibraryItem = {
  title: string;
  by: string;
  kind: 'Read' | 'Watch' | 'Listen';
  link?: string;
  note?: string;
};

export const library: LibraryItem[] = [
  // Books
  { kind: 'Read', title: 'The Elephant Whisperer', by: 'Lawrence Anthony', note: 'A conservationist takes in a herd of “rogue” elephants in Zululand. The best introduction to how these animals think.' },
  { kind: 'Read', title: 'The Lion Tracker’s Guide to Life', by: 'Boyd Varty', note: 'A short book about tracking lions in the South African bush — and finding your own track.' },
  { kind: 'Read', title: 'Long Walk to Freedom', by: 'Nelson Mandela', note: 'His autobiography, and the essential book for understanding South Africa.' },
  { kind: 'Read', title: 'Born a Crime', by: 'Trevor Noah', note: 'Growing up mixed-race in the last years of apartheid. Funny and devastating.' },
  { kind: 'Read', title: 'Don’t Let’s Go to the Dogs Tonight', by: 'Alexandra Fuller', note: 'A childhood on farms in Zimbabwe during and after the war of independence.' },
  { kind: 'Read', title: 'We Need New Names', by: 'NoViolet Bulawayo', note: 'A Zimbabwean girl’s story, from Bulawayo to America. Booker-shortlisted.' },
  { kind: 'Read', title: 'When Rain Clouds Gather', by: 'Bessie Head', note: 'A classic novel of village life in rural Botswana.' },
  { kind: 'Read', title: 'Whatever You Do, Don’t Run', by: 'Peter Allison', note: 'True and very funny stories from a safari guide in Botswana.' },
  // Short reads
  { kind: 'Read', title: 'Into the Okavango Delta', by: 'National Geographic · 20 min', link: 'https://www.nationalgeographic.com/travel/article/into-okavango-delta-portrait-africas-wildest-conservation-destination', note: 'A portrait of the Delta and the people protecting it.' },
  { kind: 'Read', title: 'Victoria Falls: The Smoke That Thunders', by: 'National Geographic · 6 min', link: 'https://www.nationalgeographic.com/travel/article/victoria-falls-the-smoke-that-thunders', note: 'The falls and the story of the name Mosi-oa-Tunya.' },
  { kind: 'Read', title: 'Smarter cattle herding can save lions', by: 'Mongabay', link: 'https://news.mongabay.com/2026/02/botswana-shows-how-smarter-cattle-herding-can-save-lions-reopen-ancient-wildlife-pathways/', note: 'Herders in northern Botswana learning to live alongside the Delta’s lions.' },
  { kind: 'Read', title: 'Getting to know the Bo-Kaap', by: 'Mail & Guardian', link: 'https://mg.co.za/2019-04-23-getting-to-know-the-bo-kaap/', note: 'The history of the neighborhood and the people protecting its heritage.' },
  { kind: 'Read', title: 'Wild food foraging in South Africa', by: 'CNN', link: 'https://amp.cnn.com/cnn/travel/article/wild-food-foraging-south-africa-spc-intl', note: 'The Cape’s wild food foragers and what grows along this coast.' },
  { kind: 'Read', title: 'Shaping landscapes', by: 'Daily Maverick', link: 'https://www.dailymaverick.co.za/article/2025-07-02-exploration-of-adrian-gardiners-work-a-vivid-case-study-in-modern-rewilding', note: 'Adrian Gardiner and the rewilding of Shamwari.' },
  // Films & series
  { kind: 'Watch', title: 'My Octopus Teacher', by: '2020', note: 'Filmed in the kelp forest off the Cape coast.' },
  { kind: 'Watch', title: 'Okavango: River of Dreams', by: '2019', note: 'Nat Geo’s film on the Okavango Delta through its seasons.' },
  { kind: 'Watch', title: 'A United Kingdom', by: '2016', note: 'The love story behind the founding of modern Botswana.' },
  { kind: 'Watch', title: 'Invictus', by: '2009', note: 'Mandela, rugby, and the first years of the new South Africa.' },
  { kind: 'Watch', title: 'Shamwari Untamed', by: '2018 series', note: 'The wildlife team at Shamwari, the reserve beside Founders Lodge.' },
  { kind: 'Watch', title: 'Naledi: A Baby Elephant’s Tale', by: '2016 · Netflix', link: 'https://www.netflix.com/search?q=Naledi%20baby%20elephant', note: 'An orphaned baby elephant raised at a camp in the Okavango Delta.' },
  { kind: 'Watch', title: 'The Ivory Game', by: '2016 · Netflix', link: 'https://www.netflix.com/search?q=The%20Ivory%20Game', note: 'The fight against elephant poaching and the ivory trade.' },
  // Short films & talks
  { kind: 'Watch', title: 'Akashinga: The Brave Ones', by: 'National Geographic · 13 min', link: 'https://akashinga.org/about-us/akashinga-rangers', note: 'Zimbabwe’s all-women anti-poaching rangers. Free on YouTube.' },
  { kind: 'Watch', title: 'What I Learned From Nelson Mandela', by: 'Boyd Varty · TED · 15 min', link: 'https://www.ted.com/talks/boyd_varty_what_i_learned_from_nelson_mandela', note: 'A talk on ubuntu from the author of The Lion Tracker’s Guide to Life.' },
  { kind: 'Watch', title: 'How We’re Saving One of Earth’s Last Wild Places', by: 'Steve Boyes · TED', note: 'On exploring and protecting the Okavango Delta.' },
  // Listen
  { kind: 'Listen', title: 'Tender Love', by: 'Sha Sha · Zimbabwe', link: 'https://open.spotify.com/track/7ckWQdFniRR7CNsIA1VIML' },
  { kind: 'Listen', title: 'Dinaledi', by: 'Major League DJz & Mpho Sebina · Botswana', link: 'https://open.spotify.com/track/0kNOuZYnpu1RiQTWXUUzE8' },
  { kind: 'Listen', title: 'Pata Pata', by: 'Miriam Makeba · South Africa', link: 'https://open.spotify.com/track/4S4dCACmtuPWbhvMSfDXqN' },
  { kind: 'Listen', title: 'Akanamali', by: 'Sun-El Musician & Samthing Soweto · South Africa', link: 'https://open.spotify.com/track/1gKtf5dM2QWfuHud4UfqrV' },
  { kind: 'Listen', title: 'Suited', by: 'Shekhinah · South Africa', link: 'https://open.spotify.com/track/1ANr6ZNtwd8klYxYdXLR7t' },
];

// ── Letter from Alexandra ─────────────────────────────────────
export const letter = {
  eyebrow: 'From me to you',
  title: 'A letter before we go',
  paragraphs: [
    'Dear fellow Wayfaress,',
    'I have never led a trip quite like this one. REWILD is all women, crosses three countries, and is built around conservation and sustainability from start to finish. It is also one of the deepest, most transformative journeys I have ever designed.',
    'Rewilding, for us, is a return to our own natural state, far from the noise, the tired old identities, the habits we stopped questioning, and the expectations placed on us and that we place on life. What becomes possible when we shed all of that, even for just eleven days? When we surround ourselves with women who believe anything is possible for each of us? When we walk through places and experiences that inspire us to expect the extraordinary?',
    'I designed this route myself, after years of traveling, working, and living across this continent. The partners behind our lodges, camps, and experiences are people I know and trust, and many of them are doing the slow work of protecting the land, communities, and stories we’ll be walking through. A big part of REWILD is setting the stage for them. The local experts and heroes of these places are the ones you’ll be learning from, and I hope those conversations stay with you as long as the wildlife does.',
    'You’ll notice the itinerary here is light on detail, and I’ve done that on purpose. You have the dates, the places, and everything you need to prepare. I’m keeping the rest back because some things are better when you don’t see them coming. You wanted an adventure, right?',
    'A few honest notes. This is a real expedition. There will be early mornings, regional flights, dust, a night under mosquito nets with no walls, and plans that change with the weather. There will also be luxurious beds, world-class wining and dining, and people looking after you at every step. Come rested and curious, and pack lighter than you think you should.',
    'Take a little time in the field guide before we go, especially the visas, health, and packing sections. If you have a question at any point, email me at grouptrips@thewayfaress.com or send me a message on Instagram.',
    'I can’t wait to meet you.',
  ],
  signoff: 'Alexandra',
  signoffSub: 'Alexandra Saper · Founder, The Wayfaress',
};
