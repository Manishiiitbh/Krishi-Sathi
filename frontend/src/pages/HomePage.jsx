import { Navbar } from '@/components/Navbar'
import { HeroSection, StatsBar } from '@/components/landing/HeroSection'
import { FeaturesSection, AdvantagesSection } from '@/components/landing/FeaturesSection'
import { TestimonialsSection } from '@/components/landing/TestimonialsSection'
import { Footer } from '@/components/Footer'

export default function HomePage() {
  return (
    <main>
      <Navbar />
      <HeroSection />
      <StatsBar />
      <FeaturesSection />
      <AdvantagesSection />
      <TestimonialsSection />
      <Footer />
    </main>
  )
}
