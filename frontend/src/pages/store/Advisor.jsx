import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Advisory from '../../components/Advisory'

export default function Advisor() {
  return (
    <main className="min-h-screen px-4 py-6">
      <Link to="/store-dashboard" className="inline-flex items-center gap-2 text-sm">
        <ArrowLeft size={16} /> Back to dashboard
      </Link>
      <Advisory />
    </main>
  )
}
