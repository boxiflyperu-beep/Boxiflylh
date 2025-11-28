import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { calculatePackageTariff, TariffCalculation } from "@/lib/tariffCalculator";
import { toast } from "sonner";
import { Package, DollarSign, Truck, Shield, Calculator } from "lucide-react";

export default function ShippingCalculator() {
  const [weight, setWeight] = useState<number>(1);
  const [value, setValue] = useState<number>(200);
  const [deliveryType, setDeliveryType] = useState<string>("pickup");
  const [includeGuarantee, setIncludeGuarantee] = useState<boolean>(false);
  const [calculation, setCalculation] = useState<TariffCalculation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Cálculo en tiempo real
  useEffect(() => {
    const calculateInRealTime = async () => {
      // Validaciones
      if (!weight || weight < 0.1) {
        setCalculation(null);
        return;
      }
      
      if (value < 0) {
        setCalculation(null);
        return;
      }

      // Modal para valores > $2000
      if (value > 2000) {
        setShowModal(true);
        setCalculation(null);
        return;
      }

      setIsLoading(true);
      try {
        const result = await calculatePackageTariff(
          weight,
          null,
          value,
          deliveryType as 'pickup' | 'delivery',
          includeGuarantee
        );

        if (!result) {
          setCalculation(null);
          return;
        }

        setCalculation(result);
      } catch (error) {
        console.error("Error calculating tariff:", error);
        setCalculation(null);
      } finally {
        setIsLoading(false);
      }
    };

    // Debounce para evitar cálculos excesivos
    const timer = setTimeout(() => {
      calculateInRealTime();
    }, 300);

    return () => clearTimeout(timer);
  }, [weight, value, deliveryType, includeGuarantee]);

  return (
    <>
      {/* Modal para valores > $2000 */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <DollarSign className="h-6 w-6 text-primary" />
              Cotización Personalizada Requerida
            </DialogTitle>
            <DialogDescription className="pt-4 text-base">
              Si el monto excede los <span className="font-semibold text-foreground">$2,000</span>, comunícate con nosotros para una cotización personalizada.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center pt-4">
            <Button onClick={() => setShowModal(false)} className="w-full">
              Entendido
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
        <div className="container mx-auto px-4 py-12">
          {/* Hero Section */}
          <div className="text-center mb-12 animate-fade-in">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <Calculator className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Calculadora de Envíos
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Calcula fácilmente el costo total de tu envío desde Estados Unidos a Perú,
              incluyendo flete, aranceles e impuestos en tiempo real.
            </p>
          </div>

          <Card className="max-w-4xl mx-auto shadow-2xl border-0 bg-card/80 backdrop-blur">
            <CardHeader className="border-b bg-muted/30">
              <CardTitle className="text-center text-2xl flex items-center justify-center gap-2">
                <Package className="w-6 h-6 text-primary" />
                Cotizador Boxifly
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              {/* Inputs Grid */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Weight Input */}
                <div className="space-y-2 group">
                  <Label htmlFor="weight" className="flex items-center gap-2 text-base">
                    <Package className="w-4 h-4 text-primary" />
                    Peso del paquete (kg)
                  </Label>
                  <Input
                    id="weight"
                    type="number"
                    value={weight}
                    min={0.1}
                    step={0.1}
                    onChange={(e) => setWeight(parseFloat(e.target.value) || 0)}
                    className="h-12 text-lg transition-all group-hover:border-primary"
                    placeholder="Ej: 5.5"
                  />
                  <p className="text-xs text-muted-foreground">
                    Peso mínimo: 0.1 kg
                  </p>
                </div>

                {/* Declared Value Input */}
                <div className="space-y-2 group">
                  <Label htmlFor="value" className="flex items-center gap-2 text-base">
                    <DollarSign className="w-4 h-4 text-primary" />
                    Valor declarado (USD)
                  </Label>
                  <Input
                    id="value"
                    type="number"
                    value={value}
                    min={0}
                    step={0.01}
                    onChange={(e) => setValue(parseFloat(e.target.value) || 0)}
                    className="h-12 text-lg transition-all group-hover:border-primary"
                    placeholder="Ej: 500"
                  />
                  <p className="text-xs text-muted-foreground">
                    Máximo $2,000 para cálculo automático
                  </p>
                </div>
              </div>

              {/* Delivery Type */}
              <div className="space-y-4">
                <Label className="flex items-center gap-2 text-base">
                  <Truck className="w-4 h-4 text-primary" />
                  Tipo de entrega
                </Label>
                <RadioGroup value={deliveryType} onValueChange={setDeliveryType} className="grid md:grid-cols-2 gap-4">
                  <div className="relative">
                    <RadioGroupItem value="pickup" id="pickup" className="peer sr-only" />
                    <Label
                      htmlFor="pickup"
                      className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-card p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer transition-all"
                    >
                      <div className="text-center">
                        <p className="font-semibold mb-1">Retiro en tienda</p>
                        <p className="text-xs text-muted-foreground">Sin costo adicional</p>
                      </div>
                    </Label>
                  </div>
                  <div className="relative">
                    <RadioGroupItem value="delivery" id="delivery" className="peer sr-only" />
                    <Label
                      htmlFor="delivery"
                      className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-card p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer transition-all"
                    >
                      <div className="text-center">
                        <p className="font-semibold mb-1">Envío a domicilio</p>
                        <p className="text-xs text-muted-foreground">Cargo adicional</p>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Guarantee Program Toggle */}
              <div className="rounded-xl border-2 border-primary/20 bg-primary/5 p-6 space-y-4 transition-all hover:border-primary/40">
                <div className="flex items-center justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <Shield className="w-5 h-5 text-primary mt-0.5" />
                    <div className="flex-1">
                      <Label htmlFor="guarantee" className="text-base font-semibold cursor-pointer">
                        Programa de Garantía y Devoluciones
                      </Label>
                      <p className="text-sm text-muted-foreground mt-1">
                        Protege tu envío con cobertura adicional (+$50.00)
                      </p>
                    </div>
                  </div>
                  <Switch
                    id="guarantee"
                    checked={includeGuarantee}
                    onCheckedChange={setIncludeGuarantee}
                    className="data-[state=checked]:bg-primary"
                  />
                </div>
              </div>

              {/* Results Section */}
              {calculation && (
                <div className="space-y-6 pt-6 animate-fade-in border-t-2">
                  {/* Summary Cards */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-4 text-center border border-primary/20">
                      <p className="text-sm text-muted-foreground mb-1">Peso</p>
                      <p className="text-2xl font-bold text-primary">
                        {calculation.calculation_details.weight.toFixed(2)} kg
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-4 text-center border border-primary/20">
                      <p className="text-sm text-muted-foreground mb-1">Valor Declarado</p>
                      <p className="text-2xl font-bold text-primary">
                        ${calculation.declared_value.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* CARGOS DE TRANSPORTE */}
                  <div className="rounded-xl overflow-hidden border-2 shadow-lg">
                    <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-4 flex justify-between items-center text-white">
                      <span className="font-bold text-lg">CARGOS DE TRANSPORTE</span>
                      <span className="font-semibold">USD</span>
                    </div>
                    
                    <div className="divide-y bg-card">
                      <div className="flex justify-between items-center px-6 py-4 hover:bg-muted/50 transition-colors">
                        <span className="font-medium">Transporte (Flete)</span>
                        <span className="text-lg font-bold">${calculation.transport_cost.toFixed(2)}</span>
                      </div>
                      
                      <div className="flex justify-between items-center px-6 py-4 hover:bg-muted/50 transition-colors">
                        <span className="font-medium">Combustible</span>
                        <span className="text-lg font-bold text-muted-foreground">${calculation.fuel_cost.toFixed(2)}</span>
                      </div>

                      <div className="flex justify-between items-center px-6 py-4 hover:bg-muted/50 transition-colors">
                        <span className="font-medium">Manejo de Aduana</span>
                        <span className="text-lg font-bold">${calculation.customs_handling_cost.toFixed(2)}</span>
                      </div>

                      <div className="flex justify-between items-center px-6 py-4 bg-blue-50 dark:bg-blue-950/20">
                        <span className="font-bold text-blue-700 dark:text-blue-400">Total Cargos Aeronáuticos</span>
                        <span className="text-xl font-bold text-blue-700 dark:text-blue-400">
                          ${(calculation.transport_cost + calculation.fuel_cost + calculation.customs_handling_cost).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* CARGOS GUBERNAMENTALES */}
                  <div className="rounded-xl overflow-hidden border-2 shadow-lg">
                    <div className="bg-gradient-to-r from-amber-500 to-amber-600 px-6 py-4 flex justify-between items-center text-white">
                      <span className="font-bold text-lg">CARGOS GUBERNAMENTALES</span>
                      <span className="font-semibold">USD</span>
                    </div>
                    
                    <div className="divide-y bg-card">
                      <div className="flex justify-between items-center px-6 py-4 bg-amber-50 dark:bg-amber-950/20">
                        <div className="flex flex-col">
                          <span className="font-medium">Valor CIF</span>
                          <span className="text-xs text-muted-foreground">
                            {calculation.calculation_details.cif_calculation}
                          </span>
                        </div>
                        <span className="text-lg font-bold">${calculation.cif_value.toFixed(2)}</span>
                      </div>
                      
                      <div className="flex justify-between items-center px-6 py-4 hover:bg-muted/50 transition-colors">
                        <div className="flex flex-col">
                          <span className="font-medium">Impuesto de Importación (Ad Valorem)</span>
                          <span className="text-xs text-muted-foreground">
                            {calculation.calculation_details.import_tax_rate}% del CIF
                          </span>
                        </div>
                        <span className="text-lg font-bold">${calculation.import_tax.toFixed(2)}</span>
                      </div>

                      <div className="flex justify-between items-center px-6 py-4 hover:bg-muted/50 transition-colors">
                        <div className="flex flex-col">
                          <span className="font-medium">IGV</span>
                          <span className="text-xs text-muted-foreground">
                            {calculation.calculation_details.igv_rate}% de (CIF + Imp. Importación)
                          </span>
                        </div>
                        <span className="text-lg font-bold">${calculation.igv_tax.toFixed(2)}</span>
                      </div>

                      <div className="flex justify-between items-center px-6 py-4 bg-amber-50 dark:bg-amber-950/20">
                        <span className="font-bold text-amber-700 dark:text-amber-400">Total Cargos Gubernamentales</span>
                        <span className="text-xl font-bold text-amber-700 dark:text-amber-400">
                          ${calculation.total_government_charges.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* SERVICIOS ADICIONALES */}
                  {calculation.guarantee_cost > 0 && (
                    <div className="rounded-xl overflow-hidden border-2 shadow-lg">
                      <div className="bg-gradient-to-r from-green-500 to-green-600 px-6 py-4 flex justify-between items-center text-white">
                        <span className="font-bold text-lg">SERVICIOS ADICIONALES</span>
                        <span className="font-semibold">USD</span>
                      </div>
                      
                      <div className="bg-card">
                        <div className="flex justify-between items-center px-6 py-4 bg-green-50 dark:bg-green-950/30">
                          <div className="flex items-center gap-2">
                            <Shield className="w-5 h-5 text-green-600 dark:text-green-400" />
                            <span className="font-medium text-green-700 dark:text-green-400">
                              Programa de Garantía y Devoluciones
                            </span>
                          </div>
                          <span className="text-lg font-bold text-green-700 dark:text-green-400">
                            ${calculation.guarantee_cost.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Final Total */}
                  <div className="rounded-xl overflow-hidden border-4 border-primary shadow-2xl">
                    <div className="bg-gradient-to-r from-primary via-primary to-primary/90 text-primary-foreground px-8 py-6">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-sm opacity-90 mb-1">TOTAL FINAL A PAGAR</p>
                          <p className="text-4xl font-black tracking-tight">
                            ${calculation.final_cost.toFixed(2)}
                          </p>
                        </div>
                        <DollarSign className="w-16 h-16 opacity-20" />
                      </div>
                    </div>
                  </div>

                  {/* Disclaimer */}
                  <div className="rounded-xl px-6 py-4 bg-yellow-50 dark:bg-yellow-900/20 border-2 border-yellow-200 dark:border-yellow-800 space-y-3">
                    <p className="flex items-start gap-3 text-sm text-yellow-800 dark:text-yellow-200">
                      <span className="text-xl">⚠️</span>
                      <span className="leading-relaxed">
                        El precio indicado es solo una estimación de los costos de flete, aduanas e impuestos. Los costos finales pueden variar dependiendo de las declaraciones aduaneras reales y/o de otros cargos.
                      </span>
                    </p>
                    <p className="text-sm text-yellow-700 dark:text-yellow-300 italic pl-9">
                      Cálculos basados en tasa arancelaria estimada del 6%
                    </p>
                  </div>
                </div>
              )}

              {/* Loading State */}
              {isLoading && !calculation && (
                <div className="flex flex-col items-center justify-center py-12 space-y-4 animate-fade-in">
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                    <Calculator className="w-8 h-8 text-primary absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                  </div>
                  <p className="text-muted-foreground text-lg">Calculando costos en tiempo real...</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
