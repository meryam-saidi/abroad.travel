// All the agency's services, organised in 5 CATEGORIES (like Indian visa and travel agency sites do):
// Visas · Immigration · Travel · Money exchange · Passport services.
// Each category has its own page and its own stop in the globe story, and contains several services (`items`).
//
// Everything that shows a service (globe story, Services section, contact form, pages) reads from here,
// so we change texts, order or destinations here without touching the animation code.
//
// Coordinates are always written [longitude, latitude] (x first, then y).
// That's the order d3-geo expects, and it's the opposite of Google Maps,
// which shows "lat, lon". Easy to mix up, so we double-check when we add a place.

// Where every flight starts. On the globe, the point is in Haryana (where the office is),
// but the name we show in the texts is "India": it reads better for visitors everywhere.
export const ORIGIN = { name: 'India', coords: [76.08, 29.06] }

// One entry = one category = one "stop" in the scroll story.
//
// - path:  the category's page address. Written by hand (not built from the title),
//          so the address, and Google's link to it, doesn't break if we rename a title.
// - where: the small line above the title in the globe story.
// - items: the services inside the category. Visa types have a `slug`: each gets its own page (/visas/<slug>).
//
// Globe settings (one of the three):
// - dest: one flight to one place
// - fan:  several flights at once (one per point)
// - home: no flight at all, we zoom on India instead
//
// ⚠️ EXAMPLE texts and destinations, to check with the client. Their main countries are Canada, USA and Dubai.
export const CATEGORIES = [
  {
    id: 'visas',
    path: '/visas',
    title: 'Visas',
    where: 'India → Canada · USA · Dubai',
    text: 'Study, tourist, work, business and family visas: we prepare your file, check every page and book your appointment.',
    items: [
      { slug: 'study-visa', title: 'Study visa', text: 'University shortlist, application, SOP and student visa file.' },
      { slug: 'tourist-visa', title: 'Tourist / visit visa', text: 'Holidays and family visits: checklist, forms and appointment.' },
      { slug: 'work-visa', title: 'Work visa', text: 'Work permits and job-based visas, with the documents your employer needs.' },
      { slug: 'business-visa', title: 'Business visa', text: 'Meetings, conferences and trade fairs abroad.' },
      { slug: 'spouse-dependent-visa', title: 'Spouse & dependent visa', text: 'Join your partner or family member abroad.' },
    ],
    // Their three main countries. The text says USA / Canada; the flights land on precise points.
    // Vancouver and New York rather than Toronto and New York: their routes from India go
    // different ways around the pole, so the two flights don't overlap on the globe.
    fan: [
      [-123.12, 49.28], // Vancouver (Canada)
      [-74.0, 40.71], // New York (USA)
      [55.27, 25.2], // Dubai (UAE)
    ],
  },
  {
    id: 'immigration',
    path: '/immigration',
    title: 'Immigration',
    where: 'India → Canada',
    text: 'Permanent residence and family pathways, step by step, with honest advice on your options.',
    items: [
      { title: 'Eligibility assessment', text: 'We look at your profile and tell you which pathways fit.' },
      { title: 'Permanent residence (PR)', text: 'From your profile to your PR application.' },
      { title: 'Family sponsorship', text: 'Bring your family to join you abroad.' },
    ],
    dest: { name: 'Canada', coords: [-79.38, 43.65] }, // Toronto: another Canadian point than the Visas flight
  },
  {
    id: 'travel',
    path: '/travel',
    title: 'Travel',
    where: 'Holidays and flights worldwide',
    text: 'Tour packages and air tickets: flights, hotels, transfers and sightseeing planned in one go.',
    items: [
      { title: 'Tour packages', text: 'Ready-made and custom holidays, for families and groups.' },
      { title: 'Air tickets', text: 'Domestic and international fares compared and booked for you.' },
    ],
    fan: [
      [115.19, -8.41], // Bali
      [2.35, 48.86], // Paris
      [103.82, 1.35], // Singapore
      [73.51, 4.17], // Malé (Maldives)
    ],
  },
  {
    id: 'forex',
    path: '/money-exchange',
    title: 'Money exchange',
    where: 'India → London',
    text: 'Foreign currency for your trip, so you land with cash in hand.',
    items: [
      { title: 'Currency notes', text: 'Major currencies for your first days abroad.' },
      { title: 'Forex cards', text: 'Help choosing and loading a travel card.' },
    ],
    dest: { name: 'London', coords: [-0.13, 51.51] },
  },
  {
    id: 'passport',
    path: '/passport',
    title: 'Passport services',
    where: 'Right here in India',
    text: 'New passports, renewals and corrections: we prepare the paperwork and book your appointment.',
    items: [
      { title: 'New passport', text: 'First passport, for adults and children.' },
      { title: 'Renewal', text: 'Expired or almost full passports.' },
      { title: 'Corrections', text: 'Name, address or other details to update.' },
    ],
    home: true,
  },
]

// Shortcut: the visa types (the only services with their own page for now).
export const VISA_TYPES = CATEGORIES.find((c) => c.id === 'visas').items
