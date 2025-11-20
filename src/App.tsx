import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/lib/auth";
import ProtectedRoute from "@/components/ProtectedRoute";
import Index from "./pages/Index";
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

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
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
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
