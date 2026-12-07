// All the content of the globe story lives here, so we can change texts,
// destinations or the order of the services without touching the animation code.
//
// Coordinates are always written [longitude, latitude] (x first, then y).
// That's the order d3-geo expects, and it's the opposite of Google Maps,
// which shows "lat, lon". Easy to mix up, so we double-check when we add a place.

// Where every flight starts. On the globe, the point is in Haryana (where the office is),
// but the name we show in the texts is "India": it reads better for visitors everywhere.
// We'll replace it with the client's exact city later.
export const ORIGIN = { name: 'India', coords: [76.08, 29.06] }

// One entry = one "stop" in the scroll story.
// The destinations are just examples to make the animation tell a story.
//
// `slug` is the end of the service's page address. We write it by hand instead of building it
// from the title, so the address (and Google's link to it) doesn't break if we rename a title.
//
// `includes` is used by the Services section (the cards under the globe).
//
// Optional fields:
// - fan:  several destinations at once (we draw one flight path per point)
// - home: no flight at all, we zoom on Haryana instead
export const SERVICES = [
  {
    id: 'tours',
    slug: 'tour-packages', // the page address: /services/tour-packages
    title: 'Tour packages',
    text: 'Ready-made and custom holidays: flights, hotels, transfers and sightseeing planned in one go.',
    includes: ['Custom or ready-made itineraries', 'Hotels, transfers and sightseeing', 'Group and family packages'],
    dest: { name: 'Bali', coords: [115.19, -8.41] },
  },
  {
    id: 'study',
    slug: 'study-visa', // the page address: /services/study-visa
    title: 'Study visa',
    text: 'Help choosing a course, preparing your application and putting your student visa file together.',
    includes: ['Course and university shortlist', 'Application and SOP guidance', 'Student visa file and interview prep'],
    // The text says Canada; the flight still lands on Toronto's coordinates (a flight needs a precise point).
    dest: { name: 'Canada', coords: [-79.38, 43.65] },
  },
  {
    id: 'tourist',
    slug: 'tourist-visa', // the page address: /services/tourist-visa
    title: 'Tourist visa',
    text: 'Document checklists, form filling and appointment booking for visitor visas.',
    includes: ['Document checklist for your country', 'Form filling and review', 'Appointment booking'],
    dest: { name: 'Paris', coords: [2.35, 48.86] },
  },
  {
    id: 'immigration',
    slug: 'immigration-help', // the page address: /services/immigration-help
    title: 'Immigration help',
    text: 'Guidance on permanent residence and family pathways, step by step, with honest advice on your options.',
    includes: ['Profile assessment of your options', 'PR and family pathway guidance', 'Document preparation, step by step'],
    dest: { name: 'Sydney', coords: [151.21, -33.87] },
  },
  {
    id: 'tickets',
    slug: 'air-tickets', // the page address: /services/air-tickets
    title: 'Air tickets',
    text: 'Domestic and international fares compared and booked for you, one-way or return.',
    includes: ['Domestic and international fares', 'One-way, return and multi-city', 'Date changes and cancellations'],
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
    slug: 'money-exchange', // the page address: /services/money-exchange
    title: 'Money exchange',
    text: 'Foreign currency for your trip, so you land with cash in hand.',
    includes: ['Major currencies', 'Cash for your first days abroad', 'Help with travel cards'],
    dest: { name: 'Dubai', coords: [55.27, 25.2] },
  },
  {
    id: 'passport',
    slug: 'passport-services', // the page address: /services/passport-services
    title: 'Passport services',
    text: 'New passports, renewals and corrections: we prepare the paperwork and book your appointment.',
    includes: ['New passports and renewals', 'Name or address corrections', 'Appointment booking and paperwork'],
    // Passport work happens locally, so no flight: we zoom on home instead.
    dest: { name: 'India', coords: [76.08, 29.06] },
    home: true,
  },
]
