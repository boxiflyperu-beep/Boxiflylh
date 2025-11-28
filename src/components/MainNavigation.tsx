import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { 
  NavigationMenu, 
  NavigationMenuContent, 
  NavigationMenuItem, 
  NavigationMenuList, 
  NavigationMenuTrigger 
} from '@/components/ui/navigation-menu';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Menu, Package, Building2, Plane, ShoppingBag, ChevronRight, User, LogOut, ShoppingCart as ShoppingCartIcon } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useQuery } from '@tanstack/react-query';
import logoFull from '@/assets/logo-boxifly-full.png';

const services = [
  {
    title: 'Casillero',
    description: 'Tu dirección en Miami para compras online',
    icon: Package,
    path: '/cliente/dashboard'
  },
  {
    title: 'Aliado Comercial B2B',
    description: 'Soluciones corporativas y empresariales',
    icon: Building2,
    path: '/b2b/dashboard'
  },
  {
    title: 'Viajero',
    description: 'Envía paquetes con viajeros verificados',
    icon: Plane,
    path: '/traveler/dashboard'
  },
  {
    title: 'Personal Shopper',
    description: 'Compras asistidas en USA',
    icon: ShoppingBag,
    path: '/cliente/shopping-requests'
  }
];

export function MainNavigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Fetch user profile for avatar
  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from("profiles")
        .select("avatar_url, full_name")
        .eq("id", user.id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const getInitials = (name: string) => {
    return name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U";
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav 
      className={`border-b bg-white/95 backdrop-blur-md sticky top-0 z-50 transition-shadow duration-300 ${
        scrolled ? 'shadow-md' : ''
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo - Tamaños optimizados */}
          <button 
            onClick={() => navigate('/landing')} 
            className="flex items-center focus:outline-none hover:opacity-80 transition-opacity"
          >
            <img 
              src={logoFull} 
              alt="Boxifly" 
              className="w-20 md:w-28 h-auto object-contain"
              style={{ minWidth: '80px', maxWidth: '120px' }}
            />
          </button>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1 xl:gap-2">
            {/* Servicios Dropdown */}
            <NavigationMenu>
              <NavigationMenuList>
                <NavigationMenuItem>
                  <NavigationMenuTrigger className="text-sm font-medium hover:text-primary transition-colors h-10 px-4">
                    Servicios
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <div className="w-[400px] p-4 bg-white shadow-xl rounded-lg">
                      <div className="grid gap-3">
                        {services.map((service) => (
                          <button
                            key={service.path}
                            onClick={() => {
                              navigate(service.path);
                            }}
                            className="flex items-start gap-3 p-3 rounded-lg hover:bg-primary/5 transition-colors text-left group"
                          >
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                              <service.icon className="w-5 h-5 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-semibold text-sm text-foreground mb-0.5 group-hover:text-primary transition-colors">
                                {service.title}
                              </div>
                              <div className="text-xs text-muted-foreground leading-relaxed">
                                {service.description}
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </NavigationMenuContent>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>

            <Button 
              variant="ghost" 
              onClick={() => navigate('/shop')}
              className={`text-sm font-medium h-10 px-4 ${isActive('/shop') ? 'text-primary' : ''}`}
            >
              Tienda
            </Button>

            <Button 
              variant="ghost" 
              onClick={() => navigate('/calculator')}
              className={`text-sm font-medium h-10 px-4 ${isActive('/calculator') ? 'text-primary' : ''}`}
            >
              Cotizador
            </Button>

            <Button 
              variant="ghost" 
              onClick={() => navigate('/landing#contacto')}
              className="text-sm font-medium h-10 px-4"
            >
              Contacto
            </Button>

            <Button 
              variant="ghost" 
              onClick={() => navigate('/landing#faq')}
              className="text-sm font-medium h-10 px-4"
            >
              FAQ
            </Button>

            <div className="ml-2 flex items-center gap-2">
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center gap-2 h-10 px-3">
                      <Avatar className="h-8 w-8 border-2 border-primary/20">
                        {profile?.avatar_url && (
                          <AvatarImage src={profile.avatar_url} alt={profile.full_name || "Usuario"} />
                        )}
                        <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                          {getInitials(profile?.full_name || "Usuario")}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium hidden lg:inline">Mi Cuenta</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem onClick={() => navigate('/cliente/dashboard')}>
                      <User className="h-4 w-4 mr-2" />
                      Mi Cuenta
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/my-orders')}>
                      <ShoppingCartIcon className="h-4 w-4 mr-2" />
                      Mis Pedidos
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={signOut} className="text-destructive">
                      <LogOut className="h-4 w-4 mr-2" />
                      Cerrar Sesión
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button 
                  variant="outline" 
                  onClick={() => navigate('/auth')}
                  className="text-sm font-medium h-10 px-5"
                >
                  Iniciar Sesión
                </Button>
              )}
            </div>
          </div>

          {/* Mobile Menu */}
          <div className="lg:hidden">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="h-10 w-10">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[350px] p-0">
                <SheetHeader className="p-6 pb-4 border-b">
                  <SheetTitle>
                    <img src={logoFull} alt="Boxifly" className="h-8" />
                  </SheetTitle>
                </SheetHeader>
                
                <div className="flex flex-col h-[calc(100vh-80px)] overflow-y-auto">
                  {/* Servicios principales primero */}
                  <div className="p-4 space-y-2">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-2">
                      Servicios
                    </div>
                    <Accordion type="single" collapsible className="w-full">
                      <AccordionItem value="servicios" className="border-none">
                        <AccordionTrigger className="text-sm font-medium hover:no-underline py-3 px-2 hover:bg-muted/50 rounded-lg">
                          Ver todos los servicios
                        </AccordionTrigger>
                        <AccordionContent className="pb-0 pt-2">
                          <div className="space-y-1">
                            {services.map((service) => (
                              <button
                                key={service.path}
                                onClick={() => {
                                  navigate(service.path);
                                  setMobileOpen(false);
                                }}
                                className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-primary/5 transition-colors text-left"
                              >
                                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                                  <service.icon className="w-4 h-4 text-primary" />
                                </div>
                                <span className="text-sm font-medium">{service.title}</span>
                              </button>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>

                    <button
                      onClick={() => {
                        navigate('/calculator');
                        setMobileOpen(false);
                      }}
                      className={`w-full text-left px-2 py-3 text-sm font-medium rounded-lg hover:bg-muted/50 transition-colors ${
                        isActive('/calculator') ? 'text-primary bg-primary/5' : ''
                      }`}
                    >
                      Cotizador
                    </button>
                  </div>

                  {/* Secundarios en medio */}
                  <div className="px-4 py-2 space-y-2">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-2">
                      Compras
                    </div>
                    <button
                      onClick={() => {
                        navigate('/shop');
                        setMobileOpen(false);
                      }}
                      className={`w-full text-left px-2 py-3 text-sm font-medium rounded-lg hover:bg-muted/50 transition-colors ${
                        isActive('/shop') ? 'text-primary bg-primary/5' : ''
                      }`}
                    >
                      Tienda
                    </button>
                  </div>

                  {/* Información al final */}
                  <div className="mt-auto border-t p-4 space-y-2">
                    <button
                      onClick={() => {
                        navigate('/landing#contacto');
                        setMobileOpen(false);
                      }}
                      className="w-full text-left px-2 py-3 text-sm font-medium rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      Contacto
                    </button>
                    <button
                      onClick={() => {
                        navigate('/landing#faq');
                        setMobileOpen(false);
                      }}
                      className="w-full text-left px-2 py-3 text-sm font-medium rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      FAQ
                    </button>
                    
                    {user ? (
                      <>
                        <button
                          onClick={() => {
                            navigate('/cliente/dashboard');
                            setMobileOpen(false);
                          }}
                          className="w-full text-left px-2 py-3 text-sm font-medium rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <User className="h-4 w-4 inline mr-2" />
                          Mi Cuenta
                        </button>
                        <button
                          onClick={() => {
                            navigate('/my-orders');
                            setMobileOpen(false);
                          }}
                          className="w-full text-left px-2 py-3 text-sm font-medium rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <ShoppingCartIcon className="h-4 w-4 inline mr-2" />
                          Mis Pedidos
                        </button>
                        <Button 
                          onClick={() => {
                            signOut();
                            setMobileOpen(false);
                          }}
                          variant="destructive"
                          className="w-full mt-4"
                          size="lg"
                        >
                          <LogOut className="h-4 w-4 mr-2" />
                          Cerrar Sesión
                        </Button>
                      </>
                    ) : (
                      <Button 
                        onClick={() => {
                          navigate('/auth');
                          setMobileOpen(false);
                        }}
                        className="w-full mt-4"
                        size="lg"
                      >
                        Iniciar Sesión
                      </Button>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
