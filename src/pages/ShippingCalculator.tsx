import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { calculatePackageTariff, TariffCalculation } from "@/lib/tariffCalculator";
import { TARIFF_CONFIG } from "@/lib/tariffConfig";
import { Package, Calculator, Info, Mail, Truck, Building2, Shield, DollarSign } from "lucide-react";
import { toast } from "sonner";

export default function ShippingCalculator() {
  const [weight, setWeight] = useState("");
  const [declaredValue, setDeclaredValue] = useState("");
  const [deliveryType, setDeliveryType] = useState<'pickup' | 'delivery'>('pickup');
  const [deliveryCity, setDeliveryCity] = useState("");
  const [includeGuarantee, setIncludeGuarantee] = useState(false);
  const [includeMiamiPickup, setIncludeMiamiPickup] = useState(false);
  const [calculation, setCalculation] = useState<TariffCalculation | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [showHighValueModal, setShowHighValueModal] = useState(false);
  const [customerEmail, setCustomerEmail] = useState("");
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  const weightNum = parseFloat(weight);
  const valueNum = parseFloat(declaredValue);

  const isValid = 
    !isNaN(weightNum) && 
    weightNum >= TARIFF_CONFIG.limits.minWeight &&
    !isNaN(valueNum) &&
    valueNum >= 0 &&
    (deliveryType === 'pickup' || (deliveryType === 'delivery' && deliveryCity));

  useEffect(() => {
    const calculateInRealTime = async () => {
      if (!isValid) {
        setCalculation(null);
        return;
      }

      if (valueNum > TARIFF_CONFIG.limits.maxValueAutoCalc) {
        setShowHighValueModal(true);
        setCalculation(null);
        return;
      }

      setIsCalculating(true);
      try {
        const result = await calculatePackageTariff(
          weightNum,
          valueNum,
          deliveryType,
          deliveryCity,
          includeGuarantee,
          includeMiamiPickup
        );

        if (result) {
          setCalculation(result);
        }
      } catch (error) {
        console.error('Error calculating tariff:', error);
      } finally {
        setIsCalculating(false);
      }
    };

    const timer = setTimeout(() => {
      calculateInRealTime();
    }, 300);

    return () => clearTimeout(timer);
  }, [weight, declaredValue, deliveryType, deliveryCity, includeGuarantee, includeMiamiPickup, isValid, weightNum, valueNum]);

  const handleSendEmail = async () => {
    if (!calculation || !customerEmail) {
      toast.error("Por favor ingresa un email válido");
      return;
    }

    setIsSendingEmail(true);
    
    // Simular envío de email (aquí integrarías con tu backend/Resend)
    setTimeout(() => {
      setIsSendingEmail(false);
      toast.success(`Cotización enviada a ${customerEmail}`);
      setCustomerEmail("");
    }, 1500);
  };

  return (
    <TooltipProvider>
      <Dialog open={showHighValueModal} onOpenChange={setShowHighValueModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Cotización Personalizada</DialogTitle>
            <DialogDescription>
              Si el monto es mayor a $2,000, comunícate con nosotros.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3 mt-4">
            <Button 
              onClick={() => window.location.href = 'mailto:cotizaciones@boxifly.com?subject=Cotización Personalizada'}
              className="w-full"
            >
              Contactar
            </Button>
            <Button 
              variant="outline" 
              onClick={() => setShowHighValueModal(false)}
              className="w-full"
            >
              Volver
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 py-8 px-4">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="text-center mb-10 space-y-3">
            <div className="flex items-center justify-center gap-3 mb-3">
              <Calculator className="h-12 w-12 text-primary animate-pulse" />
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-primary to-primary/70 bg-clip-text text-transparent">
                Calculadora de Envíos
              </h1>
            </div>
            <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto">
              Cotización instantánea de tu envío desde USA hasta Perú
            </p>
          </div>

          <div className="grid lg:grid-cols-5 gap-6">
            {/* Left Column - Inputs (2/5) */}
            <Card className="lg:col-span-2 p-6 md:p-8 space-y-6 shadow-xl border-primary/20 bg-card/50 backdrop-blur">
              <div className="space-y-2">
                <h2 className="text-2xl font-semibold flex items-center gap-2">
                  <Package className="h-6 w-6 text-primary" />
                  Información del Paquete
                </h2>
                <p className="text-sm text-muted-foreground">Completa los datos para tu cotización</p>
              </div>

              <div className="space-y-6">
                {/* Weight */}
                <div className="space-y-2">
                  <Label htmlFor="weight" className="text-base font-medium flex items-center gap-2">
                    Peso (kg)
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger>
                          <Info className="h-4 w-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="max-w-xs">Peso del paquete (se redondeará automáticamente)</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <Input
                    id="weight"
                    type="number"
                    step="0.1"
                    min="0.1"
                    placeholder="2.5"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="text-lg h-12 transition-all focus:ring-2 focus:ring-primary"
                  />
                </div>

                {/* Delivery Type */}
                <div className="space-y-3">
                  <Label className="text-base font-medium">Tipo de entrega</Label>
                  <RadioGroup value={deliveryType} onValueChange={(value: 'pickup' | 'delivery') => setDeliveryType(value)}>
                    <div className="flex items-center space-x-3 border rounded-lg p-4 hover:bg-accent/50 hover:border-primary/50 transition-all cursor-pointer">
                      <RadioGroupItem value="pickup" id="pickup" />
                      <Label htmlFor="pickup" className="flex items-center gap-2 cursor-pointer flex-1">
                        <Building2 className="h-5 w-5 text-primary" />
                        <span className="font-medium">Retiro en tienda</span>
                      </Label>
                    </div>
                    <div className="flex items-center space-x-3 border rounded-lg p-4 hover:bg-accent/50 hover:border-primary/50 transition-all cursor-pointer">
                      <RadioGroupItem value="delivery" id="delivery" />
                      <Label htmlFor="delivery" className="flex items-center gap-2 cursor-pointer flex-1">
                        <Truck className="h-5 w-5 text-primary" />
                        <span className="font-medium">Envío a domicilio</span>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* City Selector */}
                {deliveryType === 'delivery' && (
                  <div className="space-y-2 animate-fade-in">
                    <Label htmlFor="city" className="text-base font-medium">Ciudad de destino</Label>
                    <Select value={deliveryCity} onValueChange={setDeliveryCity}>
                      <SelectTrigger className="h-12">
                        <SelectValue placeholder="Selecciona ciudad" />
                      </SelectTrigger>
                      <SelectContent>
                        <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">RUTA 30 - Lima</div>
                        {TARIFF_CONFIG.cityRoutes.route30.map((city) => (
                          <SelectItem key={city} value={city}>{city}</SelectItem>
                        ))}
                        <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground mt-2">RUTA 40 - Nacional</div>
                        {TARIFF_CONFIG.cityRoutes.route40.map((city) => (
                          <SelectItem key={city} value={city}>{city}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Additional Services */}
                <div className="space-y-4 pt-2">
                  <Label className="text-base font-medium">Servicios adicionales</Label>
                  
                  <div className="flex items-start space-x-3 border rounded-lg p-4 hover:bg-accent/50 hover:border-primary/50 transition-all">
                    <Checkbox 
                      id="guarantee" 
                      checked={includeGuarantee}
                      onCheckedChange={(checked) => setIncludeGuarantee(checked as boolean)}
                    />
                    <div className="flex-1">
                      <Label htmlFor="guarantee" className="flex items-center gap-2 cursor-pointer font-medium">
                        <Shield className="h-4 w-4 text-primary" />
                        Garantía y Devoluciones
                      </Label>
                      <p className="text-xs text-muted-foreground mt-1">
                        Protección completa
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 border rounded-lg p-4 hover:bg-accent/50 hover:border-primary/50 transition-all">
                    <Checkbox 
                      id="miami" 
                      checked={includeMiamiPickup}
                      onCheckedChange={(checked) => setIncludeMiamiPickup(checked as boolean)}
                    />
                    <div className="flex-1">
                      <Label htmlFor="miami" className="flex items-center gap-2 cursor-pointer font-medium">
                        <Package className="h-4 w-4 text-primary" />
                        Recojo en Miami
                      </Label>
                      <p className="text-xs text-muted-foreground mt-1">
                        Recolección en almacén
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Right Column - Results (3/5) */}
            <Card className="lg:col-span-3 p-6 md:p-8 space-y-6 shadow-xl border-primary/20 bg-card/50 backdrop-blur">
              {!calculation ? (
                <div className="flex flex-col items-center justify-center h-full min-h-[500px] text-center space-y-6">
                  <div className="relative">
                    <Calculator className="h-20 w-20 text-muted-foreground/30 animate-pulse" />
                    <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full" />
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-2xl font-semibold text-muted-foreground">
                      Cotización Instantánea
                    </h3>
                    <p className="text-sm text-muted-foreground max-w-md">
                      Completa los datos del paquete para ver tu cotización detallada en tiempo real
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-6 animate-fade-in">
                  {/* Summary Header */}
                  <div className="space-y-4 pb-6 border-b border-border/50">
                    <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
                      <DollarSign className="h-7 w-7 text-primary" />
                      Tu Cotización
                    </h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                      <div className="space-y-1 bg-accent/30 rounded-lg p-3">
                        <p className="text-xs text-muted-foreground font-medium">Valor declarado</p>
                        <p className="text-lg font-bold text-primary">${calculation.declaredValue.toFixed(2)}</p>
                      </div>
                      <div className="space-y-1 bg-accent/30 rounded-lg p-3">
                        <p className="text-xs text-muted-foreground font-medium">Valor CIF</p>
                        <p className="text-lg font-bold text-primary">
                          {calculation.applies_taxes ? `$${calculation.cif_value.toFixed(2)}` : 'N/A'}
                        </p>
                      </div>
                      <div className="space-y-1 bg-accent/30 rounded-lg p-3 col-span-2 md:col-span-1">
                        <p className="text-xs text-muted-foreground font-medium">Entrega</p>
                        <p className="text-base font-bold">
                          {calculation.deliveryType === 'pickup' ? 'Retiro en tienda' : calculation.deliveryCity}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Transport Charges */}
                  <div className="space-y-3 bg-accent/20 rounded-lg p-4">
                    <h3 className="font-semibold text-base flex items-center gap-2">
                      <Truck className="h-5 w-5 text-primary" />
                      Cargos de Transporte
                    </h3>
                    <div className="space-y-2.5">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground flex items-center gap-1.5">
                          Flete
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger>
                                <Info className="h-3.5 w-3.5" />
                              </TooltipTrigger>
                              <TooltipContent className="max-w-xs">
                                <p className="text-xs">{calculation.freight_formula}</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </span>
                        <span className="font-semibold">${calculation.freight_cost.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground flex items-center gap-1.5">
                          Manejo aduanal
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger>
                                <Info className="h-3.5 w-3.5" />
                              </TooltipTrigger>
                              <TooltipContent className="max-w-xs">
                                <p className="text-xs">{calculation.customs_handling_formula}</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </span>
                        <span className="font-semibold">${calculation.customs_handling_cost.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t font-semibold text-base">
                        <span>Subtotal</span>
                        <span className="text-primary">${calculation.total_transport_charges.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Government Charges */}
                  {calculation.applies_taxes && (
                    <div className="space-y-3 bg-accent/20 rounded-lg p-4">
                      <h3 className="font-semibold text-base flex items-center gap-2">
                        <Building2 className="h-5 w-5 text-primary" />
                        Cargos Gubernamentales
                      </h3>
                      <div className="space-y-2.5">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-muted-foreground flex items-center gap-1.5">
                            CIF
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger>
                                  <Info className="h-3.5 w-3.5" />
                                </TooltipTrigger>
                                <TooltipContent className="max-w-xs">
                                  <p className="text-xs">{calculation.cif_formula}</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </span>
                          <span className="font-semibold">${calculation.cif_value.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-muted-foreground flex items-center gap-1.5">
                            Ad Valorem ({(calculation.ad_valorem_rate * 100).toFixed(0)}%)
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger>
                                  <Info className="h-3.5 w-3.5" />
                                </TooltipTrigger>
                                <TooltipContent className="max-w-xs">
                                  <p className="text-xs">{calculation.ad_valorem_formula}</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </span>
                          <span className="font-semibold">${calculation.ad_valorem_tax.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-muted-foreground flex items-center gap-1.5">
                            IGV (18%)
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger>
                                  <Info className="h-3.5 w-3.5" />
                                </TooltipTrigger>
                                <TooltipContent className="max-w-xs">
                                  <p className="text-xs">{calculation.igv_formula}</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </span>
                          <span className="font-semibold">${calculation.igv_tax.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-muted-foreground flex items-center gap-1.5">
                            IPM (2%)
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger>
                                  <Info className="h-3.5 w-3.5" />
                                </TooltipTrigger>
                                <TooltipContent className="max-w-xs">
                                  <p className="text-xs">{calculation.ipm_formula}</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </span>
                          <span className="font-semibold">${calculation.ipm_tax.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t font-semibold text-base">
                          <span>Subtotal</span>
                          <span className="text-primary">${calculation.total_government_charges.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Additional Services */}
                  {(calculation.guarantee_cost > 0 || calculation.miami_pickup_cost > 0 || calculation.delivery_cost > 0) && (
                    <div className="space-y-3 bg-accent/20 rounded-lg p-4">
                      <h3 className="font-semibold text-base flex items-center gap-2">
                        <Shield className="h-5 w-5 text-primary" />
                        Servicios Adicionales
                      </h3>
                      <div className="space-y-2.5">
                        {calculation.guarantee_cost > 0 && (
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-muted-foreground flex items-center gap-1.5">
                              Garantía
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <Info className="h-3.5 w-3.5" />
                                  </TooltipTrigger>
                                  <TooltipContent className="max-w-xs">
                                    <p className="text-xs">{calculation.guarantee_formula}</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </span>
                            <span className="font-semibold">${calculation.guarantee_cost.toFixed(2)}</span>
                          </div>
                        )}
                        {calculation.miami_pickup_cost > 0 && (
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-muted-foreground flex items-center gap-1.5">
                              Recojo Miami
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <Info className="h-3.5 w-3.5" />
                                  </TooltipTrigger>
                                  <TooltipContent className="max-w-xs">
                                    <p className="text-xs">{calculation.miami_pickup_formula}</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </span>
                            <span className="font-semibold">${calculation.miami_pickup_cost.toFixed(2)}</span>
                          </div>
                        )}
                        {calculation.delivery_cost > 0 && (
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-muted-foreground flex items-center gap-1.5">
                              Envío domicilio
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <Info className="h-3.5 w-3.5" />
                                  </TooltipTrigger>
                                  <TooltipContent className="max-w-xs">
                                    <p className="text-xs">{calculation.delivery_formula}</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </span>
                            <span className="font-semibold">${calculation.delivery_cost.toFixed(2)}</span>
                          </div>
                        )}
                        <div className="flex justify-between items-center pt-2 border-t font-semibold text-base">
                          <span>Subtotal</span>
                          <span className="text-primary">${calculation.total_additional_services.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Final Total */}
                  <div className="pt-4 space-y-5">
                    <div className="bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 rounded-xl p-6 border-2 border-primary/30 shadow-lg">
                      <div className="flex justify-between items-center">
                        <span className="text-xl md:text-2xl font-bold">TOTAL FINAL</span>
                        <span className="text-3xl md:text-4xl font-bold text-primary">
                          ${calculation.final_cost.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-xs text-muted-foreground">
                      <p>* Estimación sujeta a valoración aduanera. El monto final puede variar.</p>
                      <p>
                        * Para cotizaciones personalizadas,{' '}
                        <a href="mailto:cotizaciones@boxifly.com" className="text-primary hover:underline font-medium">
                          contáctenos
                        </a>
                        .
                      </p>
                    </div>

                    {/* Email Quote Form */}
                    <div className="space-y-3 pt-2">
                      <Label htmlFor="email" className="text-base font-medium">
                        Enviar cotización por correo
                      </Label>
                      <div className="flex gap-2">
                        <Input
                          id="email"
                          type="email"
                          placeholder="tu@email.com"
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          className="flex-1"
                        />
                        <Button 
                          onClick={handleSendEmail}
                          disabled={isSendingEmail || !customerEmail}
                          className="px-6"
                        >
                          <Mail className="h-4 w-4 mr-2" />
                          {isSendingEmail ? "Enviando..." : "Enviar"}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
