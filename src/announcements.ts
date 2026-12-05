// ─────────────────────────────────────────────────────────────────────────
// PLACEHOLDER announcements. Newest first. In the final version these come
// from the host admin (and trigger push); for now they're sample content.
// ─────────────────────────────────────────────────────────────────────────

export type Announcement = {
  id: string;
  title: string;
  body: string;
  postedAt: string; // ISO datetime
  kind: 'note' | 'reminder' | 'schedule';
};

export const announcements: Announcement[] = [
  {
    id: 'a3',
    title: 'Welcome to your REWILD app',
    body: 'This is home base for the whole journey — itinerary, the map, who’s coming, packing and more. Add it to your home screen so it opens like an app. More to come.',
    postedAt: '2026-12-04T09:00:00+02:00',
    kind: 'note',
  },
  {
    id: 'a2',
    title: 'Start your bio',
    body: 'Head to People → My bio and fill in your details. The top part is shared with the group; the private part (flights, dietary, insurance) comes straight to me.',
    postedAt: '2026-12-02T16:30:00+02:00',
    kind: 'reminder',
  },
  {
    id: 'a1',
    title: 'Flights & insurance',
    body: 'As you book, drop your arrival/departure flights and travel-insurance details into your bio. It helps me plan transfers and keeps everyone covered.',
    postedAt: '2026-11-28T11:00:00+02:00',
    kind: 'reminder',
  },
];

export function timeAgo(iso: string): string {
  const then = new Date(iso).getTime();
  const diff = Date.now() - then;
  const day = 86400000;
  if (diff < 0) return 'Scheduled';
  if (diff < day) return 'Today';
  const days = Math.floor(diff / day);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
