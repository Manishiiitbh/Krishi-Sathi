import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App'
import { SessionProvider } from './components/Session'
import { SiteLocationProvider } from './components/SiteLocation'

// ─── Global Styles ───
import './globals.css'

// ─── Store / Dashboard CSS (from Krishisathi-Dashboard) ───
import './store-app.css'
import './store-cart.css'
import './store-dashboard.css'
import './store-cart-page.css'
import './store-mcp.css'
import './store-order-history.css'
import './store-product-detail.css'
import './store-seller-portal.css'
import './store-storehome.css'
import './store-wishlist.css'

// ─── Crop Portal CSS (from Crop_Selling-Portal) ───
import './crop-portal-app.css'
import './crop-portal-index.css'

// ─── Leaflet CSS (for maps) ───
import 'leaflet/dist/leaflet.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Toaster position="top-center" reverseOrder={false} />
      <SiteLocationProvider>
        <SessionProvider>
          <App />
        </SessionProvider>
      </SiteLocationProvider>
    </BrowserRouter>
  </React.StrictMode>
)
