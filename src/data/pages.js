// The content of the inner pages: one entry per category page, one per visa type page.
// The pages themselves (CategoryPage.jsx, VisaTypePage.jsx) are templates: they only read from here.
//
// ⚠️ EXAMPLE CONTENT: realistic, but written by us. Every text, country and document list
// must be checked with the client before going live. Answers stay careful on purpose:
// no promised timelines, no guaranteed results.

// Places used by the mini globes, [longitude, latitude] (same order as data/services.js).
const PLACES = {
  CA: [-79.38, 43.65], // Toronto
  US: [-74.0, 40.71], // New York
  AE: [55.27, 25.2], // Dubai
  UK: [-0.13, 51.51], // London
  AU: [151.21, -33.87], // Sydney
  EU: [2.35, 48.86], // Paris (for Schengen)
  DE: [13.4, 52.52], // Berlin
}
const place = (code, name, text) => ({ code, name, text, coords: PLACES[code] })

// The 3 "why us" points, the same on every inner page.
export const WHY_US = [
  { title: 'One advisor', text: 'The same person follows your file from the first meeting to the day you fly.' },
  { title: 'Honest advice', text: "We tell you clearly what your options are, and when it's better to wait." },
  { title: 'An office near you', text: 'Visit our office in Bhuna, or talk to us on WhatsApp.' },
]

// The steps of a visa file. Used by default on every visa page that doesn't define its own.
const VISA_STEPS = [
  { title: 'Free consultation', text: 'We look at your plans and your profile together, in our office or on a call.' },
  { title: 'Document checklist', text: 'The exact list for your visa and country, nothing more, nothing less.' },
  { title: 'Application', text: 'We fill in the forms, check every page and submit your file.' },
  { title: 'Appointment and biometrics', text: 'We book your slot and prepare you for the visit or the interview.' },
  { title: 'Decision', text: 'The embassy decides. We follow up with you until you have an answer.' },
]

// Questions that fit every visa page, added after each visa's own questions.
const VISA_COMMON_FAQ = [
  { q: 'Can you guarantee my visa?', a: 'No one can: only the embassy decides. We make sure your file is complete, consistent and submitted on time, which avoids most avoidable refusals.' },
  { q: 'How much do your services cost?', a: 'Our fee depends on the visa and is told to you upfront, separately from the embassy fees. The first consultation is free.' },
]

// ---------- Category pages (keyed by the category id from data/services.js)
export const CATEGORY_PAGES = {
  visas: {
    heroTitle: 'Visa services in India',
    lead: 'Study, tourist, work, business and family visas. We prepare your file, check every page and book your appointment, with one advisor all along.',
    listTitle: 'Which visa do you need?',
    steps: VISA_STEPS,
    faq: [
      { q: 'Which visa do I need for my trip?', a: 'It depends on why you travel and how long you stay. Tell us your plans at the free consultation and we tell you which visa fits.' },
      { q: 'How long does a visa take?', a: 'It depends on the country, the visa type and the season. The embassy sets the timeline; we give you the current typical range for your case.' },
      ...VISA_COMMON_FAQ,
    ],
  },
  immigration: {
    heroTitle: 'Immigration consultants in India',
    lead: 'Permanent residence and family pathways, explained step by step. We look at your profile honestly before you spend anything.',
    listTitle: 'How we help',
    steps: [
      { title: 'Eligibility assessment', text: 'We look at your age, studies, work experience and language level.' },
      { title: 'Choosing a pathway', text: 'We explain the options that fit your profile, and the ones that don’t.' },
      { title: 'Preparing your profile', text: 'Documents, translations and the test scores you may need.' },
      { title: 'Application', text: 'We prepare and submit your application, and track it with you.' },
      { title: 'Decision and next steps', text: 'The authorities decide. We help you plan your move if it’s approved.' },
    ],
    faq: [
      { q: 'Am I eligible for permanent residence?', a: 'It depends on each country’s rules and on your profile. The eligibility assessment tells you where you stand before any application.' },
      { q: 'How long does immigration take?', a: 'Usually several months, sometimes more. It depends on the country and the pathway; we tell you the current typical range.' },
      { q: 'Do I need a language test?', a: 'Most pathways ask for one (for example IELTS or PTE). We tell you which test and which score your pathway requires.' },
    ],
  },
  travel: {
    heroTitle: 'Tour packages and air tickets',
    lead: 'Holidays, family trips and flights, planned in one go: flights, hotels, transfers and sightseeing, with your visa if you need one.',
    listTitle: 'What we plan for you',
    steps: [
      { title: 'Tell us your trip', text: 'Where, when, how many people and your budget.' },
      { title: 'Your proposal', text: 'We send you an itinerary or the best fares we found.' },
      { title: 'Booking', text: 'Flights, hotels and transfers booked once you confirm.' },
      { title: 'Visa if needed', text: 'We handle the visa for your destination in parallel.' },
      { title: 'Have a good trip', text: 'Your documents ready, and a contact if anything changes.' },
    ],
    faq: [
      { q: 'Can you customise a tour package?', a: 'Yes. Ready-made packages are a starting point; we adapt dates, hotels and activities to you.' },
      { q: 'Do you book domestic flights too?', a: 'Yes, domestic and international, one-way, return or multi-city.' },
      { q: 'Can you change or cancel my ticket?', a: 'We help you with changes and cancellations; the conditions depend on the airline and the fare.' },
    ],
  },
  forex: {
    heroTitle: 'Money exchange in Bhuna',
    lead: 'Foreign currency for your trip or your studies, so you land with cash in hand.',
    listTitle: 'What we offer',
    steps: [
      { title: 'Tell us what you need', text: 'Which currency, how much and when you travel.' },
      { title: 'Today’s rate', text: 'We tell you the rate and the total before anything is done.' },
      { title: 'Your documents', text: 'Passport, ticket or visa, as the rules require.' },
      { title: 'Collect your currency', text: 'Cash or a loaded travel card, ready for your trip.' },
    ],
    faq: [
      { q: 'Which documents do I need to buy currency?', a: 'Usually your passport and proof of travel such as a ticket or visa. We tell you exactly what to bring.' },
      { q: 'Is a forex card better than cash?', a: 'A card is safer for larger amounts; cash is handy for your first days. Many travellers take both.' },
    ],
  },
  passport: {
    heroTitle: 'Passport services in India',
    lead: 'New passports, renewals and corrections: we prepare the paperwork and book your appointment.',
    listTitle: 'What we handle',
    steps: [
      { title: 'Check your case', text: 'New passport, renewal or correction: we tell you what applies.' },
      { title: 'Documents', text: 'Your checklist of proofs of address, date of birth and identity.' },
      { title: 'Online application', text: 'We fill in the form and book your appointment.' },
      { title: 'Appointment', text: 'You visit the passport office with your documents.' },
      { title: 'Delivery', text: 'Your passport is sent to you after the verification.' },
    ],
    faq: [
      { q: 'How long does a passport take?', a: 'It depends on the type of application and the police verification. We tell you the current typical range.' },
      { q: 'Can you help with a passport for my child?', a: 'Yes, we prepare the application and the documents needed for minors.' },
    ],
  },
}

// ---------- Visa type pages (keyed by the visa slug from data/services.js)
export const VISA_PAGES = {
  'study-visa': {
    heroTitle: 'Study visa consultants in India',
    lead: 'From choosing your course to your student visa interview: one advisor guides your whole file.',
    profiles: [
      { title: 'After 12th', text: 'Bachelor programmes and diplomas abroad.' },
      { title: 'Graduates', text: "Master's degrees and postgraduate diplomas." },
      { title: 'Parents', text: 'You want to understand the process and the budget for your child.' },
    ],
    countriesTitle: 'Where our students go',
    countries: [
      place('CA', 'Canada', 'Colleges and universities, study permit.'),
      place('US', 'United States', 'F-1 student visa and interview prep.'),
      place('AE', 'Dubai (UAE)', 'Short courses and international campuses.'),
      place('UK', 'United Kingdom', "One-year master's programmes."),
    ],
    does: ['Course and university shortlist', 'Application and SOP guidance', 'Financial documents check', 'Visa forms and appointment', 'Interview preparation'],
    docs: ['Valid passport', 'Admission or offer letter', 'Academic records and test scores', 'Proof of funds', 'Photos and forms'],
    steps: [
      { title: 'Free consultation', text: 'Your profile, your budget and the countries that fit.' },
      { title: 'Courses and applications', text: 'We shortlist courses and help with your applications and SOP.' },
      { title: 'Offer letter', text: 'Once you are accepted, we prepare your visa file.' },
      { title: 'Visa application', text: 'Forms, documents, appointment and interview preparation.' },
      { title: 'Decision and departure', text: 'The embassy decides; we help you prepare your departure.' },
    ],
    faq: [
      { q: 'Do I need IELTS for a study visa?', a: 'Most universities and countries ask for an English test such as IELTS or PTE. We tell you which one and which score your course needs.' },
      { q: 'When should I start my application?', a: 'Ideally 8 to 12 months before your course starts, to have time for applications, offer letters and the visa.' },
      { q: 'Can I work while studying?', a: 'Many countries allow part-time work for students, with limits. The rules change, so we check them for your country.' },
    ],
  },
  'tourist-visa': {
    heroTitle: 'Tourist visa services in India',
    lead: 'Holidays and family visits abroad: the right checklist, forms filled in for you and your appointment booked.',
    profiles: [
      { title: 'Holidays', text: 'Tourism, sightseeing and short trips abroad.' },
      { title: 'Family visits', text: 'Visit your children, relatives or friends abroad.' },
      { title: 'First trip abroad', text: 'You have never applied for a visa and want it done right.' },
    ],
    countriesTitle: 'Popular destinations',
    countries: [
      place('AE', 'Dubai (UAE)', 'Short holidays and family visits.'),
      place('CA', 'Canada', 'Visitor visa for family and tourism.'),
      place('US', 'United States', 'B-1/B-2 visitor visa and interview prep.'),
      place('EU', 'Schengen area', 'One visa for 29 European countries.'),
    ],
    does: ['The right visa for your trip', 'Personal document checklist', 'Forms filled in and checked', 'Appointment booking', 'Interview preparation when needed'],
    docs: ['Valid passport', 'Photos and forms', 'Bank statements', 'Income tax returns', 'Travel plan and hotel bookings', 'Invitation letter for family visits'],
    faq: [
      { q: 'How early should I apply?', a: 'As soon as your dates are fixed. Appointment waiting times vary a lot by country and season.' },
      { q: 'My parents want to visit me abroad. Can you help?', a: 'Yes, family visit visas are a big part of what we do, including the invitation letter you need to send.' },
    ],
  },
  'work-visa': {
    heroTitle: 'Work visa consultants in India',
    lead: 'Work permits and job-based visas: we check your documents and your employer’s, and prepare a clean file.',
    profiles: [
      { title: 'With a job offer', text: 'You have an offer and need the visa that goes with it.' },
      { title: 'Skilled workers', text: 'You want to know which countries need your skills.' },
      { title: 'Healthcare and trades', text: 'Nurses, technicians and other in-demand jobs.' },
    ],
    countriesTitle: 'Popular destinations',
    countries: [
      place('CA', 'Canada', 'Work permits linked to a job offer.'),
      place('AE', 'Dubai (UAE)', 'Employment visas through your employer.'),
      place('DE', 'Germany', 'Skilled worker visas.'),
      place('AU', 'Australia', 'Employer-sponsored visas.'),
    ],
    does: ['Check of your job offer and contract', 'Degree and experience documents', 'Forms and appointment', 'Medical and police certificates guidance', 'Pre-departure checklist'],
    docs: ['Valid passport', 'Job offer or contract', 'Degrees and certificates', 'Experience letters', 'Police clearance certificate', 'Medical certificate if required'],
    faq: [
      { q: 'Can you find me a job abroad?', a: 'We help with the visa once you have a job offer. Be careful with anyone promising jobs abroad for a fee.' },
      { q: 'Do I need my degrees verified?', a: 'Some countries ask for a credential assessment or attestation. We tell you if yours does.' },
    ],
  },
  'business-visa': {
    heroTitle: 'Business visa services in India',
    lead: 'Meetings, conferences and trade fairs abroad: a clear file that shows the purpose of your trip.',
    profiles: [
      { title: 'Meetings', text: 'Visit clients, partners or suppliers abroad.' },
      { title: 'Conferences and fairs', text: 'Trade fairs, exhibitions and events.' },
      { title: 'Company visits', text: 'Training or visits to your company’s offices abroad.' },
    ],
    countriesTitle: 'Popular destinations',
    countries: [
      place('US', 'United States', 'B-1 business visitor visa.'),
      place('AE', 'Dubai (UAE)', 'Business visits and trade fairs.'),
      place('UK', 'United Kingdom', 'Standard visitor visa for business.'),
      place('EU', 'Schengen area', 'Business visa for Europe.'),
    ],
    does: ['Choice of the right visa', 'Invitation and company letters checked', 'Forms and appointment', 'Interview preparation', 'Travel bookings if needed'],
    docs: ['Valid passport', 'Invitation letter from the host company', 'Letter from your company', 'Income tax returns', 'Bank statements'],
    faq: [
      { q: 'Can I attend a trade fair on a tourist visa?', a: 'It depends on the country; many ask for a business visa. We check the rules for your destination.' },
    ],
  },
  'spouse-dependent-visa': {
    heroTitle: 'Spouse and dependent visas',
    lead: 'Join your partner or family member abroad: we prepare the relationship and financial proofs embassies look at.',
    profiles: [
      { title: 'Spouse of a student', text: 'Your partner studies abroad and you want to join them.' },
      { title: 'Spouse of a worker', text: 'Your partner works or lives abroad.' },
      { title: 'Children', text: 'Your children join you or your partner abroad.' },
    ],
    countriesTitle: 'Popular destinations',
    countries: [
      place('CA', 'Canada', 'Spousal open work permits and visitor visas.'),
      place('AU', 'Australia', 'Dependent and partner visas.'),
      place('UK', 'United Kingdom', 'Dependant visas.'),
      place('US', 'United States', 'Dependent visas for family members.'),
    ],
    does: ['Check of your partner’s status', 'Relationship proofs prepared', 'Financial documents check', 'Forms and appointment', 'Interview preparation'],
    docs: ['Valid passport', 'Marriage certificate', 'Proof of your partner’s status abroad', 'Photos and proofs of relationship', 'Proof of funds'],
    faq: [
      { q: 'What do embassies look at for a spouse visa?', a: 'Mainly that the relationship is genuine and that you can support yourselves. We help you show both clearly.' },
    ],
  },
}

// Every visa page gets the common steps and questions, unless it defines its own steps.
for (const page of Object.values(VISA_PAGES)) {
  page.steps = page.steps || VISA_STEPS
  page.faq = [...page.faq, ...VISA_COMMON_FAQ]
}
