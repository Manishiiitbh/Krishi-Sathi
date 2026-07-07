import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '@/lib/supabaseClient'
import toast from 'react-hot-toast'
import {
  Eye, EyeOff, Mail, Lock, User, Phone,
  ChevronDown, ArrowRight, Leaf,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function StoreLogin() {
  const [searchParams] = useSearchParams()
  const defaultTab = searchParams.get("tab") === "signup" ? "signup" : "signin"
  const [activeTab, setActiveTab] = useState(defaultTab)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  // Form states
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [accountType, setAccountType] = useState('farmer')
  const [businessType, setBusinessType] = useState('tractor')

  const handleAuth = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const isSignUp = activeTab === "signup"
      if (isSignUp) {
        if (!fullName) throw new Error('Please enter your full name')
        if (!phone) throw new Error('Please enter your phone number')

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              phone: phone,
              account_type: accountType,
              business_type: accountType === 'business' ? businessType : null
            }
          }
        })
        if (error) throw error

        if (data.user) {
          const { error: profileError } = await supabase
            .from('profiles')
            .insert([{
              id: data.user.id,
              email,
              full_name: fullName,
              phone: phone,
              account_type: accountType,
              business_type: accountType === 'business' ? businessType : null,
              role: (accountType === 'business' && businessType === 'tractor') ? 'lister' : 'renter'
            }])

          if (profileError) throw profileError
          toast.success('Account created!')
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      }

      checkUserAndRedirect()
    } catch (error) {
      toast.error(error.message)
      setLoading(false)
    }
  }

  const checkUserAndRedirect = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: profile } = await supabase
      .from('profiles')
      .select('account_type, business_type')
      .eq('id', user.id)
      .single()

    if (profile?.account_type === 'farmer') {
      navigate('/store-dashboard')
    } else if (profile?.account_type === 'business') {
      navigate('/store-dashboard')
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* Left Panel - Branding */}
      <div className="relative hidden flex-1 items-center justify-center overflow-hidden bg-hero-bg lg:flex">
        <div className="hero-grid-pattern absolute inset-0" />
        <div className="absolute top-10 -left-20 h-60 w-60 rounded-full bg-lime/10 blur-3xl" />
        <div className="absolute -right-10 bottom-20 h-80 w-80 rounded-full bg-lime/5 blur-3xl" />
        <div className="relative z-10 flex max-w-md flex-col items-center px-12 text-center">
          <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-hero-foreground/5 p-3">
            <img src="/images/logo.png" alt="Krishi Sathi" className="h-full w-full object-contain brightness-0 invert" />
          </div>
          <h1 className="mb-4 text-4xl font-extrabold text-hero-foreground">
            Welcome to<br />
            <span className="bg-gradient-to-r from-lime to-accent bg-clip-text text-transparent">Krishi Sathi</span>
          </h1>
          <p className="text-base leading-relaxed text-hero-foreground/60">
            Join India&apos;s largest digital agriculture ecosystem. Access subsidies, marketplace, and smart advisory all in one platform.
          </p>
          <div className="mt-10 space-y-4 text-left">
            {["Direct marketplace access - No middlemen", "Real-time MSP and market price comparison", "AI-powered crop advisory and weather alerts", "Equipment rental at affordable rates"].map((feature) => (
              <div key={feature} className="flex items-center gap-3">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lime/20">
                  <Leaf className="h-3 w-3 text-lime" />
                </div>
                <span className="text-sm text-hero-foreground/60">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 lg:px-16">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="relative h-10 w-10 overflow-hidden rounded-xl bg-primary/10 p-1">
              <img src="/images/logo.png" alt="Krishi Sathi" className="h-full w-full object-contain" />
            </div>
            <span className="text-xl font-bold text-foreground">Krishi Sathi</span>
          </div>

          {/* Tab Switcher */}
          <div className="mb-8 flex rounded-2xl bg-secondary p-1.5">
            <button onClick={() => setActiveTab("signin")} className={`flex-1 rounded-xl py-3 text-sm font-semibold transition-all ${activeTab === "signin" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Sign In</button>
            <button onClick={() => setActiveTab("signup")} className={`flex-1 rounded-xl py-3 text-sm font-semibold transition-all ${activeTab === "signup" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Sign Up</button>
          </div>

          <form onSubmit={handleAuth}>
            {activeTab === "signin" ? (
              <div>
                <h2 className="mb-2 text-2xl font-extrabold text-foreground">Welcome back</h2>
                <p className="mb-8 text-sm text-muted-foreground">Sign in to access your farming dashboard</p>
                <div className="space-y-5">
                  <div>
                    <Label className="mb-2 block text-sm font-medium text-foreground">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input type="email" placeholder="farmer@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="h-12 rounded-xl border-border pl-11 text-sm" />
                    </div>
                  </div>
                  <div>
                    <Label className="mb-2 block text-sm font-medium text-foreground">Password</Label>
                    <div className="relative">
                      <Lock className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input type={showPassword ? "text" : "password"} placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required className="h-12 rounded-xl border-border pr-11 pl-11 text-sm" />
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
                  <Button type="submit" disabled={loading} className="h-12 w-full rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90">
                    {loading ? 'Processing...' : 'Sign In'}<ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <div>
                <h2 className="mb-2 text-2xl font-extrabold text-foreground">Create your account</h2>
                <p className="mb-6 text-sm text-muted-foreground">Join thousands of farmers on Krishi Sathi</p>
                <div className="mb-6 flex rounded-2xl bg-secondary p-1">
                  <button type="button" onClick={() => setAccountType("farmer")} className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition-all ${accountType === "farmer" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Farmer</button>
                  <button type="button" onClick={() => setAccountType("business")} className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition-all ${accountType === "business" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Business</button>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label className="mb-2 block text-sm font-medium text-foreground">Full Name</Label>
                    <div className="relative"><User className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input type="text" placeholder="Enter your full name" value={fullName} onChange={(e) => setFullName(e.target.value)} required className="h-12 rounded-xl border-border pl-11 text-sm" /></div>
                  </div>
                  <div>
                    <Label className="mb-2 block text-sm font-medium text-foreground">Email Address</Label>
                    <div className="relative"><Mail className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input type="email" placeholder="farmer@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="h-12 rounded-xl border-border pl-11 text-sm" /></div>
                  </div>
                  <div>
                    <Label className="mb-2 block text-sm font-medium text-foreground">Phone Number</Label>
                    <div className="relative"><Phone className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input type="tel" placeholder="+91 98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} required className="h-12 rounded-xl border-border pl-11 text-sm" /></div>
                  </div>
                  {accountType === "business" && (
                    <div>
                      <Label className="mb-2 block text-sm font-medium text-foreground">Business Type</Label>
                      <div className="relative">
                        <select value={businessType} onChange={(e) => setBusinessType(e.target.value)} required className="h-12 w-full appearance-none rounded-xl border border-border bg-background px-4 text-sm text-foreground">
                          <option value="" disabled>Select business type</option>
                          <option value="tractor">Rentals Services</option>
                          <option value="store">Stores</option>
                        </select>
                        <ChevronDown className="absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      </div>
                    </div>
                  )}
                  <div>
                    <Label className="mb-2 block text-sm font-medium text-foreground">Password</Label>
                    <div className="relative">
                      <Lock className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input type={showPassword ? "text" : "password"} placeholder="Create a password" value={password} onChange={(e) => setPassword(e.target.value)} required className="h-12 rounded-xl border-border pr-11 pl-11 text-sm" />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute top-1/2 right-4 -translate-y-1/2 text-muted-foreground" aria-label="Toggle password visibility">
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <Button type="submit" disabled={loading} className="h-12 w-full rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90">
                    {loading ? 'Processing...' : 'Create Account'}<ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </form>

        </div>
      </div>
    </div>
  )
}
