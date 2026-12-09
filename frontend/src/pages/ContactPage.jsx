import { request } from '@/lib/api'
import toast from 'react-hot-toast'
import { useState } from 'react'
import { MapPin, Phone, Mail, Clock, Send, ChevronDown, CheckCircle2 } from 'lucide-react'
import '@/components/public-pages.css'
const issueCategories = [
  'General Inquiry',
  'Marketplace Issue',
  'Payment Problem',
  'Equipment Rental',
  'Scheme Application',
  'Account Issue',
  'Technical Bug',
  'Feedback / Suggestion',
]
const faqs = [
  [
    'How do I create a farmer account?',
    'Choose Get started, select Farmer and enter your name, phone number, email and password.',
  ],
  [
    'Where can I check local weather and prices?',
    'On the homepage, enter your town or district under Farm updates. You can also use your current location and choose a mandi from the list.',
  ],
  [
    'How do I sell my produce?',
    'Sign in to Krishi Sathi as a farmer, open Sell crops on your dashboard and choose a merchant offer.',
  ],
  [
    'Where do I apply for a scheme?',
    'Open Schemes and expand Eligibility & details. Follow the official portal link where available, or ask your local agriculture office about the application process.',
  ],
  [
    'How can I rent equipment?',
    'Open Services, choose Equipment rentals and sign in to view available machines and booking slots.',
  ],
  [
    'How do I report an issue with an order?',
    'Choose Marketplace Issue or Payment Problem in the form. Include your order reference and what happened. Leave out passwords and payment details.',
  ],
]
const channels = [
  [
    Phone,
    'Call us',
    <>
      <a href="tel:18001234567">1800-123-4567</a>
      <br />
      <a href="tel:+917061611712">+91 70 6161 1712</a>
    </>,
  ],
  [
    Mail,
    'Email us',
    <>
      <a href="mailto:support@krishisathi.in">support@krishisathi.in</a>
      <br />
      <a href="mailto:partnerships@krishisathi.in">partnerships@krishisathi.in</a>
    </>,
  ],
  [
    Clock,
    'Working hours',
    <>
      Mon–Sat · 9 am to 6 pm
      <br />
      Sunday · 9 am to 3 pm
    </>,
  ],
  [
    MapPin,
    'Visit us',
    <>
      126 Farm Avenue, Apartment 48
      <br />
      Sabour, Bhagalpur, 813210
    </>,
  ],
]
export default function ContactPage() {
  const [status, setStatus] = useState('idle')
  async function send(e) {
    e.preventDefault()
    if (status === 'sending') return
    const data = Object.fromEntries(new FormData(e.currentTarget))
    setStatus('sending')
    const { error } = await request('contact', 'POST', data)
    if (error) {
      setStatus('idle')
      toast.error(error.message)
      return
    }
    setStatus('sent')
  }
  return (
    <main className="farm-page">
      <div className="ks-width pt-10 md:pt-14">
        <div className="page-label">
          <Mail size={18} />
          Contact us
        </div>
        <h1>
          How can we <em>help?</em>
        </h1>
        <div className="mt-9 grid gap-6 lg:grid-cols-[.85fr_1.4fr]">
          <aside className="rounded-[24px] bg-[#103d2c] bg-[url('/field-hills.svg')] bg-size-[100%_96px] bg-bottom bg-no-repeat p-7 pb-28 text-white sm:p-10 sm:pb-32">
            <h2>Get in touch</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
              {channels.map(([Icon, title, text]) => (
                <div key={title} className="flex gap-4">
                  <Icon size={21} className="mt-1 shrink-0 text-[#d9f779]" />
                  <div>
                    <strong>{title}</strong>
                    <p className="mt-1 text-sm leading-6 break-words text-[#dfebe4] [&_a:hover]:underline">
                      {text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </aside>
          <section className="page-panel p-6 sm:p-9">
            {status === 'sent' ? (
              <div
                role="status"
                className="grid h-full place-content-center justify-items-center gap-6 text-center"
              >
                <CheckCircle2 size={44} />
                <h2>Message received</h2>
                <p>Thank you for contacting Krishi Sathi.</p>
                <button className="page-button" onClick={() => setStatus('idle')}>
                  Send another message
                </button>
              </div>
            ) : (
              <>
                <h2>Send a message</h2>
                <form
                  onSubmit={send}
                  className="mt-6 grid gap-5 text-sm font-semibold sm:grid-cols-2 [&_label]:grid [&_label]:gap-2"
                >
                  <label>
                    Full name
                    <input name="name" autoComplete="name" placeholder="Your name" maxLength={200} required />
                  </label>
                  <label>
                    Email address
                    <input
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      maxLength={254}
                      required
                    />
                  </label>
                  <label>
                    Phone (optional)
                    <input
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+91 98765 43210"
                      maxLength={32}
                    />
                  </label>
                  <label>
                    Category
                    <select name="category" required defaultValue="">
                      <option value="">Choose a topic</option>
                      {issueCategories.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </label>
                  <label className="sm:col-span-2">
                    Subject
                    <input
                      name="subject"
                      placeholder="What is your question about?"
                      maxLength={200}
                      required
                    />
                  </label>
                  <label className="sm:col-span-2">
                    Message
                    <textarea
                      name="message"
                      rows={4}
                      placeholder="Tell us how we can help…"
                      maxLength={5000}
                      required
                    />
                  </label>
                  <button
                    className="page-button justify-self-start disabled:opacity-60 sm:col-span-2"
                    disabled={status === 'sending'}
                  >
                    {status === 'sending' ? 'Sending…' : 'Send message'}
                    <Send size={16} />
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
        <section className="mx-auto mt-16 max-w-3xl">
          <h2 className="mb-7 text-center">Frequently asked questions</h2>
          {faqs.map(([q, a]) => (
            <details key={q} className="border-b border-border py-5">
              <summary className="flex items-center justify-between gap-4 font-semibold">
                {q}
                <ChevronDown size={18} className="shrink-0" />
              </summary>
              <p className="mt-3 leading-7 text-[var(--subtle)]">{a}</p>
            </details>
          ))}
        </section>
      </div>
    </main>
  )
}
