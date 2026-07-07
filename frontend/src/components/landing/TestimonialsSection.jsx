import { Star } from 'lucide-react'

const testimonials = [
  { name: 'Rajesh Patel', role: 'Wheat Farmer, Gujarat', avatar: '/images/farmer-1.jpg', rating: 5, text: 'Krishi Sathi transformed my farming operations. I now get real-time MSP comparisons and sell directly to buyers. My income increased by 40% in just 6 months.' },
  { name: 'Priya Devi', role: 'Rice Farmer, Bihar', avatar: '/images/farmer-2.jpg', rating: 5, text: 'The equipment rental feature saved me lakhs. I can now book a harvester within minutes instead of waiting weeks. The weather advisory has been incredibly accurate.' },
  { name: 'Arjun Singh', role: 'Cotton Farmer, Maharashtra', avatar: '/images/farmer-3.jpg', rating: 5, text: 'The AI advisory helped me detect a pest infestation early and saved my entire cotton crop. This platform is a game-changer for modern farming in India.' },
]

export function TestimonialsSection() {
  return (
    <section className="bg-card py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-16 text-center">
          <h2 className="text-balance text-4xl font-extrabold tracking-tight text-foreground md:text-5xl">{'Showcasing Remarkable Success'}<br />{'Stories by Our Farmers'}</h2>
          <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-muted-foreground">We started with a revolutionary mindset and set ourselves the challenge of transforming Indian agriculture.</p>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <div key={t.name} className="group relative rounded-3xl border border-border bg-background p-8 transition-all duration-300 hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5">
              <div className="mb-5 flex items-center gap-4">
                <div className="relative h-14 w-14 overflow-hidden rounded-2xl"><img src={t.avatar} alt={t.name} className="h-full w-full object-cover" /></div>
                <div><p className="font-bold text-foreground">{t.name}</p><p className="text-sm text-muted-foreground">{t.role}</p></div>
              </div>
              <div className="mb-4 flex gap-0.5">{[...Array(t.rating)].map((_, i) => (<Star key={i} className="h-4 w-4 fill-lime text-lime" />))}</div>
              <p className="text-sm leading-relaxed text-muted-foreground">&ldquo;{t.text}&rdquo;</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
