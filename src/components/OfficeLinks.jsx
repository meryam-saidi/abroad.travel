// The list of offices as Google Maps links. Used in the menu, the contact section and the footer,
// so the three always show the same thing.
import { OFFICES, mapsLink } from '../data/contact'

export default function OfficeLinks({ className = '' }) {
  return (
    <ul className={'office-links ' + className}>
      {OFFICES.map((o) => (
        <li key={o.name}>
          {/* The title attribute shows the full address when we hover the link */}
          {/* o.maps || ... = use the office's own Google Maps link if we have it, otherwise search the address */}
          <a href={o.maps || mapsLink(o.address)} target="_blank" rel="noreferrer" title={o.address}>
            {o.name} <span aria-hidden="true">↗</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
