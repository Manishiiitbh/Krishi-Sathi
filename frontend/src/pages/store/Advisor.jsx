import { API_BASE_URL } from '@/config/api';
import { useState } from 'react'
import toast from 'react-hot-toast'

export default function Advisor() {
    // Updated state to match your backend expectations (city, crop, stage)
    const [formData, setFormData] = useState({ city: '', crop: '', stage: 'Sowing' })
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState(null)

    const getAdvice = async (e) => {
        e.preventDefault()
        if (!formData.city || !formData.crop) return toast.error("Please fill all fields")

        setLoading(true)
        setResult(null)

        try {
            // 1. Pointing to your Node Server on Port 5000
            const res = await fetch(`${API_BASE_URL}/api/v1/advice`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            })

            const data = await res.json()

            if (data.error) throw new Error(data.error)

            // 2. Saving the result
            setResult(data)
            toast.success("Advice Generated!")

        } catch (error) {
            toast.error("Server Error! Is Backend running on 5000?")
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="container">
            <div className="header">
                <div>
                    <h2>🤖 AI Agri-Advisor</h2>
                    <p>Real-time weather & crop advice (Powered by Gemini).</p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', alignItems: 'start' }}>

                {/* LEFT: INPUT FORM */}
                <div className="card">
                    <h3>Ask the Expert</h3>
                    <form onSubmit={getAdvice}>
                        <div className="input-group">
                            <label>City / Village</label>
                            <input
                                placeholder="e.g. Indore"
                                value={formData.city}
                                onChange={e => setFormData({ ...formData, city: e.target.value })}
                            />
                        </div>

                        <div className="input-group">
                            <label>Crop Name</label>
                            <input
                                placeholder="e.g. Soybean"
                                value={formData.crop}
                                onChange={e => setFormData({ ...formData, crop: e.target.value })}
                            />
                        </div>

                        <div className="input-group">
                            <label>Crop Stage</label>
                            <select
                                value={formData.stage}
                                onChange={e => setFormData({ ...formData, stage: e.target.value })}
                            >
                                <option value="Sowing">🌱 Sowing (Buwai)</option>
                                <option value="Vegetative Growth">🌿 Growth (Badhwar)</option>
                                <option value="Flowering">🌻 Flowering (Phool)</option>
                                <option value="Harvesting">🌾 Harvesting (katai)</option>
                            </select>
                        </div>

                        <button className="btn" disabled={loading}>
                            {loading ? 'Consulting AI...' : 'Get Advice'}
                        </button>
                    </form>
                </div>

                {/* RIGHT: RESULTS */}
                <div className="card" style={{ minHeight: '300px', background: result ? '#f0fdf4' : 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>

                    {!result && !loading && (
                        <div style={{ textAlign: 'center', color: '#aaa' }}>
                            <h2>🌱</h2>
                            <p>Enter details to get advice.</p>
                        </div>
                    )}

                    {loading && (
                        <div style={{ textAlign: 'center', color: '#059669' }}>
                            <h2>🔄</h2>
                            <p>Analyzing Weather & Soil...</p>
                        </div>
                    )}

                    {result && (
                        <div style={{ width: '100%', textAlign: 'left' }}>
                            {/* Weather Section */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', borderBottom: '1px solid #ddd', paddingBottom: '15px', marginBottom: '15px' }}>
                                <div style={{ fontSize: '2.5rem' }}>🌤️</div>
                                <div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#065f46' }}>
                                        {result.weather?.temp}°C
                                    </div>
                                    <div style={{ color: '#047857' }}>
                                        {result.weather?.condition} (Hum: {result.weather?.humidity}%)
                                    </div>
                                </div>
                            </div>

                            {/* Gemini Advice Section */}
                            <h4 style={{ margin: '0 0 10px 0', color: '#065f46' }}>🤖 Expert Advice:</h4>


                            [Image of Gemini]

                            <div style={{
                                whiteSpace: 'pre-line',
                                lineHeight: '1.6',
                                color: '#1f2937',
                                background: 'white',
                                padding: '15px',
                                borderRadius: '8px',
                                border: '1px solid #e5e7eb'
                            }}>
                                {result.advice}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}