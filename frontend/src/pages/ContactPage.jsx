import { request } from '@/lib/api'
import toast from 'react-hot-toast'
import { useState } from 'react'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { MapPin, Phone, Mail, Clock, Send, ChevronDown, ChevronUp, CheckCircle2, MessageSquare, HelpCircle } from 'lucide-react'

const contactInfo = [
  { icon: MapPin, title: 'Visit Us', details: ['126 Farm Avenue, Apartment 48', 'Sabour, Bhagalpur, 813210'] },
  { icon: Phone, title: 'Call Us', details: ['Helpline: 1800-123-4567 (Toll Free)', 'Support: +91 70 6161 1712'] },
  { icon: Mail, title: 'Email Us', details: ['support@krishisathi.in', 'partnerships@krishisathi.in'] },
  { icon: Clock, title: 'Working Hours', details: ['Mon - Sat: 9:00 AM - 6:00 PM', 'Sunday: 9:00 AM - 3:00 PM'] },
]
const issueCategories = ['General Inquiry', 'Marketplace Issue', 'Payment Problem', 'Equipment Rental', 'Scheme Application', 'Account Issue', 'Technical Bug', 'Feedback / Suggestion']
const faqs = [
  { question: 'How do I register as a farmer on Krishi Sathi?', answer: "Click on 'Get Started' from the homepage, select your role as 'Farmer', and fill in your basic details including Email and mobile number. Create your password and ready to go." },
  { question: 'Is Krishi Sathi free to use?', answer: 'Yes, basic access to Krishi Sathi is completely free for all farmers. This includes marketplace browsing, scheme information, weather updates, and community access.All the Premium features like AI Advisory and advanced analytics are completely free of cost.' },
  { question: 'How can I sell my produce on the marketplace?', answer: "After registering, go to Dashboard > Selling Center. Click 'List New Product', add your produce details, photos, pricing, and quantity. Your listing will be visible to verified buyers across India within minutes." },
  { question: 'How do I apply for government schemes through the platform?', answer: "Visit the 'Schemes' page from the navigation menu. Browse available schemes, check eligibility criteria, and click 'Apply Now'. We guide you through the application process and provide direct links to official portals." },
  { question: 'What payment methods are supported?', answer: 'We support UPI (Google Pay, PhonePe, Paytm), Net Banking, Debit/Credit Cards, and Cash on Delivery for marketplace purchases. All payments are secured with bank-grade encryption.' },
  { question: 'How does the equipment rental work?', answer: "Go to Dashboard > Booking Center, select the equipment type (tractor, harvester, drone, etc.), choose your dates, and confirm the booking. Equipment is delivered to your farm location. GPS tracking is enabled for all rental equipment." },
  { question: 'Can I use Krishi Sathi in my regional language?', answer: 'Yes, Krishi Sathi supports Hindi, Marathi, Tamil, Telugu, Kannada, Bengali, Gujarati, Punjabi, Odia, and Malayalam. You can change your language preference from your account settings.' },
  { question: 'How do I report a problem or dispute?', answer: 'Use the contact form on this page, select the relevant issue category, and describe your problem in detail. Our support team responds within 24 hours. For urgent issues, call our toll-free helpline at 1800-123-4567.' },
]

export default function ContactPage() {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', category: '', subject: '', message: '' })
  const [submitted, setSubmitted] = useState(false)
  const [expandedFaq, setExpandedFaq] = useState(null)
  const handleSubmit = async (e) => {
    e.preventDefault()
    const { error } = await request('contact', 'POST', formData)
    if (error) return toast.error(error.message)
    setSubmitted(true)
    setTimeout(() => { setSubmitted(false); setFormData({ name: '', email: '', phone: '', category: '', subject: '', message: '' }) }, 4000) }

  return (
    <main>
      <Navbar />
      <section className="bg-hero-bg pt-32 pb-16"><div className="mx-auto max-w-7xl px-6"><div className="mx-auto max-w-3xl text-center"><p className="mb-4 text-sm font-semibold uppercase tracking-wider text-primary">Contact Us</p><h1 className="mb-6 text-balance text-4xl font-extrabold tracking-tight text-foreground md:text-5xl">{"We're Here to Help"}</h1><p className="text-lg leading-relaxed text-muted-foreground">{"Have a question, issue, or feedback? Reach out to our support team and we'll get back to you within 24 hours."}</p></div></div></section>
      <section className="border-b border-border bg-card py-12"><div className="mx-auto max-w-7xl px-6"><div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{contactInfo.map((info) => { const Icon = info.icon; return (<div key={info.title} className="flex items-start gap-4 rounded-2xl border border-border bg-background p-6 transition-all hover:border-primary/20 hover:shadow-md"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10"><Icon className="h-5 w-5 text-primary" /></div><div><h3 className="mb-1.5 text-sm font-bold text-foreground">{info.title}</h3>{info.details.map((d) => (<p key={d} className="text-sm text-muted-foreground">{d}</p>))}</div></div>) })}</div></div></section>
      <section className="bg-background py-24"><div className="mx-auto max-w-7xl px-6"><div className="grid grid-cols-1 gap-16 lg:grid-cols-2">
        <div>
          <div className="mb-8 flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10"><MessageSquare className="h-5 w-5 text-primary" /></div><div><h2 className="text-2xl font-extrabold text-foreground">Submit a Request</h2><p className="text-sm text-muted-foreground">{"Describe your issue and we'll resolve it"}</p></div></div>
          {submitted ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-primary/20 bg-primary/5 p-16 text-center"><CheckCircle2 className="mb-4 h-16 w-16 text-primary" /><h3 className="mb-2 text-xl font-bold text-foreground">Request Submitted</h3><p className="text-sm text-muted-foreground">Thank you for reaching out. Our support team will get back to you within 24 hours.</p></div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-2"><Label htmlFor="name" className="text-sm font-medium text-foreground">Full Name</Label><Input id="name" placeholder="Enter your full name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required className="h-11 rounded-xl border-border bg-card text-sm" /></div>
                <div className="space-y-2"><Label htmlFor="email" className="text-sm font-medium text-foreground">Email Address</Label><Input id="email" type="email" placeholder="you@example.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required className="h-11 rounded-xl border-border bg-card text-sm" /></div>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-2"><Label htmlFor="phone" className="text-sm font-medium text-foreground">Phone Number</Label><Input id="phone" type="tel" placeholder="+91 98765 43210" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="h-11 rounded-xl border-border bg-card text-sm" /></div>
                <div className="space-y-2"><Label htmlFor="category" className="text-sm font-medium text-foreground">Issue Category</Label><select id="category" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} required className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/20"><option value="">Select a category</option>{issueCategories.map((cat) => (<option key={cat} value={cat}>{cat}</option>))}</select></div>
              </div>
              <div className="space-y-2"><Label htmlFor="subject" className="text-sm font-medium text-foreground">Subject</Label><Input id="subject" placeholder="Brief subject of your issue" value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} required className="h-11 rounded-xl border-border bg-card text-sm" /></div>
              <div className="space-y-2"><Label htmlFor="message" className="text-sm font-medium text-foreground">Describe Your Issue</Label><Textarea id="message" placeholder="Please describe your problem, question, or feedback in detail..." value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} required rows={6} className="rounded-xl border-border bg-card text-sm" /></div>
              <Button type="submit" className="w-full rounded-xl bg-primary py-6 text-base font-semibold text-primary-foreground shadow-md shadow-primary/20 hover:bg-primary/90"><Send className="mr-2 h-4 w-4" />Submit Request</Button>
            </form>
          )}
        </div>
        <div>
          <div className="mb-8 flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10"><HelpCircle className="h-5 w-5 text-primary" /></div><div><h2 className="text-2xl font-extrabold text-foreground">Frequently Asked Questions</h2><p className="text-sm text-muted-foreground">Quick answers to common questions</p></div></div>
          <div className="space-y-3">{faqs.map((faq, i) => (
            <div key={i} className="overflow-hidden rounded-2xl border border-border bg-card transition-all hover:border-primary/15">
              <button onClick={() => setExpandedFaq(expandedFaq === i ? null : i)} className="flex w-full items-center gap-4 p-5 text-left"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">{String(i + 1).padStart(2, '0')}</span><span className="flex-1 text-sm font-semibold text-foreground">{faq.question}</span>{expandedFaq === i ? <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />}</button>
              {expandedFaq === i && <div className="border-t border-border bg-secondary/30 px-5 py-4"><p className="pl-12 text-sm leading-relaxed text-muted-foreground">{faq.answer}</p></div>}
            </div>
          ))}</div>
        </div>
      </div></div></section>
      <Footer />
    </main>
  )
}
