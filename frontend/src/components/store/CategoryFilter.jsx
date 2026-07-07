import { Layers, Leaf, Beaker, Bug, Wrench, Droplets, Cpu, Apple } from 'lucide-react'

const categories = [
    { name: 'All', icon: Layers, color: '#4ade80', bg: '#f0fdf4' },
    { name: 'Seeds', icon: Leaf, color: '#22c55e', bg: '#f0fdf4' },
    { name: 'Fertilizers', icon: Beaker, color: '#60a5fa', bg: '#eff6ff' },
    { name: 'Pesticides', icon: Bug, color: '#fb923c', bg: '#fff7ed' },
    { name: 'Tools', icon: Wrench, color: '#60a5fa', bg: '#eff6ff' },
    { name: 'Irrigation', icon: Droplets, color: '#38bdf8', bg: '#f0f9ff' },
    { name: 'Equipment', icon: Cpu, color: '#fb923c', bg: '#fff7ed' },
    { name: 'Produce', icon: Apple, color: '#4ade80', bg: '#f0fdf4' },
]

export default function CategoryFilter({ selected, onChange }) {
    return (
        <section className="category-section" id="category-filter-section">
            <div className="store-container">
                <div className="category-grid">
                    {categories.map(({ name, icon: Icon, color, bg }) => (
                        <button
                            key={name}
                            className={`category-btn ${selected === name ? 'category-active' : ''}`}
                            onClick={() => onChange(name)}
                        >
                            <div
                                className={`category-icon-wrapper ${selected === name ? 'category-icon-active' : ''}`}
                                style={{
                                    backgroundColor: selected === name ? bg : '#f3f4f6',
                                    color: selected === name ? color : '#6b7280'
                                }}
                            >
                                <Icon size={24} strokeWidth={1.8} />
                            </div>
                            <span className="category-label">{name}</span>
                        </button>
                    ))}
                </div>
            </div>
        </section>
    )
}
