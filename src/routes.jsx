// The list of pages of the site: which address shows which component.
//
// We write the routes as a plain array (not as <Route> tags in JSX) on purpose:
// it's the format vite-react-ssg expects for the pre-rendering step later,
// so the switch will only touch main.jsx.
//
// App is the shared layout (menu, footer...). Its `children` are the pages,
// shown where App puts <Outlet />.
import App from './App'
import Home from './pages/Home'
import CategoryPage from './pages/CategoryPage'
import VisaTypePage from './pages/VisaTypePage'
import LegalPage from './pages/LegalPage'
import NotFound from './pages/NotFound'
import { CATEGORIES } from './data/services'
import { LEGAL_PAGES } from './data/legal'

export const routes = [
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <Home /> }, // index = the address of the parent itself, here "/"

      // One page per category, built from the data: /visas, /immigration, /travel...
      // path.slice(1) removes the leading "/" because child routes are written without it.
      // key={c.id}: React treats each category page as a different component, so moving
      // from /travel to /passport starts fresh instead of reusing the previous page.
      ...CATEGORIES.map((c) => ({ path: c.path.slice(1), element: <CategoryPage id={c.id} key={c.id} /> })),

      { path: 'visas/:slug', element: <VisaTypePage /> }, // :slug = a variable part, e.g. "study-visa"

      // The legal pages, built from data/legal.js the same way: /privacy, /terms, /anti-fraud
      ...Object.entries(LEGAL_PAGES).map(([id, p]) => ({ path: p.path.slice(1), element: <LegalPage id={id} key={id} /> })),
      { path: '*', element: <NotFound /> }, // * = any other address
    ],
  },
]
