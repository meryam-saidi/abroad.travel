// Free consultation form + the agency's contact details.
//
// The site is static (Vercel, no backend yet), so the form doesn't send an email.
// Instead, on submit we build a WhatsApp message from the answers and open WhatsApp
// with it already typed: the visitor just presses send. No server, no spam bots,
// and the agency gets the lead where they already work. Later we can send it to our .NET backend too.

import { cloneElement, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { CONTACT, whatsappLink } from '../data/contact'
import { CATEGORIES } from '../data/services'
import OfficeLinks from './OfficeLinks'

// Their main countries first (Canada, USA, Dubai), then other common ones.
const DESTINATIONS = ['Canada', 'United States', 'UAE (Dubai)', 'United Kingdom', 'Australia', 'Schengen area', 'Other / not sure']

// Indian mobile numbers: 10 digits starting with 6, 7, 8 or 9, with an optional +91 / 91 / 0 before.
// We remove spaces and dashes first, so "+91 98765-43210" passes.
const PHONE_RE = /^(?:\+?91|0)?[6-9]\d{9}$/

const EMPTY = { name: '', phone: '', destination: '', purpose: '', message: '' }

// defaultPurpose: on a service page, the "I need help with" field starts with that service selected.
// title: the section title (each page can phrase it its own way).
export default function Contact({ defaultPurpose = '', title = 'Tell us about your plans' }) {
  const start = { ...EMPTY, purpose: defaultPurpose } // the form's starting values on this page
  const root = useRef(null)
  const [form, setForm] = useState(start)
  const [errors, setErrors] = useState({})
  const [sentLink, setSentLink] = useState(null) // after submit: the WhatsApp link, to show a fallback button

  const { contextSafe } = useGSAP(
    () => {
      gsap.from(root.current.querySelectorAll('.contact-info > *, .form-card'), {
        y: 40, autoAlpha: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: root.current, start: 'top 75%', once: true },
      })
    },
    { scope: root }
  )

  // Listen for the "Enquire" buttons of the Services section (see Services.jsx).
  useEffect(() => {
    const onEnquire = (e) => setForm((f) => ({ ...f, purpose: e.detail.purpose }))
    window.addEventListener('enquire', onEnquire)
    return () => window.removeEventListener('enquire', onEnquire)
  }, [])

  // One handler for every field: `name` on the input tells us which key of `form` to update.
  const update = (e) => {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined })) // clear the error as soon as they fix it
  }

  const validate = () => {
    const er = {}
    if (form.name.trim().length < 2) er.name = 'Please tell us your name.'
    if (!PHONE_RE.test(form.phone.replace(/[\s-]/g, ''))) er.phone = 'Please enter a valid Indian mobile number.'
    if (!form.purpose) er.purpose = 'Please choose what you need.'
    return er
  }

  // A small horizontal shake on the fields with errors. Created on click, so it goes through contextSafe.
  const shake = contextSafe((names) => {
    const els = names.map((n) => root.current.querySelector(`[name="${n}"]`)).filter(Boolean)
    gsap.fromTo(els, { x: 0 }, { keyframes: { x: [-8, 8, -5, 5, 0] }, duration: 0.4, ease: 'none' })
    els[0]?.focus() // put the cursor in the first wrong field
  })

  const submit = (e) => {
    e.preventDefault() // stop the browser from reloading the page (the default for a form)
    const er = validate()
    setErrors(er)
    if (Object.keys(er).length) return shake(Object.keys(er))

    const text = [
      'Hello Abroad Travel, I would like a free consultation.',
      `Name: ${form.name.trim()}`,
      `Phone: ${form.phone.trim()}`,
      `Service: ${form.purpose}`,
      form.destination && `Destination: ${form.destination}`,
      form.message.trim() && `Message: ${form.message.trim()}`,
    ].filter(Boolean).join('\n') // filter(Boolean) drops the empty optional lines

    const link = whatsappLink(text)
    // Opening a new tab can be blocked by some browsers: that's why we also show a button with the link.
    window.open(link, '_blank', 'noopener')
    setSentLink(link)
  }

  return (
    <section className="contact-section band" id="contact" ref={root}>
      <div className="contact-grid">
        <div className="contact-info">
          <p className="kicker">Free consultation</p>
          <h2>{title}</h2>
          <p>Fill in the form and your message opens in WhatsApp, ready to send. We usually reply within working hours.</p>
          <dl>
            {/* tel: and mailto: links open the phone app / the email app when tapped */}
            <div><dt>Call</dt><dd><a href={'tel:+' + CONTACT.whatsappNumber}>{CONTACT.phone}</a></dd></div>
            <div><dt>WhatsApp</dt><dd><a href={whatsappLink()} target="_blank" rel="noreferrer">Chat with an advisor</a></dd></div>
            <div><dt>Email</dt><dd><a href={'mailto:' + CONTACT.email}>{CONTACT.email}</a></dd></div>
            <div><dt>Visit</dt><dd><OfficeLinks /></dd></div>
            <div><dt>Hours</dt><dd>{CONTACT.hours}</dd></div>
          </dl>
        </div>

        <div className="form-card">
          {sentLink ? (
            // Success state: replaces the form once submitted.
            <div className="form-done" role="status">
              <h3>Almost done!</h3>
              <p>WhatsApp should have opened with your message. Just press send.</p>
              <a className="btn" href={sentLink} target="_blank" rel="noreferrer">Open WhatsApp</a>
              <button type="button" className="link-btn" onClick={() => { setSentLink(null); setForm(start) }}>
                Send another request
              </button>
            </div>
          ) : (
            // noValidate: we turn off the browser's own error bubbles and show our own messages instead.
            <form onSubmit={submit} noValidate>
              <Field label="Your name" name="name" error={errors.name}>
                <input name="name" autoComplete="name" value={form.name} onChange={update} />
              </Field>
              <Field label="Mobile number" name="phone" error={errors.phone}>
                {/* type="tel" opens the number keypad on phones */}
                <input name="phone" type="tel" autoComplete="tel" placeholder="+91 98765 43210" value={form.phone} onChange={update} />
              </Field>
              <div className="field-row">
                <Field label="I need help with" name="purpose" error={errors.purpose}>
                  <select name="purpose" value={form.purpose} onChange={update}>
                    <option value="">Choose a service</option>
                    {/* <optgroup> groups the options under a title in the dropdown: one group per category */}
                    {CATEGORIES.map((c) => (
                      <optgroup label={c.title} key={c.id}>
                        {c.items.map((item) => <option key={item.title}>{item.title}</option>)}
                      </optgroup>
                    ))}
                  </select>
                </Field>
                <Field label="Destination (optional)" name="destination">
                  <select name="destination" value={form.destination} onChange={update}>
                    <option value="">Choose a country</option>
                    {DESTINATIONS.map((d) => <option key={d}>{d}</option>)}
                  </select>
                </Field>
              </div>
              <Field label="Message (optional)" name="message">
                <textarea name="message" rows="3" value={form.message} onChange={update} />
              </Field>
              <button className="btn" type="submit">Send on WhatsApp</button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

// A label + field + error message, so we don't repeat the same markup 5 times.
// aria-invalid and aria-describedby let screen readers announce the error with the field.
function Field({ label, name, error, children }) {
  const id = `f-${name}`
  const errId = `${id}-err`
  // cloneElement makes a copy of the field passed as `children` (input, select or textarea)
  // with extra props added, so we don't have to write id / aria on every field by hand.
  const field = cloneElement(children, { id, 'aria-invalid': !!error, 'aria-describedby': error ? errId : undefined })
  return (
    <div className={'field' + (error ? ' has-error' : '')}>
      <label htmlFor={id}>{label}</label>
      {field}
      {error && <p className="field-error" id={errId}>{error}</p>}
    </div>
  )
}
