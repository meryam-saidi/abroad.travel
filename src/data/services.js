// All the content of the globe story lives here, so we can change texts,
// destinations or the order of the services without touching the animation code.
//
// Coordinates are always written [longitude, latitude] (x first, then y).
// That's the order d3-geo expects, and it's the opposite of Google Maps,
// which shows "lat, lon". Easy to mix up, so we double-check when we add a place.

// Where every flight starts. For now it's the rough center of Haryana state.
// We'll replace it with the client's exact city later.
export const ORIGIN = { name: 'Haryana', coords: [76.08, 29.06] }

// One entry = one "stop" in the scroll story.
// The destinations are just examples to make the animation tell a story.
//
// Optional fields:
// - fan:  several destinations at once (we draw one flight path per point)
// - home: no flight at all, we zoom on Haryana instead
export const SERVICES = [
  {
    id: 'tours',
    title: 'Tour packages',
    text: 'Ready-made and custom holidays: flights, hotels, transfers and sightseeing planned in one go.',
    dest: { name: 'Bali', coords: [115.19, -8.41] },
  },
  {
    id: 'study',
    title: 'Study visa',
    text: 'Help choosing a course, preparing your application and putting your student visa file together.',
    dest: { name: 'Toronto', coords: [-79.38, 43.65] },
  },
  {
    id: 'tourist',
    title: 'Tourist visa',
    text: 'Document checklists, form filling and appointment booking for visitor visas.',
    dest: { name: 'Paris', coords: [2.35, 48.86] },
  },
  {
    id: 'immigration',
    title: 'Immigration help',
    text: 'Guidance on permanent residence and family pathways, step by step, with honest advice on your options.',
    dest: { name: 'Sydney', coords: [151.21, -33.87] },
  },
  {
    id: 'tickets',
    title: 'Air tickets',
    text: 'Domestic and international fares compared and booked for you, one-way or return.',
    dest: { name: 'Worldwide', coords: [-0.13, 51.51] },
    // Air tickets = "we fly you anywhere", so we show several flights at once.
    fan: [
      [-0.13, 51.51], // London
      [-74.0, 40.71], // New York
      [103.82, 1.35], // Singapore
      [139.69, 35.68], // Tokyo
      [37.62, 55.75], // Moscow
    ],
  },
  {
    id: 'forex',
    title: 'Money exchange',
    text: 'Foreign currency for your trip, so you land with cash in hand.',
    dest: { name: 'Dubai', coords: [55.27, 25.2] },
  },
  {
    id: 'passport',
    title: 'Passport services',
    text: 'New passports, renewals and corrections: we prepare the paperwork and book your appointment.',
    // Passport work happens locally, so no flight: we zoom on home instead.
    dest: { name: 'Haryana', coords: [76.08, 29.06] },
    home: true,
  },
]
