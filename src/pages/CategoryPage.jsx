// One page per category: /visas, /immigration, /travel, /money-exchange, /passport.
// For now it's a simple placeholder listing the category's services; the real template
// (hero with the mini globe, sections, FAQ, form...) comes in phase B.
//
// The route tells us which category to show with the `id` prop (see routes.jsx).
import { Link } from 'react-router-dom'
import { CATEGORIES } from '../data/services'
import NotFound from './NotFound'

export default function CategoryPage({ id }) {
  const category = CATEGORIES.find((c) => c.id === id)
  if (!category) return <NotFound />

  return (
    <section className="page-placeholder band">
      <p className="kicker">Our services</p>
      <h1>{category.title}</h1>
      <p>{category.text}</p>

      <ul className="page-items">
        {category.items.map((item) => (
          <li key={item.title}>
            {/* Visa types have their own page (they have a slug); the other services don't, for now. */}
            {item.slug ? (
              <Link to={`${category.path}/${item.slug}`}>{item.title} <span aria-hidden="true">→</span></Link>
            ) : (
              <strong>{item.title}</strong>
            )}
            <span>{item.text}</span>
          </li>
        ))}
      </ul>

      <p className="example-note">Temporary page: the full category page comes next.</p>
      <Link className="btn" to="/#contact">Free consultation</Link>
    </section>
  )
}
