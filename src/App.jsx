// The page layout, top to bottom.
// Each section has an id, so the menu links can scroll to it.
import Menu from './components/Menu'
import GlobeStory from './components/GlobeStory'

export default function App() {
  return (
    <>
      <Menu />

      <main id="top">
        {/* We wrap the story in a div with an id rather than adding one inside GlobeStory:
            the menu can target it, and GlobeStory stays untouched. */}
        <div id="services">
          <GlobeStory />
        </div>

        {/* Placeholder sections, to be designed next */}
        <section className="contact" id="about">
          <h2>About us</h2>
          <p>Placeholder: who the agency is, how long it has been working, its licences.</p>
        </section>

        <section className="contact" id="contact">
          <h2>Plan your trip with us</h2>
          <p>Placeholder: contact form, WhatsApp, phone and map come next.</p>
        </section>
      </main>
    </>
  )
}
