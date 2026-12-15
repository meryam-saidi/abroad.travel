<p align="center">
  <img src="docs/banner.svg" alt="Abroad Travel: visas, tours and tickets, from India to the world" width="100%">
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-18-61dafb?style=flat-square&logo=react&logoColor=white&labelColor=0f1d86">
  <img alt="React Router" src="https://img.shields.io/badge/React_Router-6-f44250?style=flat-square&logo=reactrouter&logoColor=white&labelColor=0f1d86">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-7-646cff?style=flat-square&logo=vite&logoColor=white&labelColor=0f1d86">
  <img alt="GSAP" src="https://img.shields.io/badge/GSAP-ScrollTrigger-88ce02?style=flat-square&logo=greensock&logoColor=white&labelColor=0f1d86">
  <img alt="d3-geo" src="https://img.shields.io/badge/d3--geo-globe-f0b82d?style=flat-square&labelColor=0f1d86">
</p>

<p align="center">
  The website of <b>Abroad Travel</b>, a visa, immigration and travel agency based in India.<br>
  On the home page, a plane takes off from India and each service becomes a stop on the globe.
</p>

---

## ✈️ The scroll story

<p align="center">
  <img src="docs/demo.gif" alt="Scrolling through the globe story: one stop per category" width="720">
</p>

| Stop | Category | Flight |
|:---:|---|---|
| 1 | Visas | India → Canada, USA and Dubai at once |
| 2 | Immigration | India → Canada |
| 3 | Travel | India → Bali, Paris, Singapore and the Maldives |
| 4 | Money exchange | India → London |
| 5 | Passport services | Zoom on India |

Clicking a stop's title jumps to that category in the Services section, which briefly lights up in gold.

## 🗺️ The pages

| Address | Page |
|---|---|
| `/` | Home: globe story, services, destinations, steps, about, reviews, FAQ, contact |
| `/visas` · `/immigration` · `/travel` · `/money-exchange` · `/passport` | One page per category |
| `/visas/study-visa` · `/visas/tourist-visa` · `/visas/work-visa` · `/visas/business-visa` · `/visas/spouse-dependent-visa` | One page per visa type |
| `/privacy` · `/terms` · `/anti-fraud` | Legal pages (drafts) |
| anything else | 404, "This flight doesn't exist" |

The home page keeps the full night universe. The inner pages are calmer: a dark top with a small globe that plays its flights once, then light content made for reading.

## 🧭 How it works

**Home globe story.** The section is **pinned** while we scroll, and **one GSAP timeline** is tied to the scrollbar (`scrub`). GSAP never touches the canvas: it only tweens numbers in a `state` object, and the globe redraws itself from those numbers on every frame.

```mermaid
flowchart LR
    S([Scroll]) --> ST[ScrollTrigger<br/>pin · scrub · snap]
    ST --> TL[GSAP timeline]
    TL --> I[Intro] --> P[5 stops<br/>one per category] --> O[Outro + CTA]
    TL -. tweens .-> STATE[(state<br/>lon · lat · zoom<br/>arcs progress)]
    TK[gsap.ticker<br/>every frame] --> R[render]
    STATE --> R --> C[canvas globe]
```

**Around it:**
- **Loader**: the logo's planet and "ABROAD TRAVEL" flipping into place, only on the first visit of a session.
- **Menu**: a "✈ Menu" pill opens a split-flap **departures board**. The page you're on is "BOARDING".
- **Page transitions**: changing page flips the board to "NOW BOARDING · <page>", then opens onto the new page.
- **Top bar**: open at the top of the page, then a floating capsule once you scroll.
- **Contact form**: no backend. On submit, WhatsApp opens with the message already written.
- **Reduced motion**: if the visitor turned animations off, nothing is pinned and everything is shown at once.

## 🗂️ Project structure

```
src/
├── main.jsx, routes.jsx   # the router and the list of pages
├── App.jsx                # shared layout: menu, page, footer, loader, transitions
├── pages/
│   ├── Home.jsx           # the home page, section by section
│   ├── CategoryPage.jsx   # template for /visas, /travel...
│   ├── VisaTypePage.jsx   # template for /visas/study-visa...
│   ├── LegalPage.jsx      # privacy, terms, anti-fraud
│   └── NotFound.jsx
├── components/
│   ├── GlobeStory.jsx     # the home timeline + ScrollTrigger (start here)
│   ├── Menu.jsx           # top bar + departures board
│   ├── PageTransition.jsx # the board transition (React context)
│   ├── MiniGlobe.jsx      # the small globe of the inner pages
│   └── ...                # one file per section
├── globe/
│   ├── createGlobe.js     # draws the globe, flights and plane on a canvas
│   └── camera.js          # where to aim so every place fits in view
├── data/
│   ├── services.js        # the 5 categories, their services and globe flights
│   ├── pages.js           # content of the inner pages
│   ├── legal.js           # content of the legal pages
│   └── contact.js         # phone, WhatsApp, email, office, social links
└── styles.css
```

Every file is commented, so reading the code top to bottom explains how it works.

## 🚀 Getting started

```bash
npm install
npm run dev
```

Then open the address shown in the terminal (usually `http://localhost:5173`).

```bash
npm run build     # production build in dist/
npm run preview   # serve that build locally
```

## 🛠️ Tweak it

| We want to… | Where |
|---|---|
| change a phone number, the office, a social link | `src/data/contact.js` |
| change a category, a service or a globe flight | `src/data/services.js` (coordinates are `[lon, lat]`) |
| change the texts of an inner page | `src/data/pages.js` |
| make the home story longer or shorter to scroll | `end` in the ScrollTrigger, `GlobeStory.jsx` |
| change the colors | `:root` in `styles.css` (and `.page-light` for the inner pages) |

## 📌 Status

Most texts are **examples** (marked ⚠️ in the code) until the client validates them: reviews, numbers, FAQ answers, countries, legal pages.
Next: pre-rendering for Google, real content from the client.

---

<p align="center"><sub>Map data: <a href="https://www.naturalearthdata.com/">Natural Earth</a> via <a href="https://github.com/topojson/world-atlas">world-atlas</a>.</sub></p>
