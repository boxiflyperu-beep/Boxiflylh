import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, ShoppingCart, Package, Plus, Minus, Truck, Shield, RotateCcw, Star } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { ProductVariantSelector } from "@/components/ProductVariantSelector";
import { ChatWidget } from "@/components/ChatWidget";
import { ProductReviewForm } from "@/components/ProductReviewForm";
import { ProductReviews } from "@/components/ProductReviews";
import { useGuestCart } from "@/hooks/useGuestCart";

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const { addToGuestCart } = useGuestCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);
  const [priceModifier, setPriceModifier] = useState(0);

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", id],
    queryFn: async () => {
      const { data, error } = await supabase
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
        .eq("id", id)
        .eq("is_active", true)
        .single();

      if (error) throw error;
      
      const primary = data.product_images?.find((img: any) => img.is_primary);
      if (primary && !selectedImage) {
        setSelectedImage(primary.image_url);
      }
      
      return data;
    },
    enabled: !!id,
  });

  const { data: relatedProducts } = useQuery({
    queryKey: ["related-products", product?.category_id, id],
    queryFn: async () => {
      if (!product?.category_id) return [];
      
      const { data, error } = await supabase
        .from("products")
        .select(`
          *,
          product_images (
            image_url,
            is_primary
          )
        `)
        .eq("category_id", product.category_id)
        .eq("is_active", true)
        .neq("id", id)
        .limit(4);

      if (error) throw error;
      return data;
    },
    enabled: !!product?.category_id && !!id,
  });

  const addToCart = async () => {
    if (!user) {
      // Guest checkout - add to localStorage
      addToGuestCart(id!, quantity);
      toast({
        title: "¡Agregado al carrito!",
        description: `${quantity} unidad(es) de ${product?.name}`,
      });
      setQuantity(1);
      return;
    }

    // Authenticated user - add to database
    const { error } = await supabase
      .from("cart_items")
      .upsert({
        user_id: user.id,
        product_id: id!,
        quantity: quantity,
      }, {
        onConflict: "user_id,product_id",
      });

    if (error) {
      toast({
        title: "Error",
        description: "No se pudo agregar al carrito",
        variant: "destructive",
      });
    } else {
      toast({
        title: "¡Agregado al carrito!",
        description: `${quantity} unidad(es) de ${product?.name}`,
      });
      setQuantity(1);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-muted rounded w-32 mb-8" />
            <div className="grid lg:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="h-[500px] bg-muted rounded-lg" />
                <div className="grid grid-cols-4 gap-2">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-24 bg-muted rounded" />
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <div className="h-8 bg-muted rounded" />
                <div className="h-12 bg-muted rounded w-2/3" />
                <div className="h-32 bg-muted rounded" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="p-16 text-center">
            <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-3xl font-bold mb-4">Producto no encontrado</h2>
            <p className="text-muted-foreground mb-6">
              El producto que buscas no existe o no está disponible
            </p>
            <Link to="/shop">
              <Button size="lg">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Volver a la tienda
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const images = product.product_images?.sort((a: any, b: any) => a.display_order - b.display_order) || [];
  const finalPrice = Number(product.price) + priceModifier;

  const handleVariantSelect = (variantId: string | null, modifier: number) => {
    setSelectedVariant(variantId);
    setPriceModifier(modifier);
  };

  return (
    <>
      <ChatWidget />
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
        <Link to="/shop">
          <Button variant="ghost" className="mb-6 hover:bg-primary/10">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver a la tienda
          </Button>
        </Link>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Image Gallery */}
          <div className="space-y-4">
            <Card className="overflow-hidden shadow-xl">
              <div className="relative aspect-square bg-gradient-to-br from-muted/50 to-muted">
                {selectedImage || images[0] ? (
                  <img
                    src={selectedImage || images[0]?.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package className="h-32 w-32 text-muted-foreground" />
                  </div>
                )}
                {product.featured && (
                  <Badge className="absolute top-4 left-4 bg-primary/90 backdrop-blur-sm">
                    <Star className="h-3 w-3 mr-1 fill-current" />
                    Destacado
                  </Badge>
                )}
              </div>
            </Card>
            
            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {images.map((img: any) => (
                  <Card
                    key={img.id}
                    className={`cursor-pointer overflow-hidden transition-all hover:ring-2 hover:ring-primary ${
                      selectedImage === img.image_url ? "ring-2 ring-primary shadow-lg" : "ring-1 ring-border"
                    }`}
                    onClick={() => setSelectedImage(img.image_url)}
                  >
                    <div className="aspect-square">
                      <img
                        src={img.image_url}
                        alt={`${product.name} - Vista ${img.display_order + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {product.categories && (
              <Badge variant="secondary" className="text-sm">
                {product.categories.name}
              </Badge>
            )}
            
            <div>
              <h1 className="text-4xl font-bold text-foreground mb-3">{product.name}</h1>
              {product.sku && (
                <p className="text-sm text-muted-foreground">SKU: {product.sku}</p>
              )}
            </div>
            
            <div className="flex items-baseline gap-3">
              <p className="text-4xl font-bold text-primary">
                S/ {finalPrice.toFixed(2)}
              </p>
              {priceModifier > 0 && (
                <span className="text-sm text-muted-foreground line-through">
                  S/ {Number(product.price).toFixed(2)}
                </span>
              )}
              {product.stock > 0 && (
                <span className="text-sm text-muted-foreground">
                  + Envío incluido
                </span>
              )}
            </div>

            <Separator />

            {/* Product Variants */}
            <ProductVariantSelector 
              productId={product.id}
              onVariantSelect={handleVariantSelect}
            />

            <Separator />

            {product.description && (
              <div>
                <h3 className="font-semibold text-lg mb-3">Descripción</h3>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>
            )}

            <Separator />

            {/* Purchase Section */}
            <div className="space-y-6">
              {product.stock > 0 ? (
                <>
                  <div className="flex items-center gap-6">
                    <div>
                      <label className="text-sm font-semibold mb-2 block">Cantidad</label>
                      <div className="flex items-center gap-3">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-12 w-12"
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        >
                          <Minus className="h-5 w-5" />
                        </Button>
                        <span className="w-16 text-center text-2xl font-semibold">{quantity}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-12 w-12"
                          onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                        >
                          <Plus className="h-5 w-5" />
                        </Button>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-semibold mb-2 block">Stock disponible</label>
                      <Badge variant="outline" className="text-base px-4 py-2">
                        {product.stock} unidades
                      </Badge>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button size="lg" className="flex-1 h-14 text-lg shadow-lg hover:shadow-xl" onClick={addToCart}>
                      <ShoppingCart className="h-5 w-5 mr-2" />
                      Agregar al Carrito
                    </Button>
                  </div>
                </>
              ) : (
                <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-6 text-center">
                  <Badge variant="destructive" className="text-lg py-2 px-6 mb-3">
                    Producto Agotado
                  </Badge>
                  <p className="text-muted-foreground">
                    Este producto no está disponible actualmente
                  </p>
                </div>
              )}
            </div>

            <Separator />

            {/* Benefits */}
            <div className="grid grid-cols-1 gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Truck className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold">Envío internacional incluido</h4>
                  <p className="text-sm text-muted-foreground">
                    Desde USA hasta tu puerta en Perú
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Shield className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold">Compra protegida</h4>
                  <p className="text-sm text-muted-foreground">
                    Garantía de producto auténtico
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <RotateCcw className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold">Devoluciones fáciles</h4>
                  <p className="text-sm text-muted-foreground">
                    30 días para cambios y devoluciones
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-20">
          <h2 className="text-3xl font-bold mb-8">Reseñas de Clientes</h2>
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <ProductReviews productId={product.id} />
            </div>
            <div>
              <ProductReviewForm productId={product.id} />
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts && relatedProducts.length > 0 && (
          <div className="mt-20">
            <h2 className="text-3xl font-bold mb-8">Productos Relacionados</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((relatedProduct) => {
                const primaryImage = relatedProduct.product_images?.find((img: any) => img.is_primary)?.image_url;
                
                return (
                  <Card key={relatedProduct.id} className="group overflow-hidden hover:shadow-xl transition-all">
                    <Link to={`/product/${relatedProduct.id}`}>
                      <div className="aspect-square overflow-hidden">
                        {primaryImage ? (
                          <img
                            src={primaryImage}
                            alt={relatedProduct.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full bg-muted flex items-center justify-center">
                            <Package className="h-12 w-12 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                    </Link>
                    <CardContent className="p-4">
                      <Link to={`/product/${relatedProduct.id}`}>
                        <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors line-clamp-2">
                          {relatedProduct.name}
                        </h3>
                      </Link>
                      <p className="text-xl font-bold text-primary">
                        S/ {Number(relatedProduct.price).toFixed(2)}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
    </>
  );
}