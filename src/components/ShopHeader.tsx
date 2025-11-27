import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Link, useNavigate } from "react-router-dom";
import { Search, ShoppingCart, User, Menu, X, Package, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Card } from "@/components/ui/card";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/lib/auth";
import logoFull from "@/assets/logo-boxifly-full.png";

interface ShopHeaderProps {
  onSearch?: (query: string) => void;
  onCategorySelect?: (categoryId: string) => void;
  categories?: Array<{ id: string; name: string }>;
  onCartOpen?: () => void;
}

export function ShopHeader({ onSearch, onCategorySelect, categories, onCartOpen }: ShopHeaderProps) {
  const navigate = useNavigate();
  const { cartCount } = useCart();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Search suggestions query
  const { data: searchSuggestions } = useQuery({
    queryKey: ["search-suggestions", searchQuery],
    queryFn: async () => {
      if (!searchQuery || searchQuery.length < 2) return [];
      
      const { data, error } = await supabase
        .from("products")
        .select(`
          id,
          name,
          price,
          stock,
          product_images (
            image_url,
            is_primary
          ),
          categories (
            name
          )
        `)
        .eq("is_active", true)
        .or(`name.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%`)
        .limit(6);

      if (error) throw error;
      return data;
    },
    enabled: searchQuery.length >= 2,
  });

  // Popular searches query
  const { data: popularProducts } = useQuery({
    queryKey: ["popular-products"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("id, name")
        .eq("is_active", true)
        .eq("featured", true)
        .limit(4);

      if (error) throw error;
      return data;
    },
  });

  // Handle click outside to close suggestions
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (onSearch) onSearch(value);
    setShowSuggestions(value.length >= 2);
  };

  const handleSuggestionClick = () => {
    setShowSuggestions(false);
    setSearchQuery("");
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b animate-fade-in">
      {/* Top Bar - Promoción */}
      <div className="bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 py-1.5 sm:py-2">
          <p className="text-center text-xs sm:text-sm font-medium truncate">
            🎉 Envío gratis en compras mayores a S/ 150 | 24/7 Atención al cliente
          </p>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/landing" className="flex items-center transition-transform hover:scale-105">
            <img src={logoFull} alt="Boxifly" className="h-12 md:h-16" />
          </Link>

          {/* Desktop Search Bar with Autocomplete */}
          <div className="hidden md:flex flex-1 max-w-xl mx-4" ref={searchRef}>
            <form onSubmit={handleSearchSubmit} className="w-full">
              <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
              <Input
                type="search"
                placeholder="Buscar productos, marcas, categorías..."
                className="pl-10 pr-4 w-full"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                onFocus={() => setShowSuggestions(searchQuery.length >= 2)}
              />
              {searchQuery && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-7 px-2 z-10"
                  onClick={() => {
                    setSearchQuery("");
                    if (onSearch) onSearch("");
                    setShowSuggestions(false);
                  }}
                >
                  <X className="h-3 w-3" />
                </Button>
              )}

              {/* Search Suggestions Dropdown */}
              {showSuggestions && (
                <Card className="absolute top-full left-0 right-0 mt-2 z-50 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200 max-h-96 overflow-y-auto">
                  {searchSuggestions && searchSuggestions.length > 0 ? (
                    <div className="p-2">
                      <p className="text-xs font-semibold text-muted-foreground px-3 py-2">
                        Resultados
                      </p>
                      {searchSuggestions.map((product) => {
                        const primaryImage = product.product_images?.find((img: any) => img.is_primary);
                        return (
                          <Link
                            key={product.id}
                            to={`/product/${product.id}`}
                            onClick={handleSuggestionClick}
                            className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors"
                          >
                            <div className="w-12 h-12 rounded overflow-hidden shrink-0 bg-muted">
                              {primaryImage ? (
                                <img
                                  src={primaryImage.image_url}
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Package className="h-5 w-5 text-muted-foreground" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium line-clamp-1">{product.name}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <p className="text-sm font-bold text-primary">
                                  S/ {Number(product.price).toFixed(2)}
                                </p>
                                {product.stock > 0 ? (
                                  <Badge variant="secondary" className="text-xs">
                                    {product.stock} disponibles
                                  </Badge>
                                ) : (
                                  <Badge variant="destructive" className="text-xs">
                                    Agotado
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  ) : searchQuery.length >= 2 ? (
                    <div className="p-6 text-center">
                      <Package className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm font-medium mb-1">No se encontraron resultados</p>
                      <p className="text-xs text-muted-foreground">
                        Intenta con otros términos de búsqueda
                      </p>
                    </div>
                  ) : null}

                  {/* Popular Products */}
                  {!searchQuery && popularProducts && popularProducts.length > 0 && (
                    <div className="p-2 border-t">
                      <div className="flex items-center gap-2 px-3 py-2">
                        <TrendingUp className="h-3 w-3 text-primary" />
                        <p className="text-xs font-semibold text-muted-foreground">
                          Búsquedas populares
                        </p>
                      </div>
                      {popularProducts.map((product) => (
                        <Link
                          key={product.id}
                          to={`/product/${product.id}`}
                          onClick={handleSuggestionClick}
                          className="block px-3 py-2 text-sm hover:bg-muted/50 rounded-lg transition-colors"
                        >
                          {product.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </Card>
              )}
            </div>
            </form>
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <Button variant="ghost" size="sm" onClick={() => navigate("/")}>
                <User className="h-4 w-4 mr-2" />
                Mi cuenta
              </Button>
            ) : (
              <Button variant="ghost" size="sm" onClick={() => navigate("/auth")}>
                <User className="h-4 w-4 mr-2" />
                Ingresar
              </Button>
            )}

            <Button
              variant="ghost"
              size="sm"
              className="relative"
              onClick={onCartOpen}
            >
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs animate-scale-in"
                >
                  {cartCount}
                </Badge>
              )}
            </Button>
          </div>

          {/* Mobile Menu */}
          <div className="flex md:hidden items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="relative"
              onClick={onCartOpen}
            >
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
                >
                  {cartCount}
                </Badge>
              )}
            </Button>

            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <div className="flex flex-col gap-4 mt-8">
                  {user ? (
                    <Button variant="outline" onClick={() => { navigate("/"); setMobileMenuOpen(false); }}>
                      <User className="h-4 w-4 mr-2" />
                      Mi cuenta
                    </Button>
                  ) : (
                    <Button variant="outline" onClick={() => { navigate("/auth"); setMobileMenuOpen(false); }}>
                      <User className="h-4 w-4 mr-2" />
                      Ingresar
                    </Button>
                  )}
                  <Separator />
                  <h3 className="font-semibold text-sm text-muted-foreground">Categorías</h3>
                  {categories?.map((category) => (
                    <Button
                      key={category.id}
                      variant="ghost"
                      className="justify-start"
                      onClick={() => {
                        if (onCategorySelect) onCategorySelect(category.id);
                        setMobileMenuOpen(false);
                      }}
                    >
                      {category.name}
                    </Button>
                  ))}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {/* Mobile Search */}
        <form onSubmit={handleSearchSubmit} className="md:hidden pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Buscar productos..."
              className="pl-10 pr-4 w-full"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>
        </form>
      </div>

      {/* Categories Bar */}
      {categories && categories.length > 0 && (
        <div className="border-t hidden md:block">
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-1 py-2 overflow-x-auto scrollbar-hide">
              <Button
                variant="ghost"
                size="sm"
                className="whitespace-nowrap"
                onClick={() => onCategorySelect && onCategorySelect("all")}
              >
                Todas las categorías
              </Button>
              {categories.slice(0, 6).map((category) => (
                <Button
                  key={category.id}
                  variant="ghost"
                  size="sm"
                  className="whitespace-nowrap"
                  onClick={() => onCategorySelect && onCategorySelect(category.id)}
                >
                  {category.name}
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
