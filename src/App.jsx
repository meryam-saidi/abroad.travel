// The page layout, top to bottom.
// Each section has an id, so the menu and footer links can scroll to it.
//
// The ORDER matters for ScrollTrigger, not only for the design:
// triggers are measured in the order they're created, and a pinned section
// adds extra scroll space that pushes everything below it further down.
// Since React runs the components' effects from top to bottom, keeping the
// components in page order means every pin is measured before the sections under it.
import Menu from './components/Menu'
import GlobeStory from './components/GlobeStory'
import Services from './components/Services'
import Destinations from './components/Destinations'
import Process from './components/Process'
import About from './components/About'
import Reviews from './components/Reviews'
import Faq from './components/Faq'
import Contact from './components/Contact'
import Footer from './components/Footer'
import WhatsAppFloat from './components/WhatsAppFloat'

export default function App() {
  return (
    <>
      <Menu />

      <main id="top">
        {/* We wrap the story in a div with an id rather than adding one inside GlobeStory,
            so GlobeStory stays untouched. The floating WhatsApp button also uses it
            to know when the story is over. */}
        <div id="journey">
          <GlobeStory />
        </div>

        <Services />
        <Destinations />
        <Process />
        <About />
        <Reviews />
        <Faq />
        <Contact />
      </main>

      <Footer />
      <WhatsAppFloat />
    </>
  )
}
