// A drop-in replacement for React Router's <Link>: same props, but the page change goes through
// the departures board transition (PageTransition.jsx).
// Files import it under the name Link, so the JSX doesn't change: <Link to="/visas">…</Link>.
import { Link as RouterLink } from 'react-router-dom'
import { useTransitionNavigate } from './PageTransition'

export default function TransitionLink({ to, onClick, ...rest }) {
  const go = useTransitionNavigate()
  const handleClick = (e) => {
    onClick?.(e)
    // Let the browser do its normal thing for ctrl/cmd-click (new tab), middle click, etc.
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    go(to)
  }
  // We still render a real RouterLink: right-click "open in new tab" and Google keep working.
  return <RouterLink to={to} onClick={handleClick} {...rest} />
}
