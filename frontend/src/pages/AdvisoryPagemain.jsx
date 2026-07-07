import { API_BASE_URL } from '@/config/api';
import { useState, useRef, useEffect } from "react"
import { BrainCircuit, Send, Leaf, Bug, Droplets, CloudSun, Lightbulb, RefreshCw, CheckCircle2, Mic, Volume2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Navbar } from "../components/Navbar"
import { Footer } from "../components/Footer"

const quickActions = [
  { label: "Crop Recommendation", icon: Leaf, color: "bg-mint" },
  { label: "Pest Detection", icon: Bug, color: "bg-lavender" },
  { label: "Soil Analysis", icon: Droplets, color: "bg-soft-blue" },
  { label: "Weather Advisory", icon: CloudSun, color: "bg-cream" },
]

const suggestions = [
  { title: "Optimal Sowing Time for Rabi Wheat", description: "Based on your location and current weather patterns, the ideal sowing window for wheat is November 15-30.", type: "Sowing Advisory", confidence: 95, icon: Leaf },
  { title: "Aphid Alert - Cotton Crop", description: "High risk of aphid infestation detected. Apply neem-based bio-pesticide at 5ml/liter.", type: "Pest Alert", confidence: 88, icon: Bug },
]

export default function AdvisoryPageMain() {
  // Chat state
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Namaste! I am Krishi Sathi. To give you the best advice, I need 3 details.\n\nFirst, which **city or village** are you farming in?" }
  ])
  const [input, setInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [isListening, setIsListening] = useState(false)
  
  // Conversational Form State
  const [collectionStep, setCollectionStep] = useState('CITY') 
  const [formData, setFormData] = useState({ city: '', crop: '', stage: '' })

  // Scroll ref (now attached directly to the container)
  const chatContainerRef = useRef(null)

  // Auto-scroll ONLY the chat container, not the whole page
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isTyping])

  // --- 1. VOICE OUTPUT (Text-to-Speech) ---
  const speak = (text) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    const voices = window.speechSynthesis.getVoices();
    const indianVoice = voices.find(v => v.lang.includes('IN'));
    if (indianVoice) utterance.voice = indianVoice;
    window.speechSynthesis.speak(utterance);
  };

  // --- 2. VOICE INPUT (Speech-to-Text) ---
  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Browser does not support Voice. Please use Chrome.");

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.start();
    setIsListening(true);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      const cleanText = transcript.replace('.', '');
      setInput(prev => prev ? `${prev} ${cleanText}` : cleanText);
      setIsListening(false);
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
  };

  // --- 3. CONVERSATIONAL LOGIC & API CALL ---
  const handleSend = async () => {
    if (!input.trim()) return;
    const userText = input.trim();
    
    // Immediately show user's message
    setMessages((prev) => [...prev, { role: "user", content: userText }]);
    setInput("");

    if (collectionStep === 'CITY') {
        setFormData(prev => ({ ...prev, city: userText }));
        setCollectionStep('CROP');
        
        const reply = `Got it, checking weather for ${userText}.\n\nNext, what **crop** are you growing? (e.g., Wheat, Rice, Cotton)`;
        setTimeout(() => {
            setMessages(prev => [...prev, { role: "assistant", content: reply }]);
            speak("What crop are you growing?");
        }, 500);
    } 
    else if (collectionStep === 'CROP') {
        setFormData(prev => ({ ...prev, crop: userText }));
        setCollectionStep('STAGE');
        
        const reply = `Great. Finally, what is the current **stage** of the ${userText}? (e.g., Sowing, Growing, Flowering, Harvesting)`;
        setTimeout(() => {
            setMessages(prev => [...prev, { role: "assistant", content: reply }]);
            speak("What is the current stage of the crop?");
        }, 500);
    }
    else if (collectionStep === 'STAGE') {
        const finalData = { ...formData, stage: userText };
        setCollectionStep('FETCHING');
        setIsTyping(true);

        setMessages(prev => [...prev, { role: "assistant", content: "Analyzing weather and consulting the AI scientist..." }]);

        try {
            const response = await fetch(`${API_BASE_URL}/api/v1/advice`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(finalData), 
            });

            const result = await response.json();

            if (result.success) {
                const weatherInfo = `📍 ${finalData.city} | 🌡️ ${result.weather.temp}°C, ${result.weather.condition}\n💧 Humidity: ${result.weather.humidity}% | 💨 Wind: ${result.weather.wind} km/h`;
                const finalReply = `${weatherInfo}\n\n🧑‍🔬 **AI Scientist Advice:**\n${result.advice}\n\n*(Type a new city name to ask about another crop!)*`;

                setMessages(prev => {
                    const newMsgs = [...prev];
                    newMsgs[newMsgs.length - 1] = { 
                        role: "assistant", 
                        content: finalReply, 
                        rawAudio: result.advice
                    };
                    return newMsgs;
                });

                speak(result.advice);
                
                // Reset form to start over
                setCollectionStep('CITY');
                setFormData({ city: '', crop: '', stage: '' });
            } else {
                throw new Error(result.error || "Failed to fetch");
            }
        } catch (err) {
            setMessages(prev => {
                const newMsgs = [...prev];
                newMsgs[newMsgs.length - 1] = { role: "assistant", content: "❌ Server error. Please make sure the backend is running on port 5000. Type your city to try again." };
                return newMsgs;
            });
            setCollectionStep('CITY');
        } finally {
            setIsTyping(false);
        }
    }
  };

  return (
    <main className="pt-24">
      <Navbar />
      <div className="space-y-6 p-2 m-5">
        <div>
            <h1 className="text-2xl font-extrabold text-foreground text-center">AI Advisory</h1>
            <p className="text-sm text-muted-foreground text-center">Get intelligent crop recommendations, pest detection, and farming advice</p>
        </div>
        
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {quickActions.map((action) => { 
            const Icon = action.icon; 
            return (
              <button key={action.label} className={`flex flex-col items-center gap-3 rounded-2xl ${action.color} p-5 transition-all hover:shadow-md`}>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-card/80">
                    <Icon className="h-6 w-6 text-primary" />
                </div>
                <span className="text-sm font-semibold text-foreground">{action.label}</span>
              </button>
            )
          })}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <Card className="rounded-2xl border-border lg:col-span-3">
            <CardHeader className="border-b border-border">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10">
                        <BrainCircuit className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                        <CardTitle className="text-base">Krishi AI Assistant</CardTitle>
                        <CardDescription className="text-xs">
                          {collectionStep === 'CITY' ? "Waiting for City..." : 
                           collectionStep === 'CROP' ? "Waiting for Crop..." : 
                           collectionStep === 'STAGE' ? "Waiting for Stage..." : "Analyzing..."}
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-0">
              {/* THE FIX: ref is here and scroll-smooth added */}
              <div ref={chatContainerRef} className="flex h-[400px] flex-col gap-4 overflow-y-auto p-5 scroll-smooth">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[85%] rounded-2xl px-5 py-3 relative group ${msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
                      <p className="whitespace-pre-line text-sm leading-relaxed">{msg.content}</p>
                      
                      {/* Replay audio button */}
                      {msg.role === "assistant" && msg.rawAudio && (
                        <button 
                          onClick={() => speak(msg.rawAudio)}
                          className="absolute -right-8 bottom-2 hidden p-1 text-muted-foreground hover:text-primary group-hover:block"
                          title="Replay Audio"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="flex items-center gap-2 rounded-2xl bg-secondary px-5 py-3">
                        <RefreshCw className="h-4 w-4 animate-spin text-primary" />
                        <span className="text-sm text-muted-foreground">Fetching Data...</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-border p-4">
                <div className="flex items-center gap-2">
                  <Input 
                    value={input} 
                    onChange={(e) => setInput(e.target.value)} 
                    onKeyDown={(e) => e.key === "Enter" && handleSend()} 
                    placeholder={
                      collectionStep === 'CITY' ? "Enter city (e.g. Pune)..." : 
                      collectionStep === 'CROP' ? "Enter crop (e.g. Wheat)..." : 
                      collectionStep === 'STAGE' ? "Enter stage (e.g. Sowing)..." : "Please wait..."
                    }
                    disabled={collectionStep === 'FETCHING'}
                    className="h-11 flex-1 rounded-xl text-sm" 
                  />
                  
                  <Button 
                    onClick={startListening} 
                    variant="outline"
                    disabled={collectionStep === 'FETCHING'}
                    className={`h-11 w-11 rounded-xl p-0 ${isListening ? "bg-red-100 text-red-500 border-red-500" : "text-muted-foreground"}`}
                  >
                    <Mic className={`h-4 w-4 ${isListening ? "animate-pulse" : ""}`} />
                  </Button>

                  <Button 
                    onClick={handleSend} 
                    disabled={collectionStep === 'FETCHING' || !input.trim()}
                    className="h-11 w-11 rounded-xl bg-primary p-0 text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4 lg:col-span-2">
            <h3 className="text-sm font-semibold text-foreground">Smart Suggestions</h3>
            {suggestions.map((item) => { 
              const Icon = item.icon; 
              return (
                <Card key={item.title} className="rounded-2xl border-border transition-all hover:border-primary/20 hover:shadow-sm">
                  <CardContent className="p-4">
                    <div className="mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                                <Icon className="h-4 w-4 text-primary" />
                            </div>
                            <span className="text-xs font-semibold text-primary">{item.type}</span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <CheckCircle2 className="h-3 w-3 text-primary" />{item.confidence}%
                        </div>
                    </div>
                    <h4 className="mb-1.5 text-sm font-bold text-card-foreground">{item.title}</h4>
                    <p className="text-xs leading-relaxed text-muted-foreground">{item.description}</p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </div>
      <Footer />
    </main>
  )
}