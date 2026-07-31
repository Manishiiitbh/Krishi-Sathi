import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'
import Advisory from '../components/Advisory'

export default function AdvisoryPageMain() {
  return (
    <>
      <Navbar />
      <main className="pt-20"><Advisory /></main>
      <Footer />
    </>
  )
}
