// The agency's contact details, in ONE place.
// The menu, the contact section, the footer and the floating WhatsApp button all read from here,
// so when the client sends their real details, we change them once.

export const CONTACT = {
  phone: '+91 94163 45477', // placeholder
  // wa.me links need the number with the country code, digits only (no +, no spaces).
  whatsappNumber: '919416345477',
  hours: 'Mon – Sat, 10:00 – 19:00', // placeholder
}

// The agency's offices. ⚠️ EXAMPLE addresses: to replace with the real ones from the client.
// Everywhere we show them (menu, contact form, footer), each office is a link that opens Google Maps,
// so getting directions is one tap away.
export const OFFICES = [
  { name: 'Gurugram office', address: 'Sector 14, Gurugram, Haryana 122001, India' },
  { name: 'Karnal office', address: 'Model Town, Karnal, Haryana 132001, India' },
]

// Google Maps "search" link: works on every device, opens the Maps app on phones,
// and needs no API key. Once we have the exact Google Maps place of each office,
// we can paste its share link here instead, which is even more precise.
export const mapsLink = (address) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`

// Builds a WhatsApp link. With `text`, the message is already typed when WhatsApp opens.
// encodeURIComponent turns spaces, line breaks and accents into a format a URL accepts.
export const whatsappLink = (text) =>
  `https://wa.me/${CONTACT.whatsappNumber}` + (text ? `?text=${encodeURIComponent(text)}` : '')
