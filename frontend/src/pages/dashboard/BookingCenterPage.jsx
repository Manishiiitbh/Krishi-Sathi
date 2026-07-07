import { useState } from "react"
import { Tractor, MapPin, Calendar, Star, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const equipmentList = [
  { id: 1, name: "Mahindra 575 DI Tractor", type: "Tractor", image: "/images/modern-tractor.jpg", pricePerDay: 2500, rating: 4.8, reviews: 156, location: "Pune, Maharashtra", available: true, owner: "Kumar Rentals", features: ["45 HP", "4WD", "With Driver"] },
  { id: 2, name: "Combine Harvester - Claas Crop Tiger", type: "Harvester", image: "/images/modern-tractor.jpg", pricePerDay: 8000, rating: 4.9, reviews: 89, location: "Nashik, Maharashtra", available: true, owner: "AgriRent Solutions", features: ["5m Cutting Width", "GPS", "Grain Tank"] },
  { id: 3, name: "Agricultural Spray Drone - 10L", type: "Drone", image: "/images/products/drone.jpg", pricePerDay: 1500, rating: 4.7, reviews: 234, location: "Pune, Maharashtra", available: true, owner: "TechFarm Drones", features: ["10L Tank", "GPS Guided", "Auto Spray"] },
  { id: 4, name: "Rotavator - 6 Feet", type: "Rotavator", image: "/images/modern-tractor.jpg", pricePerDay: 1800, rating: 4.5, reviews: 67, location: "Satara, Maharashtra", available: false, owner: "Singh Equipment", features: ["6ft Width", "42 Blades", "Heavy Duty"] },
]
const myBookings = [
  { id: "BK-1024", item: "Mahindra Tractor", date: "Dec 15, 2025", status: "Confirmed", amount: "Rs 5,000" },
  { id: "BK-1023", item: "Spray Drone", date: "Dec 10, 2025", status: "Completed", amount: "Rs 1,500" },
  { id: "BK-1022", item: "Harvester", date: "Nov 28, 2025", status: "Completed", amount: "Rs 16,000" },
]

export default function BookingCenterPage() {
  const [selectedType, setSelectedType] = useState("All")
  const types = ["All", "Tractor", "Harvester", "Drone", "Rotavator", "Thresher"]
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-extrabold text-foreground">Booking Center</h1><p className="text-sm text-muted-foreground">Rent tractors, harvesters, drones, and farming equipment</p></div>
        <div className="flex items-center gap-3">
          <div className="relative"><Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input placeholder="Search equipment..." className="h-10 w-64 rounded-xl pl-10 text-sm" /></div>
          <Button variant="outline" className="h-10 rounded-xl"><MapPin className="mr-2 h-4 w-4" />Near Me</Button>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {types.map((type) => (<button key={type} onClick={() => setSelectedType(type)} className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${selectedType === type ? "bg-primary text-primary-foreground shadow-sm" : "bg-secondary text-secondary-foreground hover:bg-primary/5"}`}>{type}</button>))}
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {equipmentList.map((item) => (
          <Card key={item.id} className="group overflow-hidden rounded-2xl border-border transition-all hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5">
            <div className="flex flex-col sm:flex-row">
              <div className="relative h-48 w-full overflow-hidden sm:h-auto sm:w-48">
                <img src={item.image} alt={item.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                {!item.available && <div className="absolute inset-0 flex items-center justify-center bg-foreground/40"><span className="rounded-full bg-card px-3 py-1.5 text-xs font-bold text-foreground">Booked</span></div>}
              </div>
              <CardContent className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="mb-2 flex items-center justify-between"><Badge variant="outline" className="rounded-full text-xs">{item.type}</Badge><div className="flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-lime text-lime" /><span className="text-sm font-semibold text-foreground">{item.rating}</span><span className="text-xs text-muted-foreground">({item.reviews})</span></div></div>
                  <h3 className="mb-1 text-base font-bold text-card-foreground">{item.name}</h3>
                  <p className="mb-2 flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3" /> {item.location} - {item.owner}</p>
                  <div className="mb-3 flex flex-wrap gap-1.5">{item.features.map((f) => <span key={f} className="rounded-lg bg-secondary px-2 py-1 text-[10px] font-medium text-secondary-foreground">{f}</span>)}</div>
                </div>
                <div className="flex items-center justify-between">
                  <div><span className="text-lg font-extrabold text-primary">Rs {item.pricePerDay.toLocaleString()}</span><span className="text-xs text-muted-foreground"> /day</span></div>
                  <Button className="rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90" disabled={!item.available}>{item.available ? "Book Now" : "Unavailable"}</Button>
                </div>
              </CardContent>
            </div>
          </Card>
        ))}
      </div>
      <Card className="rounded-2xl border-border">
        <CardHeader><CardTitle className="text-lg">My Bookings</CardTitle><CardDescription>Track your equipment rental history</CardDescription></CardHeader>
        <CardContent><div className="space-y-3">
          {myBookings.map((booking) => (
            <div key={booking.id} className="flex items-center justify-between rounded-xl border border-border p-4">
              <div className="flex items-center gap-4"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10"><Tractor className="h-5 w-5 text-primary" /></div><div><p className="text-sm font-bold text-foreground">{booking.item}</p><div className="flex items-center gap-2 text-xs text-muted-foreground"><Calendar className="h-3 w-3" />{booking.date}</div></div></div>
              <div className="flex items-center gap-4"><p className="text-sm font-bold text-foreground">{booking.amount}</p><span className={`rounded-full px-3 py-1 text-xs font-semibold ${booking.status === "Confirmed" ? "bg-primary/10 text-primary" : "bg-accent/15 text-accent-foreground"}`}>{booking.status}</span></div>
            </div>
          ))}
        </div></CardContent>
      </Card>
    </div>
  )
}
