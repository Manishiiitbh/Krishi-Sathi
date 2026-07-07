import { useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import {
  Eye, EyeOff, Mail, Lock, User, Phone, MapPin,
  ChevronDown, ArrowRight, Leaf,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function AuthPage() {
  const [searchParams] = useSearchParams()
  const defaultTab = searchParams.get("tab") === "signup" ? "signup" : "signin"
  const [activeTab, setActiveTab] = useState(defaultTab)
  const [showPassword, setShowPassword] = useState(false)
  const [userRole, setUserRole] = useState("farmer")
  const [businessType, setBusinessType] = useState("")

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

          {activeTab === "signin" ? (
            <div>
              <h2 className="mb-2 text-2xl font-extrabold text-foreground">Welcome back</h2>
              <p className="mb-8 text-sm text-muted-foreground">Sign in to access your farming dashboard</p>
              <div className="space-y-5">
                <div>
                  <Label className="mb-2 block text-sm font-medium text-foreground">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input type="email" placeholder="farmer@example.com" className="h-12 rounded-xl border-border pl-11 text-sm" />
                  </div>
                </div>
                <div>
                  <Label className="mb-2 block text-sm font-medium text-foreground">Password</Label>
                  <div className="relative">
                    <Lock className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input type={showPassword ? "text" : "password"} placeholder="Enter your password" className="h-12 rounded-xl border-border pr-11 pl-11 text-sm" />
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
                <Button className="h-12 w-full rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90">
                  Sign In<ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          ) : (
            <div>
              <h2 className="mb-2 text-2xl font-extrabold text-foreground">Create your account</h2>
              <p className="mb-6 text-sm text-muted-foreground">Join thousands of farmers on Krishi Sathi</p>
              <div className="mb-6 flex rounded-2xl bg-secondary p-1">
                <button onClick={() => setUserRole("farmer")} className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition-all ${userRole === "farmer" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Farmer</button>
                <button onClick={() => setUserRole("business")} className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition-all ${userRole === "business" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Business</button>
              </div>
              <div className="space-y-4">
                <div>
                  <Label className="mb-2 block text-sm font-medium text-foreground">Full Name</Label>
                  <div className="relative"><User className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input type="text" placeholder="Enter your full name" className="h-12 rounded-xl border-border pl-11 text-sm" /></div>
                </div>
                <div>
                  <Label className="mb-2 block text-sm font-medium text-foreground">Email Address</Label>
                  <div className="relative"><Mail className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input type="email" placeholder="farmer@example.com" className="h-12 rounded-xl border-border pl-11 text-sm" /></div>
                </div>
                <div>
                  <Label className="mb-2 block text-sm font-medium text-foreground">Phone Number</Label>
                  <div className="relative"><Phone className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input type="tel" placeholder="+91 98765 43210" className="h-12 rounded-xl border-border pl-11 text-sm" /></div>
                </div>
                {userRole === "business" && (
                  <div>
                    <Label className="mb-2 block text-sm font-medium text-foreground">Business Type</Label>
                    <div className="relative">
                      <select value={businessType} onChange={(e) => setBusinessType(e.target.value)} className="h-12 w-full appearance-none rounded-xl border border-border bg-background px-4 text-sm text-foreground">
                        <option value="">Select business type</option>
                        <option value="seller">Seller</option>
                        <option value="buyer">Buyer</option>
                        <option value="rental">Renting Provider</option>
                      </select>
                      <ChevronDown className="absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    </div>
                  </div>
                )}
                <div>
                  <Label className="mb-2 block text-sm font-medium text-foreground">Location</Label>
                  <div className="relative"><MapPin className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input type="text" placeholder="Your village / city" className="h-12 rounded-xl border-border pl-11 text-sm" /></div>
                </div>
                <div>
                  <Label className="mb-2 block text-sm font-medium text-foreground">Password</Label>
                  <div className="relative">
                    <Lock className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input type={showPassword ? "text" : "password"} placeholder="Create a password" className="h-12 rounded-xl border-border pr-11 pl-11 text-sm" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute top-1/2 right-4 -translate-y-1/2 text-muted-foreground" aria-label="Toggle password visibility">
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <Button className="h-12 w-full rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90">
                  Create Account<ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          <div className="my-8 flex items-center gap-4">
            <div className="h-px flex-1 bg-border" /><span className="text-xs text-muted-foreground">or continue with</span><div className="h-px flex-1 bg-border" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" className="h-12 rounded-xl border-border text-sm font-medium">
              <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>Google
            </Button>
            <Button variant="outline" className="h-12 rounded-xl border-border text-sm font-medium"><Phone className="mr-2 h-4 w-4" />OTP Login</Button>
          </div>
          <p className="mt-8 text-center text-xs text-muted-foreground">
            By continuing, you agree to our <Link to="#" className="font-medium text-primary hover:underline">Terms of Service</Link> and <Link to="#" className="font-medium text-primary hover:underline">Privacy Policy</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
