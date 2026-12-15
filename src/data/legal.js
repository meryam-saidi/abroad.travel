// The content of the legal pages: /privacy, /terms, /anti-fraud.
//
// ⚠️ DRAFTS. They're written to be clear and honest, but they are not legal advice:
// the client should have them checked (ideally by a lawyer) before going live.
// Parts in [square brackets] are things only the client can tell us.
//
// Format: each page has a title, an intro, and sections. A section has a heading and
// either paragraphs (p) or a bullet list (list), or both.
import { CONTACT, OFFICES } from './contact'

const office = OFFICES[0]
const UPDATED = 'December 2026'

export const LEGAL_PAGES = {
  privacy: {
    path: '/privacy',
    title: 'Privacy policy',
    updated: UPDATED,
    intro: 'This page explains what information we collect when you contact Abroad Travel & Visa Advisor, why we use it and how you can control it.',
    sections: [
      {
        h: 'Who we are',
        p: [`Abroad Travel & Visa Advisor is a private travel and visa assistance agency based at ${office.address}. You can reach us at ${CONTACT.email} or ${CONTACT.phone}.`],
      },
      {
        h: 'What we collect',
        p: ['Only what you choose to give us:'],
        list: [
          'your name, phone number and the service and destination you are interested in, when you use our contact form, WhatsApp, a phone call or an email;',
          'the documents you share with us to prepare an application (for example a passport copy or bank statements), only for the service you asked for.',
        ],
      },
      {
        h: 'How the contact form works',
        p: ['The form on this website does not store your information on our website. When you press "Send on WhatsApp", it opens WhatsApp with your message already written, and nothing is sent until you press send there. From then on, WhatsApp’s own privacy policy also applies.'],
      },
      {
        h: 'Why we use it',
        list: ['to answer your questions and give you advice;', 'to prepare and follow the applications and bookings you ask us to handle;', 'to meet our legal obligations.'],
      },
      {
        h: 'Who we share it with',
        p: ['Only with the people needed to deliver the service you asked for: embassies, visa application centres, authorities, airlines, hotels or tour partners. We never sell your information and we do not use it for advertising.'],
      },
      {
        h: 'How long we keep it',
        p: ['As long as needed for your service and for our legal obligations, then we delete it. [Exact duration to confirm with the client.]'],
      },
      {
        h: 'Your rights',
        p: [`Under India’s Digital Personal Data Protection Act, 2023, you can ask us to access, correct or delete your information, or withdraw your consent. Write to ${CONTACT.email} and we will answer as soon as possible.`],
      },
      {
        h: 'Cookies and this website',
        p: [
          'This website does not use advertising or tracking cookies. It keeps one small note in your browser for the length of your visit, so the opening animation only plays once.',
          'Our fonts are loaded from Google Fonts, so Google receives the technical information any website visit sends (such as your IP address).',
        ],
      },
    ],
  },

  terms: {
    path: '/terms',
    title: 'Terms of service',
    updated: UPDATED,
    intro: 'These terms explain how we work with you. Please read them before you start an application or a booking with us.',
    sections: [
      {
        h: 'Who we are',
        p: ['Abroad Travel & Visa Advisor is a private agency. We are not affiliated with any embassy, consulate or government. We help you prepare and submit your applications; we do not make visa or immigration decisions.'],
      },
      {
        h: 'No guaranteed results',
        p: ['Visa, immigration and passport decisions are made only by the authorities of each country. Nobody can guarantee an approval or a processing time, and neither do we. What we commit to is a complete, carefully checked file, submitted on time.'],
      },
      {
        h: 'Your responsibilities',
        list: [
          'give us accurate information and genuine documents;',
          'tell us quickly about any change in your situation;',
          'attend your appointments and interviews.',
        ],
        p: ['If we find false information or documents, we stop working on the file.'],
      },
      {
        h: 'Fees and refunds',
        p: [
          'Our service fee is told to you before we start, separately from embassy, visa centre, airline, hotel and other third-party fees.',
          'Third-party fees follow the rules of those organisations and are usually not refundable. [Our own refund policy: to be defined by the client.]',
        ],
      },
      {
        h: 'Travel bookings and money exchange',
        p: ['Flights, hotels and tour packages follow the conditions of each airline and partner, including for changes and cancellations. Currency exchange follows the rules in force and the rate on the day of the transaction.'],
      },
      {
        h: 'Information on this website',
        p: ['The information on this website is general and can change, as visa rules often do. Always check your own case with us before making decisions.'],
      },
      {
        h: 'Applicable law',
        p: ['These terms are governed by the laws of India. [Competent courts to confirm with the client.]'],
      },
    ],
  },

  antiFraud: {
    path: '/anti-fraud',
    title: 'Stay safe from visa fraud',
    updated: UPDATED,
    intro: 'Visa and job scams are common. Here is how to recognise them, and how to check that you are really talking to us.',
    sections: [
      {
        h: 'We will never',
        list: [
          'guarantee a visa, a job or a processing time;',
          'offer you a job abroad in exchange for money;',
          'ask for your passwords or one-time codes (OTP);',
          'ask you to pay into a personal bank account. [Accepted payment methods: to confirm with the client.]',
        ],
      },
      {
        h: 'Our only official contacts',
        list: [
          `Phone and WhatsApp: ${CONTACT.phone}`,
          `Email: ${CONTACT.email}`,
          `Office: ${office.address}`,
        ],
        p: ['If someone contacts you in our name from another number or address, check with us first using the contacts above.'],
      },
      {
        h: 'Warning signs of a scam',
        list: [
          'a "guaranteed visa" or a "100% success rate";',
          'pressure to pay quickly, or a price far below everyone else;',
          'a job offer abroad you never applied for;',
          'documents prepared for you that contain false information.',
        ],
      },
      {
        h: 'If you think you’ve been targeted',
        p: ['Stop paying, keep all messages and receipts, and report it to the National Cyber Crime helpline by calling 1930 or at cybercrime.gov.in. You can also tell us, so we can warn others.'],
      },
    ],
  },
}
