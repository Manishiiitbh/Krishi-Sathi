import { store } from '@/lib/api'
import toast from 'react-hot-toast'
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Eye, EyeOff, Mail, Lock, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    const { error } = await store('login', 'POST', { email, password })
    if (error) return toast.error(error.message)
    navigate("/store-dashboard")
  }

  return (
    <div className="flex min-h-[calc(100dvh-var(--site-header-height))] items-center justify-center bg-hero-bg px-4">
      <div className="hero-grid-pattern absolute inset-0" />
      <div className="relative z-10 w-full max-w-md rounded-3xl border border-border bg-card p-8 shadow-xl shadow-primary/5">
        <div className="mb-8 flex flex-col items-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 p-2">
            <img src="/images/logo.png" alt="Krishi Sathi" className="h-full w-full object-contain" />
          </div>
          <h1 className="text-2xl font-extrabold text-foreground">Welcome Back</h1>
          <p className="mt-1 text-sm text-muted-foreground">Sign in to your Krishi Sathi account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <Label className="mb-2 block text-sm font-medium text-foreground">Email Address</Label>
            <div className="relative">
              <Mail className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="farmer@example.com" className="h-12 rounded-xl border-border pl-11 text-sm" required />
            </div>
          </div>
          <div>
            <Label className="mb-2 block text-sm font-medium text-foreground">Password</Label>
            <div className="relative">
              <Lock className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className="h-12 rounded-xl border-border pr-11 pl-11 text-sm" required />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute top-1/2 right-4 -translate-y-1/2 text-muted-foreground" aria-label="Toggle password visibility">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <input type="checkbox" className="h-4 w-4 rounded border-border accent-primary" />Remember me
            </label>
            <Link to="#" className="text-sm font-medium text-primary hover:underline">Forgot Password?</Link>
          </div>
          <Button type="submit" className="h-12 w-full rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90">
            Sign In<ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          {"Don't have an account? "}
          <Link to="/auth?tab=signup" className="font-semibold text-primary hover:underline">Sign Up</Link>
        </p>
      </div>
    </div>
  )
}
