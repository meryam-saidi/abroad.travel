// Shown for any address that doesn't exist. Kept simple for now; we'll style it with the other pages.
import Link from '../components/TransitionLink' // our Link: same as React Router's, with the board transition

export default function NotFound() {
  return (
    <section className="page-placeholder band">
      <p className="kicker">Error 404</p>
      <h1>This flight doesn't exist</h1>
      <p>The page you're looking for has moved or never took off.</p>
      <Link className="btn" to="/">Back to home</Link>
    </section>
  )
}
