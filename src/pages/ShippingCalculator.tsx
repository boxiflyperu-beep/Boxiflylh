import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Mail, Calculator, Package, Truck, AlertCircle, Loader2, Building2, Shield } from "lucide-react";
import { calculatePackageTariff } from "@/lib/tariffCalculator";
import { TARIFF_CONFIG } from "@/lib/tariffConfig";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const ShippingCalculator = () => {
  const [weight, setWeight] = useState("");
  const [declaredValue, setDeclaredValue] = useState("");
  const [includeGuarantee, setIncludeGuarantee] = useState(true);
  const [deliveryType, setDeliveryType] = useState<"pickup" | "delivery">("delivery");
  const [city, setCity] = useState("");
  const [email, setEmail] = useState("");
  const [isCalculating, setIsCalculating] = useState(false);
  const [showHighValueModal, setShowHighValueModal] = useState(false);

  const [results, setResults] = useState<any>(null);

  // Calcular en tiempo real
  useEffect(() => {
    if (weight && declaredValue) {
      const weightNum = parseFloat(weight);
      const valueNum = parseFloat(declaredValue);

      if (weightNum > 0 && valueNum > 0) {
        // Check for high value
        if (valueNum > 2000) {
          setShowHighValueModal(true);
          setResults(null);
          return;
        }

        setIsCalculating(true);
        setTimeout(() => {
          const calculatedResults = calculatePackageTariff(
            weightNum,
            valueNum,
            deliveryType,
            city || undefined,
            includeGuarantee,
            false
          );
          setResults(calculatedResults);
          setIsCalculating(false);
        }, 300);
      }
    } else {
      setResults(null);
    }
  }, [weight, declaredValue, includeGuarantee, deliveryType, city]);

  const handleWeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Solo permitir números y punto decimal
    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      setWeight(value);
    }
  };

  const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Solo permitir números y punto decimal
    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      setDeclaredValue(value);
    }
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
  };

  const handleSendEmail = () => {
    if (!email) {
      toast.error("Por favor ingresa tu correo electrónico");
      return;
    }

    if (!email.includes("@") || !email.includes(".")) {
      toast.error("Por favor ingresa un correo electrónico válido");
      return;
    }

    if (!results) {
      toast.error("No hay cotización para enviar");
      return;
    }

    // Simular envío de email
    toast.success("Cotización enviada a tu correo electrónico");
    setEmail("");
  };

  const allCities = [
    ...TARIFF_CONFIG.cityRoutes.route30,
    ...TARIFF_CONFIG.cityRoutes.route40,
  ].sort();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-boxifly-blue/5 to-boxifly-cyan/10 py-8 px-4">
      <div className="container mx-auto max-w-5xl">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-boxifly-blue to-boxifly-cyan rounded-xl shadow-lg animate-pulse-subtle">
              <Calculator className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-boxifly-blue via-boxifly-cyan to-boxifly-blue bg-clip-text text-transparent">
              Calculadora de Envíos
            </h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Calcula el costo de tu envío desde USA a Perú en tiempo real
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Formulario */}
          <Card className="shadow-2xl border-2 border-boxifly-blue/20 hover:border-boxifly-blue/50 transition-all duration-500 animate-scale-in bg-card/80 backdrop-blur-sm">
            <CardHeader className="space-y-2">
              <CardTitle className="flex items-center gap-2 text-2xl">
                <Package className="w-6 h-6 text-boxifly-blue" />
                Datos del Paquete
              </CardTitle>
              <CardDescription>
                Ingresa los datos de tu envío para obtener una cotización instantánea
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Peso */}
              <div className="space-y-2 group">
                <Label htmlFor="weight" className="text-base font-semibold flex items-center gap-2">
                  Peso (kg)
                </Label>
                <Input
                  id="weight"
                  type="text"
                  placeholder="Ej: 2.5"
                  value={weight}
                  onChange={handleWeightChange}
                  className="text-lg h-12 border-2 focus:border-boxifly-blue focus:ring-boxifly-blue transition-all duration-300 group-hover:border-boxifly-cyan/50"
                />
                <p className="text-xs text-muted-foreground">
                  Peso mínimo: 0.5 kg | Peso máximo: 50 kg
                </p>
              </div>

              {/* Valor Declarado */}
              <div className="space-y-2 group">
                <Label htmlFor="value" className="text-base font-semibold">
                  Valor Declarado (USD)
                </Label>
                <Input
                  id="value"
                  type="text"
                  placeholder="Ej: 150"
                  value={declaredValue}
                  onChange={handleValueChange}
                  className="text-lg h-12 border-2 focus:border-boxifly-blue focus:ring-boxifly-blue transition-all duration-300 group-hover:border-boxifly-cyan/50"
                />
                <p className="text-xs text-muted-foreground">
                  Valor del producto en dólares americanos
                </p>
              </div>

              {/* Programa de Garantía */}
              <div className="flex items-center space-x-3 p-4 bg-boxifly-cyan/10 rounded-lg border-2 border-boxifly-cyan/30 hover:border-boxifly-cyan/50 transition-all duration-300">
                <Checkbox
                  id="guarantee"
                  checked={includeGuarantee}
                  onCheckedChange={(checked) => setIncludeGuarantee(checked as boolean)}
                  className="data-[state=checked]:bg-boxifly-blue data-[state=checked]:border-boxifly-blue"
                />
                <div className="space-y-1 flex-1">
                  <Label htmlFor="guarantee" className="font-semibold cursor-pointer flex items-center gap-2">
                    <Shield className="w-4 h-4 text-boxifly-cyan" />
                    Incluir Programa de Garantía
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Protección adicional para tu envío
                  </p>
                </div>
              </div>

              {/* Tipo de Entrega */}
              <div className="space-y-3">
                <Label className="text-base font-semibold">Tipo de Entrega</Label>
                <RadioGroup value={deliveryType} onValueChange={(value: any) => setDeliveryType(value)}>
                  <div className="flex items-center space-x-3 p-3 bg-background rounded-lg border-2 border-border hover:border-boxifly-blue/50 hover:bg-boxifly-blue/5 transition-all duration-300 cursor-pointer">
                    <RadioGroupItem value="pickup" id="pickup" className="border-boxifly-blue text-boxifly-blue" />
                    <Label htmlFor="pickup" className="cursor-pointer flex-1 flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-boxifly-cyan" />
                      Retiro en Oficina
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-background rounded-lg border-2 border-border hover:border-boxifly-blue/50 hover:bg-boxifly-blue/5 transition-all duration-300 cursor-pointer">
                    <RadioGroupItem value="delivery" id="delivery" className="border-boxifly-blue text-boxifly-blue" />
                    <Label htmlFor="delivery" className="cursor-pointer flex-1 flex items-center gap-2">
                      <Truck className="w-5 h-5 text-boxifly-cyan" />
                      Entrega a Domicilio
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Ciudad (solo si es delivery) */}
              {deliveryType === "delivery" && (
                <div className="space-y-2 animate-fade-in">
                  <Label htmlFor="city" className="text-base font-semibold">
                    Ciudad de Destino
                  </Label>
                  <Select value={city} onValueChange={setCity}>
                    <SelectTrigger className="h-12 border-2 focus:border-boxifly-blue">
                      <SelectValue placeholder="Selecciona tu ciudad" />
                    </SelectTrigger>
                    <SelectContent>
                      {allCities.map((cityName) => (
                        <SelectItem key={cityName} value={cityName}>
                          {cityName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Resultados */}
          <div className="space-y-6">
            <Card className="shadow-2xl border-2 border-boxifly-cyan/20 hover:border-boxifly-cyan/50 transition-all duration-500 animate-scale-in bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <Truck className="w-6 h-6 text-boxifly-cyan" />
                  Resumen de Cotización
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isCalculating ? (
                  <div className="flex flex-col items-center justify-center py-12 space-y-4">
                    <div className="relative">
                      <Loader2 className="w-12 h-12 text-boxifly-blue animate-spin" />
                      <div className="absolute inset-0 bg-boxifly-cyan/20 blur-xl rounded-full animate-pulse" />
                    </div>
                    <p className="text-muted-foreground font-medium">Calculando tu cotización...</p>
                  </div>
                ) : results ? (
                  <div className="space-y-4 animate-fade-in">
                    {/* Valor Declarado */}
                    <div className="flex justify-between items-center p-4 bg-gradient-to-r from-boxifly-cyan/10 to-boxifly-blue/10 rounded-lg border border-boxifly-cyan/30 hover:border-boxifly-cyan/50 transition-all duration-300">
                      <span className="font-semibold text-foreground">Valor Declarado</span>
                      <span className="text-lg font-bold text-boxifly-blue">
                        ${results.declaredValue.toFixed(2)}
                      </span>
                    </div>

                    {/* CIF */}
                    <div className="flex justify-between items-center p-4 bg-gradient-to-r from-boxifly-blue/10 to-boxifly-cyan/10 rounded-lg border border-boxifly-blue/30 hover:border-boxifly-blue/50 transition-all duration-300">
                      <span className="font-semibold text-foreground">Valor CIF</span>
                      <span className="text-lg font-bold text-boxifly-blue">
                        {results.applies_taxes ? `$${results.cif_value?.toFixed(2) || '0.00'}` : '$0.00'}
                      </span>
                    </div>

                    {/* Entrega */}
                    <div className="flex justify-between items-center p-4 bg-gradient-to-r from-boxifly-cyan/10 to-boxifly-blue/10 rounded-lg border border-boxifly-cyan/30 hover:border-boxifly-cyan/50 transition-all duration-300">
                      <span className="font-semibold text-foreground">Entrega</span>
                      <span className="text-base font-medium text-foreground">
                        {deliveryType === "pickup" ? "Retiro en Oficina" : city || "No especificada"}
                      </span>
                    </div>

                    {/* Total */}
                    <div className="flex justify-between items-center p-6 bg-gradient-to-r from-boxifly-blue via-boxifly-cyan to-boxifly-blue rounded-xl shadow-2xl hover:shadow-boxifly-blue/50 transition-all duration-500 animate-pulse-subtle">
                      <span className="text-xl font-bold text-white">Total a Pagar</span>
                      <span className="text-3xl font-bold text-white">
                        ${results.total_cost?.toFixed(2) || '0.00'}
                      </span>
                    </div>

                    {/* Enviar por Email */}
                    <div className="space-y-3 pt-4 border-t border-border/50">
                      <Label htmlFor="email" className="text-base font-semibold">
                        Enviar Cotización por Email
                      </Label>
                      <div className="flex gap-2">
                        <Input
                          id="email"
                          type="email"
                          placeholder="tu@email.com"
                          value={email}
                          onChange={handleEmailChange}
                          className="flex-1 h-12 border-2 focus:border-boxifly-blue"
                        />
                        <Button
                          onClick={handleSendEmail}
                          size="lg"
                          className="bg-gradient-to-r from-boxifly-blue to-boxifly-cyan hover:from-boxifly-cyan hover:to-boxifly-blue shadow-lg hover:shadow-xl transition-all duration-300"
                        >
                          <Mail className="w-5 h-5 mr-2" />
                          Enviar
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 space-y-4 text-center">
                    <div className="relative">
                      <Package className="w-16 h-16 text-muted-foreground/30" />
                      <div className="absolute inset-0 bg-boxifly-blue/10 blur-2xl rounded-full" />
                    </div>
                    <p className="text-muted-foreground">
                      Completa los datos del paquete para ver la cotización
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Disclaimer */}
            {results && (
              <Alert className="border-2 border-boxifly-blue/20 bg-gradient-to-r from-boxifly-blue/5 to-boxifly-cyan/5 animate-fade-in shadow-lg">
                <AlertCircle className="h-5 w-5 text-boxifly-blue" />
                <AlertDescription className="text-sm leading-relaxed">
                  <strong className="text-boxifly-blue">Nota importante:</strong> El precio indicado arriba es solo una estimación de los costos de flete, aduanas e impuestos. Los costos finales pueden variar según las declaraciones aduaneras reales y otros cargos como manejo especial o requisitos de importación. Consulta los envíos restringidos para más información.
                </AlertDescription>
              </Alert>
            )}
          </div>
        </div>

        {/* Modal para valores mayores a $2000 */}
        <Dialog open={showHighValueModal} onOpenChange={setShowHighValueModal}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <AlertCircle className="w-6 h-6 text-boxifly-blue" />
                Cotización Personalizada
              </DialogTitle>
              <DialogDescription className="text-base pt-4">
                Si el monto es mayor a $2,000, comunícate con nosotros.
              </DialogDescription>
            </DialogHeader>
            <div className="flex justify-end gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setShowHighValueModal(false);
                  setDeclaredValue("");
                }}
              >
                Cerrar
              </Button>
              <Button
                onClick={() => {
                  setShowHighValueModal(false);
                  window.location.href = "mailto:ventas@boxifly.com";
                }}
                className="bg-gradient-to-r from-boxifly-blue to-boxifly-cyan hover:from-boxifly-cyan hover:to-boxifly-blue"
              >
                Contactar
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default ShippingCalculator;
