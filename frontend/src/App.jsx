import { SiteLayout } from './components/SiteLayout'
import { Routes, Route, Navigate } from 'react-router-dom'

// ─── CSS Scope Wrappers ───
// These prevent Dashboard/Crop Portal vanilla CSS from leaking into Tailwind pages
function StoreScope({ children }) {
  return <div className="store-scope">{children}</div>
}
function CropPortalScope({ children }) {
  return <div className="crop-portal-scope">{children}</div>
}

// Helper to wrap a component in a scope
function withStoreScope(Component) {
  return <StoreScope><Component /></StoreScope>
}
function withCropScope(Component) {
  return <CropPortalScope><Component /></CropPortalScope>
}

// ─── KrishiSathi-Frontend Pages (Landing / Marketing) ───
import HomePage from './pages/HomePage'
import AboutPage from './pages/AboutPage'
import ServicesPage from './pages/ServicesPage'
import SchemesPage from './pages/SchemesPage'
import ContactPage from './pages/ContactPage'
import AuthPage from './pages/AuthPage'
import LoginPage from './pages/LoginPage'
import MarketplacePage from './pages/MarketplacePage'
import AdvisoryPageMain from './pages/AdvisoryPagemain'

// ─── KrishiSathi-Frontend Dashboard Pages ───
import DashboardLayout from './pages/dashboard/DashboardLayout'
import DashboardPage from './pages/dashboard/DashboardPage'
import BuyingCenterPage from './pages/dashboard/BuyingCenterPage'
import SellingCenterPage from './pages/dashboard/SellingCenterPage'
import BookingCenterPage from './pages/dashboard/BookingCenterPage'
import AdvisoryPage from './pages/dashboard/AdvisoryPage'
import FinancialsPage from './pages/dashboard/FinancialsPage'
import DashboardSchemesPage from './pages/dashboard/SchemesPage'

// ─── Crop Selling Portal Pages ───
import CropAuth from './pages/crop-portal/CropAuth'
import CropFarmerDashboard from './pages/crop-portal/FarmerDashboard'
import CropStoreDashboard from './pages/crop-portal/StoreDashboard'

// ─── Store / E-Commerce Pages (from Krishisathi-Dashboard) ───
import StoreLogin from './pages/store/StoreLogin'
import SettingsPage from './pages/SettingsPage'
import StoreDashboard from './pages/store/StoreDashboard'
import StoreHome from './pages/store/StoreHome'
import ProductDetail from './components/store/ProductDetail'
import Cart from './pages/store/Cart'
import Wishlist from './pages/store/Wishlist'
import Renter from './pages/store/Renter'
import KrishiChat from './pages/store/MCP'
import Advisor from './pages/store/Advisor'
import MyOrders from './pages/store/MyOrders'
import AddProduct from './pages/store/AddProduct'
import Lister from './pages/store/Lister'
import EquipmentLister from './pages/store/EquipmentLister'
import BusinessOrders from './pages/store/BusinessOrders'
import ProtectedRoute from './pages/store/Protected'

function inDashboard(title, content) {
  return (
    <StoreScope>
      <StoreDashboard title={title}>{content}</StoreDashboard>
    </StoreScope>
  )
}

export default function App() {
  return (
    <Routes>
      {/* ══════════════════════════════════════════════
          PUBLIC ROUTES (from KrishiSathi-Frontend)
          These use Tailwind — NO scope wrapper needed
          ══════════════════════════════════════════════ */}
      <Route element={<SiteLayout standalone />}>
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/crop-portal" element={<CropAuth />} />
        <Route path="/store-login" element={<StoreLogin />} />
      </Route>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/schemes" element={<SchemesPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/marketplace" element={<MarketplacePage />} />
        <Route path="/advisory" element={<AdvisoryPageMain />} />
      </Route>

      {/* ══════════════════════════════════════════════
          DASHBOARD ROUTES (from KrishiSathi-Frontend)
          These use Tailwind — NO scope wrapper needed
          ══════════════════════════════════════════════ */}
      <Route element={<ProtectedRoute />}>
      <Route path="/dashboard" element={<DashboardLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="buying" element={<BuyingCenterPage />} />
        <Route path="selling" element={<SellingCenterPage />} />
        <Route path="booking" element={<BookingCenterPage />} />
        <Route path="advisory" element={<AdvisoryPage />} />
        <Route path="financials" element={<FinancialsPage />} />
        <Route path="schemes" element={<DashboardSchemesPage />} />
      </Route>
      </Route>

      {/* ══════════════════════════════════════════════
          CROP SELLING PORTAL (from Crop_Selling-Portal)
          Wrapped in .crop-portal-scope to isolate CSS
          ══════════════════════════════════════════════ */}
      <Route element={<ProtectedRoute cropRole="store_owner" />}>
        <Route path="/crop-portal/store" element={withCropScope(CropStoreDashboard)} />
      </Route>
      <Route path="/crop-portal/farmer" element={<Navigate to="/store-dashboard/sell-crops" replace />} />
      <Route element={<ProtectedRoute allowedRoles={['farmer']} />}>
        <Route path="/store-dashboard/sell-crops" element={inDashboard('Sell crops', withCropScope(CropFarmerDashboard))} />
      </Route>

      {/* ══════════════════════════════════════════════
          PROTECTED STORE ROUTES (Farmer & Business)
          Wrapped in .store-scope to isolate CSS
          ══════════════════════════════════════════════ */}
      <Route element={<ProtectedRoute />}>
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/store-dashboard" element={withStoreScope(StoreDashboard)} />
        <Route path="/store" element={inDashboard('Krishi Store', <StoreHome />)} />
        <Route path="/store/product/:id" element={inDashboard('Krishi Store', <ProductDetail />)} />
        <Route path="/cart" element={inDashboard('Krishi Store', <Cart />)} />
        <Route path="/wishlist" element={inDashboard('Krishi Store', <Wishlist />)} />
        <Route path="/renter" element={inDashboard('Rent equipment', <Renter />)} />
        <Route path="/mcp" element={inDashboard('Krishi AI Chat', <KrishiChat />)} />
        <Route path="/advisor" element={inDashboard('AI Advisory', <Advisor />)} />
        <Route path="/store-dashboard/schemes" element={inDashboard('Schemes', <SchemesPage dashboard />)} />
        <Route path="/my-orders" element={inDashboard('Krishi Store', <MyOrders />)} />
      </Route>

      {/* ══════════════════════════════════════════════
          BUSINESS-ONLY ROUTES
          Wrapped in .store-scope to isolate CSS
          ══════════════════════════════════════════════ */}
      <Route element={<ProtectedRoute businessType="tractor" />}>
        <Route path="/equipment-lister" element={withStoreScope(EquipmentLister)} />
      </Route>
      <Route element={<ProtectedRoute businessType="store" />}>
        <Route path="/lister" element={withStoreScope(Lister)} />
        <Route path="/store/add" element={withStoreScope(AddProduct)} />
        <Route path="/business-orders" element={withStoreScope(BusinessOrders)} />
      </Route>
    </Routes>
  )
}
