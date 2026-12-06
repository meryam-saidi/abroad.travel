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
import ServicePage from './pages/ServicePage'
import NotFound from './pages/NotFound'

export const routes = [
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <Home /> }, // index = the address of the parent itself, here "/"
      { path: 'services/:slug', element: <ServicePage /> }, // :slug = a variable part, e.g. "study-visa"
      { path: '*', element: <NotFound /> }, // * = any other address
    ],
  },
]
