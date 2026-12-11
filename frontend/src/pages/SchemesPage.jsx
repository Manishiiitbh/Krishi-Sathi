import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { PageIntro } from '@/components/PageIntro'
import {
  ArrowRight,
  Search,
  ExternalLink,
  Bookmark,
  ChevronDown,
  Landmark,
  Wheat,
  ShieldCheck,
  Droplets,
  Sprout,
  Banknote,
} from 'lucide-react'
const schemes = [
  {
    id: '1',
    name: 'PM-KISAN Samman Nidhi',
    ministry: 'Ministry of Agriculture',
    category: 'Financial Support',
    benefit: '₹6,000/year in 3 installments',
    eligibility: ['All land-holding farmer families', 'Valid Aadhaar card', 'Bank account linked to Aadhaar'],
    description:
      'Under this scheme, income support of ₹6,000 per year is provided to all farmer families across the country in three equal installments of ₹2,000 each.',
    link: 'https://pmkisan.gov.in',
    icon: Banknote,
  },
  {
    id: '2',
    name: 'Pradhan Mantri Fasal Bima Yojana',
    ministry: 'Ministry of Agriculture',
    category: 'Crop Insurance',
    benefit: 'Crop loss compensation up to sum insured',
    eligibility: [
      'All farmers growing notified crops',
      'Loanee and non-loanee farmers',
      'Share croppers and tenant farmers',
    ],
    description:
      'A comprehensive crop insurance scheme that provides financial support to farmers suffering crop loss due to natural calamities, pests, and diseases.',
    link: 'https://pmfby.gov.in',
    icon: ShieldCheck,
  },
  {
    id: '3',
    name: 'Soil Health Card Scheme',
    ministry: 'Ministry of Agriculture',
    category: 'Advisory',
    benefit: 'Free soil testing and nutrient recommendations',
    eligibility: ['All farmers', 'No minimum land requirement', 'Apply at nearest agriculture office'],
    description:
      'Provides soil health cards to all farmers in the country carrying information on nutrient status of soil with advisory on recommended dosage of nutrients.',
    icon: Sprout,
  },
  {
    id: '4',
    name: 'Kisan Credit Card (KCC)',
    ministry: 'Ministry of Finance',
    category: 'Financial Support',
    benefit: 'Credit for farm expenses',
    eligibility: [
      'All farmers, sharecroppers, tenant farmers',
      'Self-help groups of farmers',
      'Valid ID proof and land records',
    ],
    description:
      'Provides affordable institutional credit for cultivation, post-harvest expenses, produce marketing, and maintenance of farm assets.',
    icon: Banknote,
  },
  {
    id: '5',
    name: 'eNAM - National Agriculture Market',
    ministry: 'Ministry of Agriculture',
    category: 'Market Access',
    benefit: 'Access to online mandi trading',
    eligibility: ['All registered farmers', 'Aadhaar-linked bank account', 'Mobile number'],
    description:
      'A pan-India electronic trading portal networking the existing APMC mandis to create a unified national market for agricultural commodities.',
    link: 'https://enam.gov.in',
    icon: Landmark,
  },
  {
    id: '6',
    name: 'Pradhan Mantri Krishi Sinchai Yojana',
    ministry: 'Ministry of Agriculture',
    category: 'Irrigation',
    benefit: 'Support for efficient irrigation',
    eligibility: [
      'All farmers with cultivable land',
      'Priority for small and marginal farmers',
      'Land ownership documents required',
    ],
    description:
      'Aims to expand cultivable area under assured irrigation, improve on-farm water use efficiency, and introduce sustainable water conservation practices.',
    icon: Droplets,
  },
  {
    id: '7',
    name: 'PM Kisan Maandhan Yojana',
    ministry: 'Ministry of Agriculture',
    category: 'Pension',
    benefit: '₹3,000/month pension after age 60',
    eligibility: ['Small and marginal farmers', 'Age between 18-40 years', 'Not covered under NPS/ESIC/EPFO'],
    description:
      'A voluntary pension scheme for small and marginal farmers aged 18-40 years. On attaining the age of 60, they receive a monthly pension of ₹3,000.',
    icon: Wheat,
  },
  {
    id: '8',
    name: 'Agriculture Infrastructure Fund',
    ministry: 'Ministry of Agriculture',
    category: 'Infrastructure',
    benefit: 'Financing for agricultural infrastructure',
    eligibility: [
      'Farmers, FPOs, PACS, startups',
      'Agri-entrepreneurs and APMCs',
      'Valid project proposal required',
    ],
    description:
      'Medium to long-term financing facility for investment in viable projects relating to post-harvest management and community farming assets.',
    icon: Landmark,
  },
]
const categories = ['All', ...new Set(schemes.map((s) => s.category))]
const storageKey = 'ks.savedSchemes'
function readSaved() {
  try {
    const ids = JSON.parse(localStorage.getItem(storageKey))
    return Array.isArray(ids) ? ids : []
  } catch {
    return []
  }
}

export function SchemePreview() {
  const [saved] = useState(readSaved)
  const featured = [...schemes].sort((a, b) => Number(saved.includes(b.id)) - Number(saved.includes(a.id)))
  const path = '/store-dashboard/schemes'
  return (
    <section className="dash-actions dash-schemes">
      <div className="flex items-center justify-between gap-3">
        <h2>Government schemes</h2>
        <Link to={path} className="flex shrink-0 items-center gap-2 text-sm font-bold">
          View all <ArrowRight size={16} />
        </Link>
      </div>
      <div className="dash-scheme-links">
        {featured.slice(0, 3).map(({ id, name, category, icon: Icon }) => (
          <Link key={id} to={path + '#scheme-' + id}>
            <Icon size={22} />
            <span>
              <small>{category}</small>
              <strong>{name}</strong>
            </span>
            {saved.includes(id) && <Bookmark aria-label="Saved" size={16} fill="currentColor" />}
          </Link>
        ))}
      </div>
    </section>
  )
}

export default function SchemesPage({ dashboard = false }) {
  const { hash } = useLocation()
  const Wrapper = dashboard ? 'section' : 'main'
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [saved, setSaved] = useState(readSaved)
  const [onlySaved, setOnlySaved] = useState(false)
  function toggle(id) {
    const next = saved.includes(id) ? saved.filter((i) => i !== id) : [...saved, id]
    setSaved(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      toast.error('Saved changes will last only while this page is open.')
    }
  }
  const results = schemes.filter(
    (s) =>
      (!onlySaved || saved.includes(s.id)) &&
      (category === 'All' || s.category === category) &&
      [s.name, s.category, s.benefit, s.description]
        .join(' ')
        .toLowerCase()
        .replaceAll('-', ' ')
        .includes(query.trim().toLowerCase().replaceAll('-', ' ')),
  )
  return (
    <Wrapper className="farm-page">
      {dashboard ? (
        <p className="mb-5">Explore government programmes and save schemes on this device for later.</p>
      ) : (
        <PageIntro label="Government schemes" title="Find support for" accent="your farm." image="farmer-3">
          Explore financial support, insurance and irrigation programmes. Save schemes on this device to
          review later.
        </PageIntro>
      )}
      <div className={dashboard ? undefined : 'ks-width'}>
        <div
          className={`page-panel relative ${dashboard ? '' : '-mt-5'} grid gap-3 p-4 sm:grid-cols-[1fr_auto_auto]`}
        >
          <div className="relative">
            <Search className="absolute top-4 left-4 text-primary" size={19} />
            <input
              aria-label="Search schemes"
              style={{ paddingLeft: 46 }}
              type="search"
              placeholder="Search by scheme or benefit"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All categories' : c}
              </option>
            ))}
          </select>
          <button
            aria-pressed={onlySaved}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#eaf3e6] px-5 py-3 text-sm font-bold aria-pressed:bg-[#13683e] aria-pressed:text-white"
            onClick={() => setOnlySaved(!onlySaved)}
          >
            <Bookmark size={17} />
            Saved ({saved.length})
          </button>
        </div>
        <div className="my-7 flex flex-wrap items-center justify-between gap-3">
          <strong aria-live="polite">
            {results.length} {results.length === 1 ? 'scheme' : 'schemes'} {onlySaved ? 'saved' : 'found'}
          </strong>
          <p className="text-sm text-[var(--subtle)]">
            Confirm current benefits, dates and eligibility with the issuing department.
          </p>
        </div>
        <div className="grid items-start gap-5 md:grid-cols-2">
          {results.map(
            ({ id, icon: Icon, name, category, benefit, description, eligibility, link, ministry }) => {
              const marked = saved.includes(id)
              return (
                <article id={`scheme-${id}`} className="page-panel p-5 sm:p-7" key={id}>
                  <div className="mb-5 flex items-center gap-3 text-sm font-semibold text-primary">
                    <span className="page-icon">
                      <Icon />
                    </span>
                    {category}
                    <button
                      className="ml-auto rounded-full p-2 hover:bg-secondary"
                      aria-label={'Save ' + name}
                      aria-pressed={marked}
                      onClick={() => toggle(id)}
                    >
                      <Bookmark size={21} fill={marked ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <h3>{name}</h3>
                  <p className="mt-2 text-[15px] text-[var(--subtle)]">{benefit}</p>
                  <details
                    open={dashboard && hash === `#scheme-${id}`}
                    className="mt-5 border-t border-border pt-4"
                  >
                    <summary className="flex items-center justify-between text-sm font-bold text-primary">
                      Eligibility & details
                      <ChevronDown size={18} />
                    </summary>
                    <div className="mt-4 space-y-4 text-sm leading-6 text-[var(--subtle)]">
                      <p>{description}</p>
                      <ul className="list-disc pl-5">
                        {eligibility.map((e) => (
                          <li key={e}>{e}</li>
                        ))}
                      </ul>
                      <p>{ministry}</p>
                      {link && (
                        <a href={link} target="_blank" rel="noreferrer" className="page-button">
                          Official portal <ExternalLink size={16} />
                        </a>
                      )}
                    </div>
                  </details>
                </article>
              )
            },
          )}
        </div>
        {!results.length && (
          <div className="page-panel p-10 text-center">
            <h3>{onlySaved && !saved.length ? 'No saved schemes yet' : 'No matching schemes'}</h3>
            <p className="my-4">
              {onlySaved && !saved.length
                ? 'Use the bookmark on a scheme to save it here.'
                : 'Try a different search or category.'}
            </p>
            <button
              className="page-button"
              onClick={() => {
                setCategory('All')
                setQuery('')
                setOnlySaved(false)
              }}
            >
              Show all schemes
            </button>
          </div>
        )}
      </div>
    </Wrapper>
  )
}
