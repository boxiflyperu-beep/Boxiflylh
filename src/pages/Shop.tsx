import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShoppingCart, Package, Star, TrendingUp } from "lucide-react";
import { TrustBadges } from "@/components/TrustBadges";
import { NewsletterPopup } from "@/components/NewsletterPopup";
import { ChatWidget } from "@/components/ChatWidget";
import { GuaranteeSection } from "@/components/GuaranteeSection";
import { useCart } from "@/hooks/useCart";
import { ShopHeader } from "@/components/ShopHeader";

interface ShopProps {
  onCartOpen?: () => void;
}

export default function Shop({ onCartOpen }: ShopProps) {
  const { addToCart } = useCart();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .eq("is_active", true)
        .order("name");
      if (error) throw error;
      return data;
    },
  });

  const { data: products, isLoading } = useQuery({
    queryKey: ["products", selectedCategory, sortBy],
    queryFn: async () => {
      let query = supabase
        .from("products")
        .select(`
          *,
          product_images (
            id,
            image_url,
            is_primary,
            display_order
          ),
          categories (
            name
          )
        `)
        .eq("is_active", true);

      if (selectedCategory !== "all") {
        query = query.eq("category_id", selectedCategory);
      }

      // Sorting
      if (sortBy === "newest") {
        query = query.order("created_at", { ascending: false });
      } else if (sortBy === "price-low") {
        query = query.order("price", { ascending: true });
      } else if (sortBy === "price-high") {
        query = query.order("price", { ascending: false });
      } else if (sortBy === "featured") {
        query = query.eq("featured", true).order("created_at", { ascending: false });
      }

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  const filteredProducts = products?.filter(product => 
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddToCart = async (productId: string) => {
    await addToCart.mutateAsync({ productId, quantity: 1 });
    
    // Abrir carrito automáticamente con animación suave
    setTimeout(() => {
      if (onCartOpen) {
        onCartOpen();
      }
    }, 300);
  };

  const featuredProducts = products?.filter(p => p.featured).slice(0, 4);

  return (
    <>
      <NewsletterPopup />
      <ChatWidget />
      
      {/* Header with Search and Categories */}
      <ShopHeader
        onSearch={setSearchQuery}
        onCategorySelect={setSelectedCategory}
        categories={categories}
        onCartOpen={onCartOpen}
      />
      
      <div className="min-h-screen bg-gradient-to-b from-background to-background/95">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-background border-b animate-fade-in">
          <div className="container mx-auto px-4 py-8 md:py-12">
            <div className="max-w-3xl">
              <Badge variant="secondary" className="mb-3 gap-2 animate-bounce-subtle">
                <TrendingUp className="h-3 w-3" />
                Tienda Oficial Boxifly
              </Badge>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-3 animate-slide-up">
                Descubre productos exclusivos
              </h1>
              <p className="text-base md:text-lg text-muted-foreground mb-4 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                Productos en stock en Perú con entrega a todo el país
              </p>
            </div>
          </div>
          
          {/* Trust Badges */}
          <div className="container mx-auto px-4 pb-6">
            <TrustBadges />
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          {/* Featured Products */}
          {featuredProducts && featuredProducts.length > 0 && (
            <div className="mb-12 animate-fade-in">
              <div className="flex items-center gap-2 mb-6">
                <Star className="h-5 md:h-6 w-5 md:w-6 text-primary fill-primary animate-pulse-ring" />
                <h2 className="text-2xl md:text-3xl font-bold">Productos Destacados</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {featuredProducts.map((product, index) => {
                  const primaryImage = product.product_images?.find((img: any) => img.is_primary)?.image_url;
                  const allImages = product.product_images?.sort((a: any, b: any) => a.display_order - b.display_order) || [];
                  
                  return (
                    <Card 
                      key={product.id} 
                      className="group overflow-hidden hover:shadow-2xl transition-all duration-300 border-primary/20 hover-lift animate-slide-up"
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      <CardHeader className="p-0 relative overflow-hidden">
                        <Badge className="absolute top-2 left-2 z-10 bg-primary/90 backdrop-blur-sm animate-bounce-subtle">
                          Destacado
                        </Badge>
                        <Link to={`/product/${product.id}`}>
                          <div className="relative h-48 sm:h-56 overflow-hidden">
                            {primaryImage ? (
                              <>
                                <img
                                  src={primaryImage}
                                  alt={product.name}
                                  loading="lazy"
                                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                />
                                {allImages[1] && (
                                  <img
                                    src={allImages[1].image_url}
                                    alt={product.name}
                                    loading="lazy"
                                    className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                                  />
                                )}
                              </>
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-primary/5 to-primary/10 flex items-center justify-center">
                                <Package className="h-12 md:h-16 w-12 md:w-16 text-muted-foreground" />
                              </div>
                            )}
                          </div>
                        </Link>
                      </CardHeader>
                      <CardContent className="p-4">
                        <Link to={`/product/${product.id}`}>
                          <h3 className="font-bold text-lg mb-2 group-hover:text-primary transition-colors line-clamp-2">
                            {product.name}
                          </h3>
                        </Link>
                        {product.categories && (
                          <Badge variant="outline" className="mb-2 text-xs">
                            {product.categories.name}
                          </Badge>
                        )}
                        <div className="flex items-center justify-between">
                          <p className="text-2xl font-bold text-primary">
                            S/ {Number(product.price).toFixed(2)}
                          </p>
                          {product.stock > 0 && (
                            <div>
                              {product.stock <= 5 ? (
                                <Badge variant="destructive" className="text-xs animate-pulse">
                                  ⚠️ {product.stock === 1 ? "Última" : `Últimas ${product.stock}`}
                                </Badge>
                              ) : product.stock <= 10 ? (
                                <Badge variant="secondary" className="text-xs bg-orange-500/10 text-orange-700 border-orange-200">
                                  🔥 {product.stock} disponibles
                                </Badge>
                              ) : (
                                <span className="text-xs text-muted-foreground">
                                  {product.stock} disponibles
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </CardContent>
                      <CardFooter className="p-4 pt-0">
                        <Button
                          className="w-full shadow-md hover:shadow-lg transition-all"
                          onClick={() => handleAddToCart(product.id)}
                          disabled={product.stock === 0}
                        >
                          <ShoppingCart className="h-4 w-4 mr-2" />
                          {product.stock === 0 ? "Agotado" : "Agregar"}
                        </Button>
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {/* Filters */}
          <div className="mb-8 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl md:text-3xl font-bold">Todos los Productos</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Todas las categorías" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas las categorías</SelectItem>
                  {categories?.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue placeholder="Ordenar por" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Más recientes</SelectItem>
                  <SelectItem value="featured">Destacados</SelectItem>
                  <SelectItem value="price-low">Precio: Menor a Mayor</SelectItem>
                  <SelectItem value="price-high">Precio: Mayor a Menor</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Products Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {[...Array(8)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader className="p-0">
                    <div className="h-48 sm:h-56 skeleton rounded-t" />
                  </CardHeader>
                  <CardContent className="p-4">
                    <div className="h-4 skeleton mb-2" />
                    <div className="h-4 skeleton w-2/3" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredProducts?.length === 0 ? (
            <Card className="animate-scale-in">
              <CardContent className="flex flex-col items-center justify-center py-12 md:py-16">
                <Package className="h-12 md:h-16 w-12 md:w-16 text-muted-foreground mb-4 animate-bounce-subtle" />
                <h3 className="text-lg md:text-xl font-semibold mb-2">No se encontraron productos</h3>
                <p className="text-sm md:text-base text-muted-foreground mb-4 text-center px-4">
                  Intenta con otros filtros o términos de búsqueda
                </p>
                <Button variant="outline" onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                }} className="hover-lift">
                  Limpiar filtros
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {filteredProducts?.map((product, index) => {
                const primaryImage = product.product_images?.find((img: any) => img.is_primary)?.image_url;
                const allImages = product.product_images?.sort((a: any, b: any) => a.display_order - b.display_order) || [];
                
                return (
                  <Card 
                    key={product.id} 
                    className="group overflow-hidden hover:shadow-xl transition-all duration-300 hover-lift animate-slide-up"
                    style={{ animationDelay: `${(index % 8) * 0.05}s` }}
                  >
                    <CardHeader className="p-0 relative overflow-hidden">
                      {product.featured && (
                        <Badge className="absolute top-2 left-2 z-10 bg-primary/90 backdrop-blur-sm animate-bounce-subtle">
                          Destacado
                        </Badge>
                      )}
                      {product.stock === 0 && (
                        <Badge variant="destructive" className="absolute top-2 right-2 z-10 animate-fade-in">
                          Agotado
                        </Badge>
                      )}
                      <Link to={`/product/${product.id}`}>
                        <div className="relative h-48 sm:h-56 overflow-hidden">
                          {primaryImage ? (
                            <>
                              <img
                                src={primaryImage}
                                alt={product.name}
                                loading="lazy"
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                              />
                              {allImages[1] && (
                                <img
                                  src={allImages[1].image_url}
                                  alt={product.name}
                                  loading="lazy"
                                  className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                                />
                              )}
                            </>
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center">
                              <Package className="h-12 md:h-16 w-12 md:w-16 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                      </Link>
                    </CardHeader>
                    <CardContent className="p-4">
                      <Link to={`/product/${product.id}`}>
                        <h3 className="font-bold text-lg mb-2 group-hover:text-primary transition-colors line-clamp-2">
                          {product.name}
                        </h3>
                      </Link>
                      {product.categories && (
                        <Badge variant="outline" className="mb-2 text-xs">
                          {product.categories.name}
                        </Badge>
                      )}
                       <div className="flex items-center justify-between">
                         <p className="text-2xl font-bold text-primary">
                           S/ {Number(product.price).toFixed(2)}
                         </p>
                         {product.stock > 0 && (
                           <div>
                             {product.stock <= 5 ? (
                               <Badge variant="destructive" className="text-xs animate-pulse">
                                 ⚠️ {product.stock === 1 ? "Última" : `Últimas ${product.stock}`}
                               </Badge>
                             ) : product.stock <= 10 ? (
                               <Badge variant="secondary" className="text-xs bg-orange-500/10 text-orange-700 border-orange-200">
                                 🔥 {product.stock} disponibles
                               </Badge>
                             ) : (
                               <span className="text-xs text-muted-foreground">
                                 {product.stock} disponibles
                               </span>
                             )}
                           </div>
                         )}
                       </div>
                    </CardContent>
                    <CardFooter className="p-4 pt-0">
                      <Button
                        className="w-full shadow-md hover:shadow-lg transition-all hover-lift"
                        onClick={() => handleAddToCart(product.id)}
                        disabled={product.stock === 0}
                      >
                        <ShoppingCart className="h-4 w-4 mr-2" />
                        {product.stock === 0 ? "Agotado" : "Agregar al Carrito"}
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
        
        {/* Guarantee Section */}
        <GuaranteeSection />
      </div>
    </>
  );
}
