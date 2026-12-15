// The 3 "why us" points, shown on every inner page (content in data/pages.js).
import { WHY_US } from '../data/pages'

export default function WhyUs() {
  return (
    <section className="why band">
      <ul className="why-list">
        {WHY_US.map((w) => (
          <li className="reveal" key={w.title}>
            <h3>{w.title}</h3>
            <p>{w.text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
