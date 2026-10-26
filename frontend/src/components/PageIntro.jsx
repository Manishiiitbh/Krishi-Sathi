import { Wheat } from 'lucide-react'
import './public-pages.css'

export function PageIntro({ label, title, accent, image, children }) {
  return (
    <section className="page-intro">
      <img src={'/images/' + image + '.jpg'} alt="" />
      <div className="ks-width relative">
        <div className="page-label">
          <Wheat size={18} />
          {label}
        </div>
        <h1>
          {title} <em>{accent}</em>
        </h1>
        <p>{children}</p>
      </div>
    </section>
  )
}
