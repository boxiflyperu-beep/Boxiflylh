import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CreditCard, Truck, Shield, CheckCircle, Package, MapPin, Clock } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { CouponInput } from "@/components/CouponInput";
import { TrustBadges } from "@/components/TrustBadges";
import { useGuestCart } from "@/hooks/useGuestCart";
import { ShippingCoverageModal } from "@/components/ShippingCoverageModal";
import { useGeolocation } from "@/hooks/useGeolocation";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AddressMapPicker } from "@/components/AddressMapPicker";
import { Checkbox } from "@/components/ui/checkbox";

export default function Checkout() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { guestCart, clearGuestCart } = useGuestCart();
  const { getCurrentLocation, getDeliveryEstimate, city, loading: locationLoading } = useGeolocation();
  
  const [guestEmail, setGuestEmail] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [createAccount, setCreateAccount] = useState(false);
  const [shippingAddress, setShippingAddress] = useState("");
  const [shippingCity, setShippingCity] = useState("");
  const [shippingCoordinates, setShippingCoordinates] = useState<{ lat: number; lng: number } | null>(null);
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("yape");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState("");

  const deliveryEstimate = getDeliveryEstimate(shippingCity || city);

  // Handle location detection
  const handleDetectLocation = async () => {
    const location = await getCurrentLocation();
    if (location?.city) {
      setShippingCity(location.city);
    }
  };

  // Guest cart items
  const { data: guestCartItems, isLoading: isLoadingGuest } = useQuery({
    queryKey: ["guest-cart-checkout", guestCart],
    queryFn: async () => {
      if (guestCart.length === 0) return [];
      
      const productIds = guestCart.map(item => item.productId);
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
          )
        `)
        .in("id", productIds)
        .eq("is_active", true);

      if (error) throw error;
      
      return guestCart.map(cartItem => ({
        id: cartItem.productId,
        product_id: cartItem.productId,
        quantity: cartItem.quantity,
        products: data?.find(p => p.id === cartItem.productId),
      }));
    },
    enabled: !user && guestCart.length > 0,
  });

  // Authenticated cart items
  const { data: authCartItems, isLoading: isLoadingAuth } = useQuery({
    queryKey: ["cart", user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from("cart_items")
        .select(`
          *,
          products (
            id,
            name,
            price,
            stock,
            product_images (
              image_url,
              is_primary
            )
          )
        `)
        .eq("user_id", user.id);

      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const cartItems = user ? authCartItems : guestCartItems;
  const isLoading = user ? isLoadingAuth : isLoadingGuest;

  const createOrder = useMutation({
    mutationFn: async () => {
      if (!cartItems || cartItems.length === 0) return;

      const orderTotal = cartItems.reduce((sum, item) => {
        return sum + (Number(item.products?.price || 0) * item.quantity);
      }, 0);

      const finalTotal = orderTotal - couponDiscount;

      // For guest checkout, store order with guest info in notes
      const guestInfo = !user ? `\nPedido de invitado:\nNombre: ${guestName}\nEmail: ${guestEmail}\nTeléfono: ${guestPhone}` : "";
      const orderNotes = notes + guestInfo;

      // Create a guest user ID if no user (temporary solution)
      const userId = user?.id || `guest_${Date.now()}`;

      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          user_id: userId,
          total_amount: finalTotal,
          shipping_address: shippingAddress,
          shipping_city: shippingCity,
          notes: orderNotes,
          payment_method: paymentMethod,
          customer_email: user ? user.email : guestEmail,
          customer_phone: user ? null : guestPhone,
        })
        .select()
        .single();

      if (orderError) throw orderError;

      const orderItems = cartItems.map(item => ({
        order_id: order.id,
        product_id: item.products?.id || item.product_id,
        quantity: item.quantity,
        price: item.products?.price || 0,
      }));

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItems);

      if (itemsError) throw itemsError;

      // Clear cart
      if (user) {
        const { error: clearError } = await supabase
          .from("cart_items")
          .delete()
          .eq("user_id", user.id);
        if (clearError) throw clearError;
      } else {
        clearGuestCart();
      }

      // Create account if guest selected the option
      if (!user && createAccount && guestEmail && guestName) {
        try {
          const { error: signUpError } = await supabase.auth.signUp({
            email: guestEmail,
            password: `Boxifly${Date.now()}`, // Generate temporary password
            options: {
              data: {
                full_name: guestName,
                role: 'customer',
              },
              emailRedirectTo: `${window.location.origin}/`,
            }
          });
          
          if (signUpError) {
            console.error("Error creating account:", signUpError);
          }
        } catch (error) {
          console.error("Error during account creation:", error);
        }
      }

      return { order, accountCreated: !user && createAccount };
    },
    onSuccess: (data) => {
      toast({
        title: "¡Pedido creado exitosamente!",
        description: data?.accountCreated 
          ? "Tu pedido ha sido procesado. Revisa tu email para activar tu cuenta y establecer tu contraseña."
          : user 
          ? "Tu pedido ha sido procesado y está en camino" 
          : "Recibirás un email de confirmación con los detalles de tu pedido",
      });
      navigate(user ? "/my-orders" : "/shop");
    },
    onError: () => {
      toast({
        title: "Error al crear el pedido",
        description: "No se pudo procesar tu pedido. Intenta nuevamente",
        variant: "destructive",
      });
    },
  });

  const subtotal = cartItems?.reduce((sum, item) => {
    return sum + (Number(item.products?.price || 0) * item.quantity);
  }, 0) || 0;

  const total = subtotal - couponDiscount;
  const itemCount = cartItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  const handleCouponApplied = (discount: number, code: string) => {
    setCouponDiscount(discount);
    setAppliedCoupon(code);
  };

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-16 text-center">
            <Package className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
            <h2 className="text-3xl font-bold mb-3">Carrito vacío</h2>
            <p className="text-muted-foreground mb-8">
              No tienes productos en tu carrito para procesar
            </p>
            <Link to="/shop">
              <Button size="lg" className="w-full">Ir a la tienda</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded w-48" />
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="h-64 bg-muted rounded" />
                <div className="h-48 bg-muted rounded" />
              </div>
              <div className="h-96 bg-muted rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <Link to="/cart">
          <Button variant="ghost" className="mb-6 hover:bg-primary/10">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver al carrito
          </Button>
        </Link>

        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Finalizar Compra</h1>
          <p className="text-muted-foreground">
            Completa tus datos para procesar el pedido
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Guest Information */}
            {!user && (
              <Card className="shadow-lg">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Package className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl">Información personal</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        Compra como invitado sin crear una cuenta
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="guest-name" className="text-base">Nombre completo *</Label>
                      <Input
                        id="guest-name"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Juan Pérez"
                        required
                        className="mt-2"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="guest-email" className="text-base">Email *</Label>
                      <Input
                        id="guest-email"
                        type="email"
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        placeholder="tu@email.com"
                        required
                        className="mt-2"
                      />
                    </div>

                    <div>
                      <Label htmlFor="guest-phone" className="text-base">Teléfono *</Label>
                      <Input
                        id="guest-phone"
                        type="tel"
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        placeholder="+51 999 999 999"
                        required
                        className="mt-2"
                      />
                    </div>
                  </div>
                  
                  <Separator className="my-4" />
                  
                  <div className="flex items-start space-x-3 p-4 bg-primary/5 rounded-lg border border-primary/20">
                    <Checkbox 
                      id="create-account" 
                      checked={createAccount}
                      onCheckedChange={(checked) => setCreateAccount(checked as boolean)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <Label 
                        htmlFor="create-account" 
                        className="text-base font-semibold cursor-pointer"
                      >
                        Crear una cuenta con estos datos
                      </Label>
                      <p className="text-sm text-muted-foreground mt-1">
                        Crea tu cuenta automáticamente para rastrear tus pedidos y futuras compras. Recibirás un email para establecer tu contraseña.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Shipping Information */}
            <Card className="shadow-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Truck className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="text-2xl">Información de envío</CardTitle>
                  </div>
                  <ShippingCoverageModal variant="outline" className="hidden md:flex" />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Mobile coverage button */}
                <div className="md:hidden">
                  <ShippingCoverageModal variant="outline" className="w-full" />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Label htmlFor="address" className="text-base">Dirección completa *</Label>
                    <Input
                      id="address"
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="Av. Principal 123, Dpto 4B"
                      required
                      className="mt-2"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="city" className="text-base flex items-center justify-between">
                      Ciudad *
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleDetectLocation}
                        disabled={locationLoading}
                        className="h-auto py-1 text-xs"
                      >
                        <MapPin className="h-3 w-3 mr-1" />
                        {locationLoading ? "Detectando..." : "Detectar ubicación"}
                      </Button>
                    </Label>
                    <Input
                      id="city"
                      value={shippingCity}
                      onChange={(e) => setShippingCity(e.target.value)}
                      placeholder="Lima"
                      required
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label className="text-base">País</Label>
                    <Input value="Perú" disabled className="mt-2" />
                  </div>
                </div>

                {/* Delivery Estimate Alert */}
                {(shippingCity || city) && (
                  <Alert className="bg-primary/5 border-primary/20">
                    <Clock className="h-4 w-4 text-primary" />
                    <AlertDescription className="ml-2">
                      <div className="flex flex-col gap-1">
                        <span className="font-semibold">Tiempo de entrega estimado: {deliveryEstimate.days}</span>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {deliveryEstimate.expressAvailable && (
                            <Badge variant="secondary" className="text-xs">
                              Express disponible
                            </Badge>
                          )}
                          {deliveryEstimate.pickupAvailable && deliveryEstimate.nearestStore && (
                            <Badge variant="outline" className="text-xs">
                              Retiro en {deliveryEstimate.nearestStore}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </AlertDescription>
                  </Alert>
                )}

                {/* Interactive Address Map */}
                <div className="mt-6">
                  <AddressMapPicker
                    address={shippingAddress}
                    city={shippingCity}
                    onAddressChange={setShippingAddress}
                    onCityChange={setShippingCity}
                    onCoordinatesChange={(lat, lng) => setShippingCoordinates({ lat, lng })}
                  />
                </div>

                <div className="mt-4">
                  <Label htmlFor="notes" className="text-base">Notas adicionales (opcional)</Label>
                  <Textarea
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Referencias de entrega, horarios preferidos, etc."
                    className="mt-2"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card className="shadow-lg">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <CreditCard className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl">Método de pago</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      Selecciona tu forma de pago preferida
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3 p-4 border-2 rounded-lg hover:border-primary transition-colors cursor-pointer">
                      <RadioGroupItem value="yape" id="yape" />
                      <Label htmlFor="yape" className="flex-1 cursor-pointer">
                        <div className="font-semibold text-base">Yape</div>
                        <div className="text-sm text-muted-foreground">
                          Pago rápido y seguro con código QR
                        </div>
                      </Label>
                    </div>
                    
                    <div className="flex items-center space-x-3 p-4 border-2 rounded-lg hover:border-primary transition-colors cursor-pointer">
                      <RadioGroupItem value="plin" id="plin" />
                      <Label htmlFor="plin" className="flex-1 cursor-pointer">
                        <div className="font-semibold text-base">Plin</div>
                        <div className="text-sm text-muted-foreground">
                          Transferencia instantánea con QR
                        </div>
                      </Label>
                    </div>
                    
                    <div className="flex items-center space-x-3 p-4 border-2 rounded-lg hover:border-primary transition-colors cursor-pointer">
                      <RadioGroupItem value="transfer" id="transfer" />
                      <Label htmlFor="transfer" className="flex-1 cursor-pointer">
                        <div className="font-semibold text-base">Transferencia bancaria</div>
                        <div className="text-sm text-muted-foreground">
                          Interbank - Recibe instrucciones por correo
                        </div>
                      </Label>
                    </div>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Security Badge */}
            <div className="flex items-center justify-center gap-2 text-muted-foreground p-4 bg-muted/30 rounded-lg">
              <Shield className="h-5 w-5 text-primary" />
              <span className="text-sm">
                Tus datos están protegidos con encriptación de extremo a extremo
              </span>
            </div>
          </div>

          {/* Order Summary */}
          <div>
            <Card className="sticky top-4 shadow-xl">
              <CardHeader>
                <CardTitle className="text-2xl">Resumen del pedido</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4 max-h-64 overflow-y-auto">
                  {cartItems.map(item => {
                    const product = item.products;
                    const primaryImage = product?.product_images?.find((img: any) => img.is_primary);
                    
                    return (
                      <div key={item.id} className="flex gap-3 pb-4 border-b last:border-0">
                        <div className="relative w-16 h-16 rounded overflow-hidden shrink-0">
                          {primaryImage ? (
                            <img
                              src={primaryImage.image_url}
                              alt={product?.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-muted flex items-center justify-center">
                              <Package className="h-6 w-6 text-muted-foreground" />
                            </div>
                          )}
                          <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs">
                            {item.quantity}
                          </Badge>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm line-clamp-2 mb-1">
                            {product?.name}
                          </p>
                          <p className="text-sm font-bold text-primary">
                            S/ {(Number(product?.price || 0) * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                <Separator />
                
                {/* Coupon Input */}
                <CouponInput 
                  subtotal={subtotal}
                  onCouponApplied={handleCouponApplied}
                />
                
                <Separator />
                
                <div className="space-y-3">
                  <div className="flex justify-between text-base">
                    <span className="text-muted-foreground">
                      Subtotal ({itemCount} {itemCount === 1 ? "producto" : "productos"})
                    </span>
                    <span className="font-semibold">S/ {subtotal.toFixed(2)}</span>
                  </div>
                  
                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-base text-success">
                      <span>Descuento ({appliedCoupon})</span>
                      <span className="font-semibold">-S/ {couponDiscount.toFixed(2)}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between text-base">
                    <span className="text-muted-foreground">Envío nacional</span>
                    <Badge variant="secondary">Incluido</Badge>
                  </div>
                  <div className="flex justify-between text-base">
                    <span className="text-muted-foreground">Impuestos</span>
                    <span className="font-semibold">Incluido</span>
                  </div>
                  
                  <Separator className="my-4" />
                  
                  <div className="flex justify-between text-2xl">
                    <span className="font-bold">Total</span>
                    <span className="font-bold text-primary">S/ {total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <span>Envío desde USA incluido</span>
                  </div>
                  <div className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <span>Productos auténticos garantizados</span>
                  </div>
                  <div className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <span>30 días para devoluciones</span>
                  </div>
                </div>

                <Button 
                  size="lg"
                  className="w-full shadow-lg hover:shadow-xl h-14 text-lg"
                  onClick={() => createOrder.mutate()}
                  disabled={
                    !shippingAddress || 
                    !shippingCity || 
                    (!user && (!guestName || !guestEmail || !guestPhone)) ||
                    createOrder.isPending
                  }
                >
                  <CreditCard className="h-5 w-5 mr-2" />
                  {createOrder.isPending ? "Procesando..." : `Confirmar pedido - S/ ${total.toFixed(2)}`}
                </Button>
                
                <p className="text-xs text-center text-muted-foreground">
                  Al confirmar aceptas nuestros términos y condiciones
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
        
        {/* Trust Badges */}
        <div className="mt-12">
          <TrustBadges />
        </div>
      </div>
    </div>
  );
}