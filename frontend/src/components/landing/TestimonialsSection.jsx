import { Quote } from 'lucide-react'

const testimonials = [
  {
    name: 'Rajesh Patel',
    role: 'Wheat Farmer, Gujarat',
    avatar: '/images/farmer-1.jpg',
    text: 'Krishi Sathi transformed my farming operations. I now get real-time MSP comparisons and sell directly to buyers. My income increased by 40% in just 6 months.',
  },
  {
    name: 'Priya Devi',
    role: 'Rice Farmer, Bihar',
    avatar: '/images/farmer-2.jpg',
    text: 'The equipment rental feature saved me lakhs. I can now book a harvester within minutes instead of waiting weeks. The weather advisory has been incredibly accurate.',
  },
]

export function TestimonialsSection() {
  return (
    <section className="ks-stories" aria-labelledby="stories-heading">
      <div className="ks-width">
        <h2 id="stories-heading">Farmer stories</h2>
        <div className="ks-quotes">
          {testimonials.map((t) => (
            <figure key={t.name}>
              <Quote aria-hidden="true" />
              <blockquote>{t.text}</blockquote>
              <figcaption>
                <img src={t.avatar} alt="" loading="lazy" width="48" height="48" />
                <div>
                  <strong>{t.name}</strong>
                  <p>{t.role}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
