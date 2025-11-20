import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/lib/auth";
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
            <Route path="/new-prealert" element={<NewPrealert />} />
            <Route path="/package/:id" element={<PackageDetail />} />
            <Route path="/payment/:id" element={<Payment />} />
            <Route path="/warehouse/consolidation" element={<Consolidation />} />
            <Route path="/admin/tariffs" element={<TariffManagement />} />
            <Route path="/admin/b2b-rates" element={<B2BRatesManagement />} />
            <Route path="/admin/users" element={<UserManagement />} />
            <Route path="/admin/packages" element={<PackageHistory />} />
            <Route path="/admin/whatsapp" element={<WhatsAppSimulator />} />
            <Route path="/admin/whatsapp-history" element={<WhatsAppHistory />} />
            <Route path="/admin/disputes" element={<DisputeManagement />} />
            <Route path="/warehouse/packages" element={<PackageHistory />} />
            <Route path="/warehouse/international-tracking" element={<InternationalTracking />} />
            <Route path="/customer/disputes" element={<Disputes />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
