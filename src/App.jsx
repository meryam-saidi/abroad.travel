import GlobeStory from './components/GlobeStory'

export default function App() {
  return (
    <>
      <header className="nav">
        <a className="brand" href="#top">
          <img src="./logo.png" alt="" width="40" height="40" />
          <span>Abroad <em>Travel</em></span>
        </a>
        <a className="btn btn-sm" href="#contact">Contact us</a>
      </header>

      <main id="top">
        <GlobeStory />

        <section className="contact" id="contact">
          <h2>Plan your trip with us</h2>
          <p>Prototype: the rest of the page (services, testimonials, contact form, WhatsApp) comes next.</p>
        </section>
      </main>
    </>
  )
}
