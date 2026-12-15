// The agency's contact details, in ONE place.
// The menu, the contact section, the footer and the floating WhatsApp button all read from here,
// so when something changes, we change it once.

export const CONTACT = {
  phone: '+91 90566 65477',
  // wa.me links need the number with the country code, digits only (no +, no spaces).
  whatsappNumber: '919056665477',
  email: 'abroadtravelandvisa29@gmail.com',
  // We keep only the clean profile address: the "?dmpr=..." part of the shared link is just Instagram's sharing tracker.
  instagram: 'https://www.instagram.com/abroadtravelandvisa/',
  youtube: 'https://www.youtube.com/@abroadtravelandvisadvisor',
  hours: 'Mon – Sat, 10:00 – 19:00', // placeholder
}

// The agency's offices (one for now). Everywhere we show them (menu, contact form, footer),
// each office is a link that opens Google Maps, so getting directions is one tap away.
// - name:    what we show on the site
// - address: the full address (shown when we hover the link)
// - maps:    the office's own Google Maps link, shared by the client. Optional: without it,
//            we fall back to a Maps search on the address (see mapsLink below).
export const OFFICES = [
  {
    name: 'Bhuna office',
    address: 'Gate No. 2, First Floor, Uklana Rd, near Anaj Mandi, Bhuna, Haryana 125111, India',
    maps: 'https://maps.app.goo.gl/nwKPF8HQHgAD42yd8',
  },
]

// Google Maps "search" link: works on every device, opens the Maps app on phones,
// and needs no API key. Used only for an office that has no `maps` link of its own.
export const mapsLink = (address) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`

// Builds a WhatsApp link. With `text`, the message is already typed when WhatsApp opens.
// encodeURIComponent turns spaces, line breaks and accents into a format a URL accepts.
export const whatsappLink = (text) =>
  `https://wa.me/${CONTACT.whatsappNumber}` + (text ? `?text=${encodeURIComponent(text)}` : '')
