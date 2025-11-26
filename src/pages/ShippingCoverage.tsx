import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Package, Truck, Clock, MapPin } from "lucide-react";
import { ShippingCoverageMap } from "@/components/ShippingCoverageMap";
import { Card, CardContent } from "@/components/ui/card";

export default function ShippingCoverage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <Link to="/shop">
          <Button variant="ghost" className="mb-6 hover:bg-primary/10">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver a la tienda
          </Button>
        </Link>

        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-3">Cobertura de Envíos</h1>
          <p className="text-xl text-muted-foreground">
            Encuentra nuestros almacenes y conoce las zonas de cobertura en todo el Perú
          </p>
        </div>

        {/* Benefits Cards */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Truck className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold mb-1">Envío a todo Perú</h3>
                  <p className="text-sm text-muted-foreground">
                    Cobertura nacional completa
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-success/5 to-success/10 border-success/20">
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-success/10 rounded-lg">
                  <Clock className="h-5 w-5 text-success" />
                </div>
                <div>
                  <h3 className="font-bold mb-1">24-48h Lima</h3>
                  <p className="text-sm text-muted-foreground">
                    Entrega rápida en Lima
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-secondary/5 to-secondary/10 border-secondary/20">
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-secondary/10 rounded-lg">
                  <Package className="h-5 w-5 text-secondary" />
                </div>
                <div>
                  <h3 className="font-bold mb-1">Retiro en tienda</h3>
                  <p className="text-sm text-muted-foreground">
                    Gratis en nuestros locales
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <MapPin className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold mb-1">4 Almacenes</h3>
                  <p className="text-sm text-muted-foreground">
                    En ciudades principales
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Map Component */}
        <ShippingCoverageMap />

        {/* Additional Info */}
        <div className="mt-8 grid md:grid-cols-2 gap-6">
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Truck className="h-5 w-5 text-primary" />
                Tiempos de entrega estimados
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center pb-2 border-b">
                  <span className="text-sm font-medium">Lima Metropolitana</span>
                  <span className="text-sm text-muted-foreground">24-48 horas</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b">
                  <span className="text-sm font-medium">Arequipa, Trujillo, Cusco</span>
                  <span className="text-sm text-muted-foreground">2-3 días</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b">
                  <span className="text-sm font-medium">Otras ciudades principales</span>
                  <span className="text-sm text-muted-foreground">3-5 días</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Zonas rurales</span>
                  <span className="text-sm text-muted-foreground">5-7 días</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                Modalidades de entrega
              </h3>
              <div className="space-y-4">
                <div>
                  <div className="font-semibold mb-1">Envío a domicilio</div>
                  <p className="text-sm text-muted-foreground">
                    Recibe tu pedido directamente en la puerta de tu casa. Costo según zona.
                  </p>
                </div>
                <div>
                  <div className="font-semibold mb-1">Retiro en tienda</div>
                  <p className="text-sm text-muted-foreground">
                    Retira gratis en cualquiera de nuestros 4 almacenes. Disponible en 24h.
                  </p>
                </div>
                <div>
                  <div className="font-semibold mb-1">Delivery express</div>
                  <p className="text-sm text-muted-foreground">
                    En Lima, recibe tu pedido el mismo día (pedidos antes de las 2pm).
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
