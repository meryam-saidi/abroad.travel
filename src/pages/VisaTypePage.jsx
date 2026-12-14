// One page per visa type: /visas/study-visa, /visas/work-visa...
// Placeholder for now; the real template (who it's for, countries, documents, process, FAQ, form) comes in phase B.
import { Link, useParams } from 'react-router-dom'
import { VISA_TYPES } from '../data/services'
import NotFound from './NotFound'

export default function VisaTypePage() {
  // useParams gives us the variable part of the address: for /visas/study-visa, slug = "study-visa".
  const { slug } = useParams()
  const visa = VISA_TYPES.find((v) => v.slug === slug)
  if (!visa) return <NotFound /> // /visas/anything-else → 404

  return (
    <section className="page-placeholder band">
      <p className="kicker"><Link to="/visas">Visas</Link> / {visa.title}</p>
      <h1>{visa.title}</h1>
      <p>{visa.text}</p>
      <p className="example-note">Temporary page: the full visa page comes next.</p>
      <Link className="btn" to="/#contact">Free consultation</Link>
    </section>
  )
}
