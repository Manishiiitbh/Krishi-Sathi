import { ArrowRight } from 'lucide-react'
import './market-panel.css'

export const rupees = (value) => '₹' + value.toLocaleString('en-IN', { maximumFractionDigits: 2 })

export function MarketBanner({ image, icon: Icon, label, title, children, action, onAction }) {
  return (
    <section className="market-banner">
      <img src={'/images/' + image + '.jpg'} alt="" />
      <span>
        <Icon size={17} />
        {label}
      </span>
      <h2>{title}</h2>
      <p>{children}</p>
      {action && (
        <button onClick={onAction}>
          {action}
          <ArrowRight size={16} />
        </button>
      )}
    </section>
  )
}

export function MarketTabs({ items, active, onChange, children }) {
  return (
    <div className="market-nav">
      <div className="market-tabs">
        {items.map(([id, Icon, text]) => (
          <button key={id} aria-pressed={id === active} onClick={() => onChange(id)}>
            <Icon size={17} />
            {text}
          </button>
        ))}
      </div>
      {children}
    </div>
  )
}

export function MarketEmpty({ icon: Icon, title, children, action, onAction }) {
  return (
    <div className="market-empty">
      <span>
        <Icon size={29} />
      </span>
      <h3>{title}</h3>
      <p>{children}</p>
      {action && <button onClick={onAction}>{action}</button>}
    </div>
  )
}
