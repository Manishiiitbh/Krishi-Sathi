import { useEffect, useRef, useState } from 'react'
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  CloudSun,
  Droplets,
  Languages,
  LoaderCircle,
  MapPin,
  Mic,
  Pencil,
  Plus,
  RotateCcw,
  Sprout,
  Square,
  Volume2,
  Wheat,
  Wind,
  X,
} from 'lucide-react'
import { API_BASE_URL } from '@/config/api'
import { LocationPicker, locationLabel, useSiteLocation } from './SiteLocation'
import './advisory.css'

const trimDetails = (values) =>
  Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()]))
const blank = { city: '', crop: '', stage: '' }
const details = [
  ['city', 'Town or village', MapPin, 'e.g. Nashik'],
  ['crop', 'Crop', Wheat, 'e.g. Wheat'],
  ['stage', 'Growth stage', Sprout, 'e.g. Flowering'],
]
const starters = [
  [Droplets, 'How can I tell if my crop needs water today?'],
  [Sprout, 'What should I plant next season?'],
  [CloudSun, 'How will the weather affect my fieldwork?'],
]

function FieldPanel({ field, draft, setDraft, onChange, weather, attempted, busy }) {
  function save(event) {
    event.preventDefault()
    onChange(trimDetails(draft))
    setDraft(null)
  }
  return (
    <aside className="ag-side">
      <section className="ag-panel">
        <div className="ag-bar">
          <h2>My field</h2>
          <button className="ag-link" disabled={busy} onClick={() => setDraft(draft ? null : field)}>
            {draft ? (
              <>
                <X /> Cancel
              </>
            ) : (
              <>
                <Pencil /> Edit
              </>
            )}
          </button>
        </div>
        <form onSubmit={save}>
          {details.map(([key, label, Icon, placeholder]) => (
            <div className="ag-detail" key={key}>
              <Icon />
              <label>
                <span>{label}</span>
                {draft ? (
                  <input
                    value={draft[key]}
                    maxLength={100}
                    placeholder={placeholder}
                    onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
                  />
                ) : (
                  <strong>{field[key] || '—'}</strong>
                )}
              </label>
            </div>
          ))}
          {draft && (
            <button className="ag-save" disabled={busy}>
              <Check /> Save details
            </button>
          )}
        </form>
        {!draft && <p>Details you share in this chat appear here. You can correct them anytime.</p>}
      </section>
      <section className="ag-weather ag-panel">
        <h2>
          <CloudSun /> Local weather
        </h2>
        {weather ? (
          <>
            <p>
              {weather.city}
              {weather.country && ', ' + weather.country}
            </p>
            <div className="ag-temperature">
              {weather.temp}°C <span>{weather.condition}</span>
            </div>
            <div className="ag-metrics">
              <Droplets /> {weather.humidity}% <Wind /> {weather.wind} km/h
            </div>
            <small>
              OpenWeather ·{' '}
              {new Date(weather.observedAt).toLocaleString('en-IN', {
                day: 'numeric',
                month: 'short',
                hour: 'numeric',
                minute: '2-digit',
              })}
            </small>
          </>
        ) : (
          <p>
            {!field.city
              ? 'Share your nearest town to include local conditions in your answer.'
              : attempted
                ? 'Weather unavailable. Check the town name or try a nearby city.'
                : 'I’ll check conditions with your next question.'}
          </p>
        )}
      </section>
    </aside>
  )
}

export default function Advisory({ dashboard = false }) {
  const { place, locating, unavailable } = useSiteLocation()
  const [farm, setFarm] = useState(null)
  const [editingLocation, setEditingLocation] = useState(false)
  const [details, setDetails] = useState(blank)
  const location = farm ?? place
  const field = { ...details, city: location?.city ?? '' }
  const locationName = location?.city ? locationLabel(location) : ''
  const coordinates =
    Number.isFinite(location?.lat) && Number.isFinite(location?.lon)
      ? { lat: location.lat, lon: location.lon }
      : undefined

  function setField(next) {
    setDetails(next)
    if (next.city !== field.city) setFarm({ city: next.city })
  }
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [language, setLanguage] = useState('Auto')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [listening, setListening] = useState(false)
  const [reading, setReading] = useState(null)
  const [voiceError, setVoiceError] = useState('')
  const [draft, setDraft] = useState(null)
  const pending = useRef(null)
  const microphone = useRef(null)
  const audio = useRef(null)
  const log = useRef(null)
  const editor = useRef(null)
  const latest = messages.at(-1)
  const observation = messages.findLast((m) => m.role === 'assistant')
  const sameTown =
    observation?.context.city === field.city && observation?.locationKey === JSON.stringify(location)
  const [localWeather, setLocalWeather] = useState(null)
  useEffect(() => {
    if (!Number.isFinite(location?.lat) || !Number.isFinite(location?.lon)) return
    const controller = new AbortController()
    const query = new URLSearchParams({ lat: location.lat, lon: location.lon })
    fetch(API_BASE_URL + '/api/v1/home/weather?' + query, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((weather) => {
        if (!controller.signal.aborted) setLocalWeather({ location, weather })
      })
      .catch(() => {
        if (!controller.signal.aborted) setLocalWeather({ location, weather: null })
      })
    return () => controller.abort()
  }, [location])
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition

  useEffect(() => {
    const pane = log.current
    const reply = pane.querySelector('article:last-of-type')
    if (!latest) {
      pane.scrollTop = 0
      return
    }
    if (latest?.role === 'assistant' && reply) {
      const start = reply.getBoundingClientRect().top - pane.getBoundingClientRect().top
      pane.scrollTop += start - 16
    } else {
      pane.scrollTop = pane.scrollHeight
    }
  }, [messages, busy, error])

  useEffect(
    () => () => {
      pending.current?.abort()
      pending.current = null
      microphone.current?.abort()
      microphone.current = null
      if (audio.current) window.speechSynthesis?.cancel()
    },
    [],
  )

  function stopAudio() {
    if (audio.current) window.speechSynthesis.cancel()
    audio.current = null
    setReading(null)
  }

  function speak(text, index) {
    stopAudio()
    if (reading === index) return
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = /[\u0900-\u097f]/.test(text) ? 'hi-IN' : 'en-IN'
    utterance.rate = 0.95
    utterance.onend = utterance.onerror = () => {
      if (audio.current === utterance) {
        audio.current = null
        setReading(null)
      }
    }
    audio.current = utterance
    setReading(index)
    window.speechSynthesis.speak(utterance)
  }

  function dictate() {
    if (microphone.current) return microphone.current.stop()
    stopAudio()
    setVoiceError('')
    const mic = new Recognition()
    microphone.current = mic
    mic.lang = language === 'Hindi' || language === 'Hinglish' ? 'hi-IN' : 'en-IN'
    mic.onresult = (event) => {
      if (mic === microphone.current)
        setInput((prev) => (prev + ' ' + event.results[0][0].transcript).trim().slice(0, 1200))
    }
    mic.onerror = () => {
      if (mic === microphone.current)
        setVoiceError('Couldn’t hear you. Check microphone access or type your question.')
    }
    mic.onend = () => {
      if (mic === microphone.current) {
        microphone.current = null
        setListening(false)
      }
    }
    try {
      mic.start()
      setListening(true)
    } catch {
      mic.onerror()
      mic.onend()
    }
  }

  function reset() {
    pending.current?.abort()
    pending.current = null
    microphone.current?.abort()
    microphone.current = null
    stopAudio()
    setListening(false)
    setBusy(false)
    setDetails(blank)
    setFarm(null)
    setEditingLocation(false)
    setMessages([])
    setInput('')
    setError('')
    setVoiceError('')
    setDraft(null)
    editor.current?.focus()
  }

  async function ask(text, retry = false) {
    const message = text.trim()
    if (!message || pending.current || listening) return
    setEditingLocation(false)
    const activeField = draft ? trimDetails(draft) : field
    if (draft) {
      setField(activeField)
      setDraft(null)
    }
    const previous = latest?.role === 'user' ? messages.slice(0, -1) : messages
    const request = new AbortController()
    pending.current = request
    const timeout = setTimeout(() => request.abort(), 50000)
    stopAudio()
    setVoiceError('')
    setError('')
    setBusy(true)
    if (!retry && text === input) setInput('')
    const next = [...previous, { role: 'user', content: message }]
    setMessages(next)
    try {
      const response = await fetch(API_BASE_URL + '/api/v1/advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: request.signal,
        body: JSON.stringify({
          ...activeField,
          coordinates: activeField.city === field.city ? coordinates : undefined,
          message,
          language,
          history: previous.slice(-10).map(({ role, content }) => ({ role, content })),
        }),
      })
      const payload = await response.json()
      if (pending.current !== request) return
      if (!response.ok || !payload.data?.reply) {
        setError(
          response.status === 429
            ? 'The advisor is busy. Try again in a minute.'
            : 'I couldn’t get an answer. Your question is still here.',
        )
        return
      }
      const { reply, context, weather, suggestions } = payload.data
      // A late GPS fix must not displace a town explicitly supplied in chat.
      const changed = context.city !== activeField.city
      const responseLocation = changed || activeField.city !== field.city ? { city: context.city } : location
      if (changed) setFarm(responseLocation)
      setDetails(context)
      setMessages([
        ...next,
        {
          role: 'assistant',
          content: reply,
          context,
          weather,
          suggestions,
          locationKey: JSON.stringify(responseLocation),
        },
      ])
    } catch {
      if (pending.current === request)
        setError('The connection timed out or was interrupted. Please try again.')
    } finally {
      clearTimeout(timeout)
      if (pending.current === request) {
        pending.current = null
        setBusy(false)
      }
    }
  }

  const hindi = language === 'Hindi'
  const confirmLocation = locationName && !farm && !messages.length
  return (
    <div className="ag-advisor">
      <header className="ag-title">
        {dashboard ? <p>Ask about your crops, soil and local weather.</p> : <h1>AI Advisory</h1>}
        <div className="ag-controls">
          <label>
            <Languages />
            <select
              aria-label="Answer language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              disabled={busy || listening}
            >
              <option value="Auto">Auto language</option>
              <option>English</option>
              <option value="Hindi">हिन्दी</option>
              <option>Hinglish</option>
            </select>
          </label>
          <button onClick={reset}>
            <Plus /> New chat
          </button>
        </div>
      </header>

      <div className="ag-layout">
        <section className="ag-chat ag-panel" aria-label="Farm advisory chat">
          <div className="ag-location">
            {editingLocation ? (
              <LocationPicker
                locating={locating}
                unavailable={unavailable && !locationName}
                onCancel={() => setEditingLocation(false)}
                onChange={(next) => {
                  setFarm(next)
                  setEditingLocation(false)
                  editor.current?.focus()
                }}
              />
            ) : (
              <>
                <span aria-live="polite">
                  <MapPin />
                  {confirmLocation ? (
                    <>
                      {hindi ? 'क्या आपका खेत ' : 'Is your farm near '}
                      <strong>
                        {locationName}
                        {hindi ? ' के पास है?' : '?'}
                      </strong>
                    </>
                  ) : locationName ? (
                    <strong>{locationName}</strong>
                  ) : locating && !farm ? (
                    hindi ? (
                      'स्थान खोज रहे हैं…'
                    ) : (
                      'Finding your location…'
                    )
                  ) : hindi ? (
                    'आपका खेत किस शहर के पास है?'
                  ) : (
                    'Which town is your farm near?'
                  )}
                </span>
                {confirmLocation && (
                  <button className="ag-link" disabled={busy || !!draft} onClick={() => setFarm(place)}>
                    <Check />
                    {hindi ? 'हाँ' : 'Yes'}
                  </button>
                )}
                <button
                  className="ag-link"
                  disabled={busy || !!draft}
                  onClick={() => setEditingLocation(true)}
                >
                  {locationName
                    ? hindi
                      ? 'जगह बदलें'
                      : 'Change location'
                    : hindi
                      ? 'जगह चुनें'
                      : 'Set location'}
                </button>
              </>
            )}
          </div>
          <div ref={log} className="ag-log" role="log" aria-label="Conversation" aria-live="polite">
            {!messages.length && (
              <div className="ag-welcome">
                <div className="ag-mark">
                  <Sprout />
                </div>
                <h2>{hindi ? 'नमस्ते! आज खेत में क्या चल रहा है?' : 'Namaste! How’s your field today?'}</h2>
                <p>
                  {locationName && !confirmLocation
                    ? hindi
                      ? 'अपनी फसल के बारे में बताएं या कोई सवाल पूछें।'
                      : 'Tell me what you’re growing or ask a question about your field.'
                    : locationName
                      ? hindi
                        ? 'अगर खेत कहीं और है, तो उस जगह का नाम बताएं। आप क्या उगा रहे हैं?'
                        : 'If your farm is somewhere else, tell me the nearest town here. What are you growing?'
                      : hindi
                        ? 'अपनी फसल और नज़दीकी शहर का नाम बताएं या सीधे सवाल पूछें।'
                        : 'Tell me what you’re growing and where, or just ask a question.'}
                </p>
                <div className="ag-starters">
                  {starters.map(([Icon, question], index) => {
                    const prompt = hindi
                      ? [
                          'आज फसल को पानी देना चाहिए या नहीं, कैसे जानूँ?',
                          'अगले मौसम में क्या बोऊँ?',
                          'मौसम का खेत के काम पर क्या असर होगा?',
                        ][index]
                      : question
                    return (
                      <button key={question} disabled={listening} onClick={() => ask(prompt)}>
                        <Icon />
                        {prompt}
                        <ArrowUpRight />
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
            {messages.map((m, index) =>
              m.role === 'user' ? (
                <p className="ag-question" key={index}>
                  {m.content}
                </p>
              ) : (
                <article key={index} className="ag-reply">
                  <div className="ag-byline">
                    <Sprout /> Krishi Sathi
                    {window.speechSynthesis && (
                      <button className="ag-link" onClick={() => speak(m.content, index)}>
                        {reading === index ? (
                          <>
                            <Square /> Stop
                          </>
                        ) : (
                          <>
                            <Volume2 /> Listen
                          </>
                        )}
                      </button>
                    )}
                  </div>
                  <p>{m.content}</p>
                  {m.weather && (
                    <small>
                      <CloudSun /> {m.weather.city} · {m.weather.temp}°C · {m.weather.condition}
                    </small>
                  )}
                </article>
              ),
            )}
            {busy && (
              <div className="ag-byline" role="status">
                <LoaderCircle className="animate-spin" /> Thinking through your question…
              </div>
            )}
            {error && (
              <div className="ag-error" role="alert">
                {error}
                <button className="ag-link" onClick={() => ask(latest.content, true)}>
                  <RotateCcw /> Retry
                </button>
              </div>
            )}
            {latest?.suggestions?.length > 0 && (
              <div className="ag-chips">
                {latest.suggestions.map((q, i) => (
                  <button key={i} disabled={listening} onClick={() => ask(q)}>
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="ag-compose">
            {voiceError && <p role="alert">{voiceError}</p>}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                ask(input)
              }}
            >
              <textarea
                ref={editor}
                aria-label="Ask Krishi Sathi"
                rows={2}
                value={input}
                maxLength={1200}
                placeholder={
                  listening
                    ? 'Listening…'
                    : hindi
                      ? 'अपना सवाल लिखें…'
                      : messages.length
                        ? 'Ask a follow-up…'
                        : 'Ask about your farm…'
                }
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault()
                    ask(input)
                  }
                }}
              />
              {Recognition && (
                <button
                  type="button"
                  aria-label={listening ? 'Stop listening' : 'Use microphone'}
                  aria-pressed={listening}
                  disabled={busy}
                  onClick={dictate}
                >
                  <Mic />
                </button>
              )}
              <button
                className="ag-send"
                aria-label="Send question"
                disabled={busy || listening || !input.trim()}
              >
                <ArrowUp />
              </button>
            </form>
            <small>AI guidance can be wrong. Confirm important decisions with a local expert.</small>
          </div>
        </section>
        <FieldPanel
          draft={draft}
          setDraft={(value) => {
            setEditingLocation(false)
            setDraft(value)
          }}
          field={field}
          onChange={setField}
          busy={busy}
          weather={
            sameTown ? observation.weather : localWeather?.location === location ? localWeather.weather : null
          }
          attempted={sameTown || localWeather?.location === location}
        />
      </div>
    </div>
  )
}
