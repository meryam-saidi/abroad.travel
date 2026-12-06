// The home page: the globe story and all the sections, top to bottom.
// (This used to be App.jsx. App is now the shared layout around every page.)
//
// The ORDER matters for ScrollTrigger, not only for the design:
// triggers are measured in the order they're created, and a pinned section
// adds extra scroll space that pushes everything below it further down.
// Since React runs the components' effects from top to bottom, keeping the
// components in page order means every pin is measured before the sections under it.
import GlobeStory from '../components/GlobeStory'
import Services from '../components/Services'
import Destinations from '../components/Destinations'
import Process from '../components/Process'
import About from '../components/About'
import Reviews from '../components/Reviews'
import Faq from '../components/Faq'
import Contact from '../components/Contact'

export default function Home() {
  return (
    <>
      {/* We wrap the story in a div with an id rather than adding one inside GlobeStory,
          so GlobeStory stays untouched. */}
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
    </>
  )
}
