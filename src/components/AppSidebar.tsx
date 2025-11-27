import { useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  FileText,
  DollarSign,
  MessageSquare,
  Users,
  Settings,
  ShoppingBag,
  Gift,
  Warehouse,
  AlertCircle,
  FileBarChart,
  ShieldAlert,
  ShoppingCart,
  UserCheck,
  Plane,
  MapPin,
  User,
  ImagePlus
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import logoIcon from "@/assets/logo-boxifly-icon.png";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

interface AppSidebarProps {
  userRole: string;
}

export function AppSidebar({ userRole }: AppSidebarProps) {
  const { state } = useSidebar();
  const location = useLocation();
  const navigate = useNavigate();
  const isCollapsed = state === 'collapsed';

  const getMenuItems = () => {
    switch (userRole) {
      case 'customer':
        return [
          { title: "Dashboard", url: "/", icon: LayoutDashboard },
          { title: "Nueva Pre-alerta", url: "/new-prealert", icon: FileText },
          { title: "Mis Paquetes", url: "/", icon: Package },
          { title: "Disputas", url: "/customer/disputes", icon: AlertCircle },
          { title: "Shopping Requests", url: "/customer/shopping-requests", icon: ShoppingCart },
          { title: "Referidos", url: "/customer/referrals", icon: Gift },
          { title: "Mis Puntos", url: "/customer/loyalty-points", icon: Gift },
          { title: "Beneficios VIP", url: "/customer/vip-benefits", icon: Gift },
          { title: "Mi Perfil", url: "/customer/profile", icon: User },
          { title: "Tienda", url: "/shop", icon: ShoppingBag },
          { title: "Mis Pedidos", url: "/my-orders", icon: ShoppingCart },
        ];
      case 'b2b':
        return [
          { title: "Dashboard", url: "/", icon: LayoutDashboard },
          { title: "Carga Masiva", url: "/b2b/bulk-upload", icon: Package },
          { title: "Referidos", url: "/b2b/referrals", icon: Gift },
        ];
      case 'warehouse':
        return [
          { title: "Dashboard", url: "/", icon: LayoutDashboard },
          { title: "Consolidación", url: "/warehouse/consolidation", icon: Package },
          { title: "Tracking Internacional", url: "/warehouse/international-tracking", icon: Plane },
          { title: "Inventario", url: "/warehouse/inventory", icon: Warehouse },
          { title: "Incidencias", url: "/warehouse/incidents", icon: AlertCircle },
          { title: "Historial", url: "/warehouse/packages", icon: FileText },
        ];
      case 'admin':
        return [
          { title: "Dashboard", url: "/", icon: LayoutDashboard },
          { title: "Usuarios", url: "/admin/users", icon: Users },
          { title: "Paquetes", url: "/admin/packages", icon: Package },
          { title: "Tarifas", url: "/admin/tariffs", icon: DollarSign },
          { title: "Tarifas B2B", url: "/admin/b2b-rates", icon: DollarSign },
          { title: "Disputas", url: "/admin/disputes", icon: AlertCircle },
          { title: "WhatsApp", url: "/admin/whatsapp", icon: MessageSquare },
          { title: "Historial WA", url: "/admin/whatsapp-history", icon: MessageSquare },
          { title: "Productos", url: "/admin/products", icon: ShoppingBag },
          { title: "Pedidos", url: "/admin/orders", icon: ShoppingCart },
          { title: "Verificación KYC", url: "/admin/kyc-verification", icon: UserCheck },
          { title: "Analytics Fidelidad", url: "/admin/loyalty-analytics", icon: FileBarChart },
          { title: "Generar Fotos Perfil", url: "/admin/generate-profile-images", icon: ImagePlus },
          { title: "Reportes", url: "/admin/reports", icon: FileBarChart },
          { title: "Auditoría", url: "/admin/audit-logs", icon: ShieldAlert },
        ];
      case 'traveler':
        return [
          { title: "Dashboard", url: "/traveler/dashboard", icon: LayoutDashboard },
          { title: "Paquetes Disponibles", url: "/traveler/available", icon: Package },
          { title: "Historial", url: "/traveler/history", icon: FileText },
          { title: "Declaración Jurada", url: "/traveler/affidavit", icon: FileBarChart },
        ];
      case 'shopper':
        return [
          { title: "Dashboard", url: "/shopper/dashboard", icon: LayoutDashboard },
          { title: "Solicitudes Disponibles", url: "/shopper/available", icon: ShoppingCart },
          { title: "Mis Solicitudes", url: "/shopper/my-requests", icon: FileText },
        ];
      default:
        return [];
    }
  };

  const menuItems = getMenuItems();

  return (
    <Sidebar
      className={`border-r transition-all duration-300`}
      collapsible="icon"
    >
      <SidebarContent>
        {/* Logo */}
        <div className="p-4 border-b flex items-center justify-center">
          <button 
            onClick={() => navigate('/landing')}
            className="transition-all duration-300 hover:scale-105 cursor-pointer"
          >
            <img 
              src={logoIcon} 
              alt="Boxifly" 
              className={`transition-all duration-300 ${isCollapsed ? "h-10 w-10" : "h-14 w-14"}`} 
            />
          </button>
        </div>

        {/* Navigation Menu */}
        <SidebarGroup className="flex-1">
          <SidebarGroupLabel className={isCollapsed ? "sr-only" : ""}>
            Navegación
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => {
                const isActive = location.pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink
                        to={item.url}
                        end
                        className="hover:bg-muted/50 transition-colors"
                        activeClassName="bg-primary/10 text-primary font-medium border-l-4 border-primary"
                      >
                        <item.icon className="h-5 w-5 flex-shrink-0" />
                        {!isCollapsed && <span>{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
