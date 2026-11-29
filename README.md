<p align="center">
  <img src="docs/banner.svg" alt="Abroad Travel: visas, tours and tickets, from Haryana to the world" width="100%">
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-18-61dafb?style=flat-square&logo=react&logoColor=white&labelColor=0f1d86">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-5-646cff?style=flat-square&logo=vite&logoColor=white&labelColor=0f1d86">
  <img alt="GSAP" src="https://img.shields.io/badge/GSAP-ScrollTrigger-88ce02?style=flat-square&logo=greensock&logoColor=white&labelColor=0f1d86">
  <img alt="d3-geo" src="https://img.shields.io/badge/d3--geo-globe-f0b82d?style=flat-square&labelColor=0f1d86">
</p>

<p align="center">
  The home page of <b>Abroad Travel</b>, a visa and travel agency based in Haryana, India.<br>
  As we scroll, a plane takes off from Haryana and each service becomes a stop on the globe.
</p>

---

## ✈️ The scroll story

<p align="center">
  <img src="docs/demo.gif" alt="Scrolling through the globe story: flights to Bali, Toronto, Paris, Sydney, Dubai" width="720">
</p>

| Stop | Service | Flight |
|:---:|---|---|
| 1 | Tour packages | Haryana → Bali |
| 2 | Study visa | Haryana → Toronto |
| 3 | Tourist visa | Haryana → Paris |
| 4 | Immigration help | Haryana → Sydney |
| 5 | Air tickets | Haryana → 5 cities at once |
| 6 | Money exchange | Haryana → Dubai |
| 7 | Passport services | Zoom on Haryana |

## 🧭 How it works

The section is **pinned** while we scroll, and **one GSAP timeline** is tied to the scrollbar (`scrub`).
GSAP never touches the canvas: it only tweens numbers in a `state` object, and the globe redraws itself from those numbers on every frame.

```mermaid
flowchart LR
    S([Scroll]) --> ST[ScrollTrigger<br/>pin · scrub · snap]
    ST --> TL[GSAP timeline]
    TL --> I[Intro] --> P[7 stops<br/>one per service] --> O[Outro + CTA]
    TL -. tweens .-> STATE[(state<br/>lon · lat · zoom<br/>arcs progress)]
    TK[gsap.ticker<br/>every frame] --> R[render]
    STATE --> R --> C[canvas globe]
```

- **Snap**: when we stop scrolling, the page glides to the nearest point where a card is fully readable.
- **Mobile**: the globe sits on top and the cards below, with fewer land dots to keep it smooth.
- **Reduced motion**: if the visitor turned animations off in their system settings, nothing is pinned and every card is shown at once.

## 🗂️ Project structure

```
src/
├── components/
│   └── GlobeStory.jsx   # the timeline + ScrollTrigger (start here)
├── globe/
│   └── createGlobe.js   # draws the globe, flights and plane on a canvas
├── data/
│   └── services.js      # texts, destinations, starting point
├── App.jsx              # page layout: nav, story, contact
└── styles.css           # colors from the logo, layouts, mobile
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
| change a text or a destination | `src/data/services.js` |
| move the starting point | `ORIGIN` in `src/data/services.js` (coordinates are `[lon, lat]`) |
| make the story longer or shorter to scroll | `end` in the ScrollTrigger, `GlobeStory.jsx` |
| change where the scroll stops | the `s0…s6` labels and `snap`, `GlobeStory.jsx` |
| change the colors | `COLORS` in `createGlobe.js` and `:root` in `styles.css` |

## 📌 Status

Prototype of the home page animation. Next: services section, testimonials, contact form and WhatsApp button.
Texts and destinations are placeholders until the client validates them.

---

<p align="center"><sub>Map data: <a href="https://www.naturalearthdata.com/">Natural Earth</a> via <a href="https://github.com/topojson/world-atlas">world-atlas</a>.</sub></p>
