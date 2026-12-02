// The agency's contact details, in ONE place.
// The menu, the contact section, the footer and the floating WhatsApp button all read from here,
// so when the client sends their real details, we change them once.

export const CONTACT = {
  phone: '+91 00000 00000', // placeholder
  // wa.me links need the number with the country code, digits only (no +, no spaces).
  whatsappNumber: '919416345477',
  address: 'Haryana, India', // placeholder
  hours: 'Mon – Sat, 10:00 – 19:00', // placeholder
}

// Builds a WhatsApp link. With `text`, the message is already typed when WhatsApp opens.
// encodeURIComponent turns spaces, line breaks and accents into a format a URL accepts.
export const whatsappLink = (text) =>
  `https://wa.me/${CONTACT.whatsappNumber}` + (text ? `?text=${encodeURIComponent(text)}` : '')
