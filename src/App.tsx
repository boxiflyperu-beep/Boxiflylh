import { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/lib/auth";
import ProtectedRoute from "@/components/ProtectedRoute";
import { CartButton } from "@/components/CartButton";
import { CartDrawer } from "@/components/CartDrawer";
import Index from "./pages/Index";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";
import NewPrealert from "./pages/customer/NewPrealert";
import PackageDetail from "./pages/customer/PackageDetail";
import Payment from "./pages/customer/Payment";
import Consolidation from "./pages/warehouse/Consolidation";
import TariffManagement from "./pages/admin/TariffManagement";
import B2BRatesManagement from "./pages/admin/B2BRatesManagement";
import UserManagement from "./pages/admin/UserManagement";
import PackageHistory from "./pages/admin/PackageHistory";
import WhatsAppSimulator from "./pages/admin/WhatsAppSimulator";
import DisputeManagement from "./pages/admin/DisputeManagement";
import InternationalTracking from "./pages/warehouse/InternationalTracking";
import Disputes from "./pages/customer/Disputes";
import WhatsAppHistory from "./pages/admin/WhatsAppHistory";
import WarehouseInventory from "./pages/warehouse/Inventory";
import WarehouseIncidents from "./pages/warehouse/Incidents";
import B2BBulkUpload from "./pages/b2b/BulkUpload";
import AdminReports from "./pages/admin/Reports";
import AdminAuditLogs from "./pages/admin/AuditLogs";
import TravelerDashboard from "./pages/traveler/Dashboard";
import AvailablePackages from "./pages/traveler/AvailablePackages";
import TripHistory from "./pages/traveler/TripHistory";
import TravelerAffidavit from "./pages/traveler/TravelerAffidavit";
import ShopperDashboard from "./pages/shopper/Dashboard";
import AvailableRequests from "./pages/shopper/AvailableRequests";
import MyRequests from "./pages/shopper/MyRequests";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";
import ProductsManagement from "./pages/admin/ProductsManagement";
import OrdersManagement from "./pages/admin/OrdersManagement";
import CustomerReferrals from "./pages/customer/Referrals";
import B2BReferrals from "./pages/b2b/Referrals";
import CustomerShoppingRequests from "./pages/customer/ShoppingRequests";
import ShopperVerification from "./pages/admin/ShopperVerification";
import KYCVerification from "./pages/admin/KYCVerification";
import ShippingCoverage from "./pages/ShippingCoverage";
import TrackOrder from "./pages/TrackOrder";
import OrderConfirmation from "./pages/OrderConfirmation";
import LoyaltyPoints from "./pages/customer/LoyaltyPoints";
import Profile from "./pages/customer/Profile";
import VIPBenefits from "./pages/customer/VIPBenefits";

const queryClient = new QueryClient();

const App = () => {
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />

        <BrowserRouter>
          <AuthProvider>
            <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
            
            <Routes>
            {/* Main routes */}
            <Route path="/landing" element={<Landing />} />
            <Route path="/" element={<Shop onCartOpen={() => setCartOpen(true)} />} />
            <Route path="/shop" element={<Shop onCartOpen={() => setCartOpen(true)} />} />
            <Route path="/dashboard" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            
            {/* E-commerce Routes */}
            <Route path="/product/:id" element={<ProductDetail onCartOpen={() => setCartOpen(true)} />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-confirmation" element={<OrderConfirmation />} />
            <Route path="/track-order" element={<TrackOrder />} />
            <Route path="/my-orders" element={
              <ProtectedRoute>
                <MyOrders />
              </ProtectedRoute>
            } />
            
            {/* Customer Routes */}
            <Route path="/new-prealert" element={
              <ProtectedRoute requiredRole="customer">
                <NewPrealert />
              </ProtectedRoute>
            } />
            <Route path="/package/:id" element={
              <ProtectedRoute>
                <PackageDetail />
              </ProtectedRoute>
            } />
            <Route path="/payment/:id" element={
              <ProtectedRoute requiredRole="customer">
                <Payment />
              </ProtectedRoute>
            } />
            <Route path="/customer/disputes" element={
              <ProtectedRoute requiredRole="customer">
                <Disputes />
              </ProtectedRoute>
            } />
            
            <Route path="/warehouse/consolidation" element={
              <ProtectedRoute requiredRole="warehouse">
                <Consolidation />
              </ProtectedRoute>
            } />
            <Route path="/warehouse/international-tracking" element={
              <ProtectedRoute requiredRole="warehouse">
                <InternationalTracking />
              </ProtectedRoute>
            } />
            <Route path="/warehouse/packages" element={
              <ProtectedRoute allowedRoles={['warehouse', 'admin']}>
                <PackageHistory />
              </ProtectedRoute>
            } />
            
            <Route path="/admin/tariffs" element={
              <ProtectedRoute requiredRole="admin">
                <TariffManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/b2b-rates" element={
              <ProtectedRoute requiredRole="admin">
                <B2BRatesManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/users" element={
              <ProtectedRoute requiredRole="admin">
                <UserManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/packages" element={
              <ProtectedRoute requiredRole="admin">
                <PackageHistory />
              </ProtectedRoute>
            } />
            <Route path="/admin/whatsapp" element={
              <ProtectedRoute requiredRole="admin">
                <WhatsAppSimulator />
              </ProtectedRoute>
            } />
            <Route path="/admin/whatsapp-history" element={
              <ProtectedRoute requiredRole="admin">
                <WhatsAppHistory />
              </ProtectedRoute>
            } />
            <Route path="/admin/disputes" element={
              <ProtectedRoute requiredRole="admin">
                <DisputeManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/reports" element={
              <ProtectedRoute requiredRole="admin">
                <AdminReports />
              </ProtectedRoute>
            } />
            <Route path="/admin/audit-logs" element={
              <ProtectedRoute requiredRole="admin">
                <AdminAuditLogs />
              </ProtectedRoute>
            } />
            <Route path="/admin/shopper-verification" element={
              <ProtectedRoute requiredRole="admin">
                <ShopperVerification />
              </ProtectedRoute>
            } />
            <Route path="/admin/kyc-verification" element={
              <ProtectedRoute requiredRole="admin">
                <KYCVerification />
              </ProtectedRoute>
            } />
            
            <Route path="/warehouse/inventory" element={
              <ProtectedRoute allowedRoles={['warehouse', 'admin']}>
                <WarehouseInventory />
              </ProtectedRoute>
            } />
            <Route path="/warehouse/incidents" element={
              <ProtectedRoute allowedRoles={['warehouse', 'admin']}>
                <WarehouseIncidents />
              </ProtectedRoute>
            } />
            
            <Route path="/b2b/bulk-upload" element={
              <ProtectedRoute requiredRole="b2b">
                <B2BBulkUpload />
              </ProtectedRoute>
            } />
            
            <Route path="/traveler" element={
              <ProtectedRoute>
                <TravelerDashboard />
              </ProtectedRoute>
            } />
            <Route path="/traveler/dashboard" element={
              <ProtectedRoute>
                <TravelerDashboard />
              </ProtectedRoute>
            } />
            <Route path="/traveler/available" element={
              <ProtectedRoute>
                <AvailablePackages />
              </ProtectedRoute>
            } />
            <Route path="/traveler/history" element={
              <ProtectedRoute>
                <TripHistory />
              </ProtectedRoute>
            } />
            <Route path="/traveler/affidavit" element={
              <ProtectedRoute>
                <TravelerAffidavit />
              </ProtectedRoute>
            } />
            
            <Route path="/shopper" element={
              <ProtectedRoute>
                <ShopperDashboard />
              </ProtectedRoute>
            } />
            <Route path="/shopper/dashboard" element={
              <ProtectedRoute>
                <ShopperDashboard />
              </ProtectedRoute>
            } />
            <Route path="/shopper/available" element={
              <ProtectedRoute>
                <AvailableRequests />
              </ProtectedRoute>
            } />
            <Route path="/shopper/my-requests" element={
              <ProtectedRoute>
                <MyRequests />
              </ProtectedRoute>
            } />
            
            {/* E-commerce Admin Routes */}
            <Route path="/admin/products" element={
              <ProtectedRoute allowedRoles={['admin', 'warehouse']}>
                <ProductsManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/orders" element={
              <ProtectedRoute allowedRoles={['admin', 'warehouse']}>
                <OrdersManagement />
              </ProtectedRoute>
            } />
            
            {/* Referrals Routes */}
            <Route path="/customer/referrals" element={
              <ProtectedRoute requiredRole="customer">
                <CustomerReferrals />
              </ProtectedRoute>
            } />
            <Route path="/b2b/referrals" element={
              <ProtectedRoute requiredRole="b2b">
                <B2BReferrals />
              </ProtectedRoute>
            } />

            {/* Shopping Requests Routes */}
            <Route path="/customer/shopping-requests" element={
              <ProtectedRoute requiredRole="customer">
                <CustomerShoppingRequests />
              </ProtectedRoute>
            } />
            
            {/* Loyalty Points Route */}
            <Route path="/customer/loyalty-points" element={
              <ProtectedRoute requiredRole="customer">
                <LoyaltyPoints />
              </ProtectedRoute>
            } />
            
            {/* Profile Route */}
            <Route path="/customer/profile" element={
              <ProtectedRoute requiredRole="customer">
                <Profile />
              </ProtectedRoute>
            } />
            
            {/* VIP Benefits Route */}
            <Route path="/customer/vip-benefits" element={
              <ProtectedRoute requiredRole="customer">
                <VIPBenefits />
              </ProtectedRoute>
            } />
            
            {/* Shipping Coverage */}
            <Route path="/shipping-coverage" element={<ShippingCoverage />} />
            
            {/* Track Order for Guests */}
            <Route path="/track-order" element={<TrackOrder />} />
            
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
