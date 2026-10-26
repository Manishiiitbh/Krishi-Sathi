import { HeroSection } from '@/components/landing/HeroSection'
import HomeUpdates from '@/components/landing/HomeUpdates'
import { FeaturesSection } from '@/components/landing/FeaturesSection'
import { TestimonialsSection } from '@/components/landing/TestimonialsSection'

export default function HomePage() {
  return (
    <main className="ks-home">
      <HeroSection />
      <HomeUpdates />
      <FeaturesSection />
      <TestimonialsSection />
    </main>
  )
}
