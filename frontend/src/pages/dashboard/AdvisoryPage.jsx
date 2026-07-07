import { useState } from "react"
import { BrainCircuit, Send, Leaf, Bug, Droplets, CloudSun, Lightbulb, RefreshCw, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

const quickActions = [
  { label: "Crop Recommendation", icon: Leaf, color: "bg-mint" },
  { label: "Pest Detection", icon: Bug, color: "bg-lavender" },
  { label: "Soil Analysis", icon: Droplets, color: "bg-soft-blue" },
  { label: "Weather Advisory", icon: CloudSun, color: "bg-cream" },
]
const suggestions = [
  { title: "Optimal Sowing Time for Rabi Wheat", description: "Based on your location (Pune) and current weather patterns, the ideal sowing window for wheat is November 15-30.", type: "Sowing Advisory", confidence: 95, icon: Leaf },
  { title: "Aphid Alert - Cotton Crop", description: "High risk of aphid infestation detected in your region. Apply neem-based bio-pesticide at 5ml/liter.", type: "Pest Alert", confidence: 88, icon: Bug },
  { title: "Irrigation Schedule Optimization", description: "Based on soil moisture data, reduce irrigation frequency by 20% this week. Rain predicted on Thursday.", type: "Water Management", confidence: 92, icon: Droplets },
  { title: "Fertilizer Application - Wheat Stage 2", description: "Your wheat crop is entering the tillering stage. Apply 50kg Urea per acre in 2 split doses.", type: "Nutrient Advisory", confidence: 90, icon: Lightbulb },
]

export default function AdvisoryPage() {
  const [messages, setMessages] = useState([{ role: "assistant", content: "Namaste! I am your AI farming assistant. Ask me anything about crop management, pest control, soil health, weather planning, or market trends." }])
  const [input, setInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)

  const handleSend = () => {
    if (!input.trim()) return
    const userMessage = input.trim()
    setMessages((prev) => [...prev, { role: "user", content: userMessage }])
    setInput("")
    setIsTyping(true)
    setTimeout(() => {
      setMessages((prev) => [...prev, { role: "assistant", content: `Based on my analysis for your region (Pune, Maharashtra):\n\n${userMessage.toLowerCase().includes("wheat") ? "For wheat cultivation, ensure soil pH is between 6.0-7.5. Current market price trend is favorable at Rs 2,450/quintal." : userMessage.toLowerCase().includes("pest") ? "For pest management, I recommend integrated pest management (IPM). Start with neem-based bio-pesticide (5ml/L)." : "I recommend analyzing your soil health first. Based on current weather patterns and market trends, diversifying into high-value crops can increase income by 25-30%."}\n\nWould you like more specific guidance?` }])
      setIsTyping(false)
    }, 1500)
  }

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-extrabold text-foreground">AI Advisory</h1><p className="text-sm text-muted-foreground">Get intelligent crop recommendations, pest detection, and farming advice</p></div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {quickActions.map((action) => { const Icon = action.icon; return (
          <button key={action.label} className={`flex flex-col items-center gap-3 rounded-2xl ${action.color} p-5 transition-all hover:shadow-md`}>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-card/80"><Icon className="h-6 w-6 text-primary" /></div>
            <span className="text-sm font-semibold text-foreground">{action.label}</span>
          </button>
        )})}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="rounded-2xl border-border lg:col-span-3">
          <CardHeader className="border-b border-border"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10"><BrainCircuit className="h-5 w-5 text-primary" /></div><div><CardTitle className="text-base">Krishi AI Assistant</CardTitle><CardDescription className="text-xs">Powered by agricultural intelligence</CardDescription></div></div></CardHeader>
          <CardContent className="p-0">
            <div className="flex h-[400px] flex-col gap-4 overflow-y-auto p-5">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] rounded-2xl px-5 py-3 ${msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
                    <p className="whitespace-pre-line text-sm leading-relaxed">{msg.content}</p>
                  </div>
                </div>
              ))}
              {isTyping && <div className="flex justify-start"><div className="flex items-center gap-2 rounded-2xl bg-secondary px-5 py-3"><RefreshCw className="h-4 w-4 animate-spin text-primary" /><span className="text-sm text-muted-foreground">Analyzing...</span></div></div>}
            </div>
            <div className="border-t border-border p-4"><div className="flex items-center gap-3">
              <Input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSend()} placeholder="Ask about crops, pests, soil, weather..." className="h-11 flex-1 rounded-xl text-sm" />
              <Button onClick={handleSend} className="h-11 w-11 rounded-xl bg-primary p-0 text-primary-foreground hover:bg-primary/90"><Send className="h-4 w-4" /></Button>
            </div></div>
          </CardContent>
        </Card>
        <div className="space-y-4 lg:col-span-2">
          <h3 className="text-sm font-semibold text-foreground">Smart Suggestions</h3>
          {suggestions.map((item) => { const Icon = item.icon; return (
            <Card key={item.title} className="rounded-2xl border-border transition-all hover:border-primary/20 hover:shadow-sm">
              <CardContent className="p-4">
                <div className="mb-3 flex items-center justify-between"><div className="flex items-center gap-2"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10"><Icon className="h-4 w-4 text-primary" /></div><span className="text-xs font-semibold text-primary">{item.type}</span></div><div className="flex items-center gap-1 text-xs text-muted-foreground"><CheckCircle2 className="h-3 w-3 text-primary" />{item.confidence}%</div></div>
                <h4 className="mb-1.5 text-sm font-bold text-card-foreground">{item.title}</h4>
                <p className="text-xs leading-relaxed text-muted-foreground">{item.description}</p>
              </CardContent>
            </Card>
          )})}
        </div>
      </div>
    </div>
  )
}
