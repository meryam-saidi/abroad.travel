// One page per service, at /services/:slug.
// For now it's only a placeholder to check the routing works: the real template
// (hero with the mini globe, sections, FAQ, form...) comes in step 4.
import { Link, useParams } from 'react-router-dom'
import { SERVICES } from '../data/services'
import NotFound from './NotFound'

export default function ServicePage() {
  // useParams gives us the variable parts of the address: for /services/study-visa, slug = "study-visa".
  const { slug } = useParams()
  const service = SERVICES.find((s) => s.slug === slug)
  if (!service) return <NotFound /> // /services/anything-else → 404

  return (
    <section className="page-placeholder band">
      <p className="kicker">Service</p>
      <h1>{service.title}</h1>
      <p>{service.text}</p>
      <p className="example-note">Temporary page: the full service page comes next.</p>
      <Link className="btn" to="/">Back to home</Link>
    </section>
  )
}
