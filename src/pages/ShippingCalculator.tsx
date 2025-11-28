import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { calculatePackageTariff, TariffCalculation } from "@/lib/tariffCalculator";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function ShippingCalculator() {
  const [weight, setWeight] = useState<number>(1);
  const [value, setValue] = useState<number>(200);
  const [deliveryType, setDeliveryType] = useState<string>("pickup");
  const [includeGuarantee, setIncludeGuarantee] = useState<boolean>(false);
  const [calculation, setCalculation] = useState<TariffCalculation | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const calculateCost = async () => {
    if (!weight || weight <= 0) {
      toast.error("Por favor ingresa un peso válido mayor a 0");
      return;
    }
    
    if (weight < 0.5) {
      toast.error("El peso mínimo es 0.5 kg");
      return;
    }
    
    if (value < 0) {
      toast.error("Por favor ingresa un valor declarado válido (0 o mayor)");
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
        toast.error("Error al calcular las tarifas. Intenta nuevamente.");
        setIsLoading(false);
        return;
      }

      setCalculation(result);
    } catch (error) {
      console.error("Error calculating tariff:", error);
      toast.error("Error al calcular las tarifas");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary to-primary/80">
      <div className="container mx-auto px-4 py-12">
        <div className="text-center text-white mb-8">
          <h1 className="text-4xl font-bold mb-4">Cotiza tu Envío a Perú</h1>
          <p className="text-lg opacity-90">
            Calcula fácilmente el costo total de tu envío desde Estados Unidos a Perú,
            incluyendo flete, aranceles e impuestos.
          </p>
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="text-center text-2xl text-primary">
              Calculadora de Envíos Boxifly
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Weight Input */}
            <div>
              <Label htmlFor="weight">Peso del paquete (kg)</Label>
              <Input
                id="weight"
                type="number"
                value={weight}
                min={0.5}
                step={0.1}
                onChange={(e) => setWeight(parseFloat(e.target.value) || 0)}
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                Peso mínimo: 0.5 kg
              </p>
            </div>

            {/* Declared Value Input */}
            <div>
              <Label htmlFor="value">Valor total del paquete (USD)</Label>
              <Input
                id="value"
                type="number"
                value={value}
                min={0}
                step={0.01}
                onChange={(e) => setValue(parseFloat(e.target.value) || 0)}
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                Valor de la mercancía en dólares. Si es mayor a $200, se aplican aranceles.
              </p>
            </div>

            {/* Delivery Type */}
            <div className="space-y-3">
              <Label>Tipo de entrega</Label>
              <RadioGroup value={deliveryType} onValueChange={setDeliveryType}>
                <div className="flex items-center space-x-2 border rounded-lg p-3 cursor-pointer hover:bg-muted/50">
                  <RadioGroupItem value="pickup" id="pickup" />
                  <Label htmlFor="pickup" className="cursor-pointer flex-1">
                    <div>
                      <p className="font-medium">Recojo en oficina</p>
                      <p className="text-xs text-muted-foreground">Sin costo adicional</p>
                    </div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 border rounded-lg p-3 cursor-pointer hover:bg-muted/50">
                  <RadioGroupItem value="delivery" id="delivery" />
                  <Label htmlFor="delivery" className="cursor-pointer flex-1">
                    <div>
                      <p className="font-medium">Entrega a domicilio</p>
                      <p className="text-xs text-muted-foreground">Cargo adicional según tarifas</p>
                    </div>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Guarantee Program */}
            <div className="border rounded-lg p-4 space-y-3">
              <div className="flex items-start space-x-3">
                <Checkbox
                  id="guarantee"
                  checked={includeGuarantee}
                  onCheckedChange={(checked) => setIncludeGuarantee(checked as boolean)}
                />
                <div className="flex-1">
                  <Label
                    htmlFor="guarantee"
                    className="text-base font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    Programa de Garantía y Devoluciones
                  </Label>
                  <p className="text-xs text-muted-foreground mt-1.5">
                    Protege tu envío con cobertura adicional. El costo varía según el valor declarado de tu paquete.
                  </p>
                </div>
              </div>
            </div>

            {/* Calculate Button */}
            <Button 
              onClick={calculateCost} 
              className="w-full h-12 text-lg"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Calculando...
                </>
              ) : (
                "Calcular ahora"
              )}
            </Button>

            {/* Results */}
            {calculation && (
              <div className="space-y-6 pt-4">
                {/* Summary Cards */}
                <div className="grid grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Peso</p>
                    <p className="text-lg font-semibold">
                      {calculation.calculation_details.weight.toFixed(2)} kg
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Valor Declarado</p>
                    <p className="text-lg font-semibold">${calculation.declared_value.toFixed(2)}</p>
                  </div>
                </div>

                {/* CARGOS DE TRANSPORTE */}
                <div className="border rounded-lg overflow-hidden">
                  <div className="bg-muted px-4 py-3 flex justify-between font-semibold">
                    <span>CARGOS DE TRANSPORTE</span>
                    <span>USD</span>
                  </div>
                  
                  <div className="divide-y">
                    <div className="flex justify-between items-center px-4 py-3">
                      <span className="text-sm">Transporte</span>
                      <span className="font-semibold">${calculation.transport_cost.toFixed(2)}</span>
                    </div>
                    
                    <div className="flex justify-between items-center px-4 py-3">
                      <span className="text-sm">Combustible</span>
                      <span className="font-semibold text-muted-foreground">${calculation.fuel_cost.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between items-center px-4 py-3">
                      <span className="text-sm">Manejo de Aduana</span>
                      <span className="font-semibold">${calculation.customs_handling_cost.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* CARGOS GUBERNAMENTALES */}
                <div className="border rounded-lg overflow-hidden">
                  <div className="bg-primary text-primary-foreground px-4 py-3 flex justify-between font-semibold">
                    <span>CARGOS GUBERNAMENTALES</span>
                    <span>USD</span>
                  </div>
                  
                  <div className="divide-y">
                    <div className="flex justify-between items-center px-4 py-3 bg-muted/30">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">Valor CIF</span>
                        <span className="text-xs text-muted-foreground">
                          {calculation.calculation_details.cif_calculation}
                        </span>
                      </div>
                      <span className="font-semibold">${calculation.cif_value.toFixed(2)}</span>
                    </div>
                    
                    <div className="flex justify-between items-center px-4 py-3">
                      <div className="flex flex-col">
                        <span className="text-sm">Impuesto de Importación</span>
                        <span className="text-xs text-muted-foreground">
                          {calculation.calculation_details.import_tax_rate}% del CIF
                        </span>
                      </div>
                      <span className="font-semibold">${calculation.import_tax.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between items-center px-4 py-3">
                      <div className="flex flex-col">
                        <span className="text-sm">IGV</span>
                        <span className="text-xs text-muted-foreground">
                          {calculation.calculation_details.igv_rate}% de (CIF + Imp. Importación)
                        </span>
                      </div>
                      <span className="font-semibold">${calculation.igv_tax.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between items-center px-4 py-3 bg-primary/10">
                      <span className="text-sm font-bold">Total Cargos Gubernamentales</span>
                      <span className="font-bold text-primary">${calculation.total_government_charges.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* SERVICIOS ADICIONALES */}
                {calculation.guarantee_cost > 0 && (
                  <div className="border rounded-lg overflow-hidden">
                    <div className="bg-muted px-4 py-3 flex justify-between font-semibold">
                      <span>SERVICIOS ADICIONALES</span>
                      <span>USD</span>
                    </div>
                    
                    <div className="divide-y">
                      <div className="flex justify-between items-center px-4 py-3 bg-blue-50 dark:bg-blue-950/30">
                        <span className="text-sm font-medium text-blue-700 dark:text-blue-400">
                          Programa de Garantía
                        </span>
                        <span className="font-semibold text-blue-700 dark:text-blue-400">
                          ${calculation.guarantee_cost.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Final Total */}
                <div className="border-2 border-primary rounded-lg overflow-hidden">
                  <div className="bg-primary text-primary-foreground px-4 py-4 flex justify-between items-center">
                    <span className="text-lg font-bold">TOTAL FINAL A PAGAR</span>
                    <span className="text-2xl font-bold">${calculation.final_cost.toFixed(2)}</span>
                  </div>
                </div>

                {/* Disclaimer */}
                <div className="px-4 py-3 text-xs bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg space-y-2">
                  <p className="flex items-start gap-2 text-yellow-800 dark:text-yellow-200">
                    <span className="mt-0.5">⚠️</span>
                    <span>
                      El precio indicado es solo una estimación de los costos de flete, aduanas e impuestos. Los costos finales pueden variar dependiendo de las declaraciones aduaneras reales y/o de otros cargos.
                    </span>
                  </p>
                  <p className="text-yellow-700 dark:text-yellow-300 italic ml-6">
                    Cálculos basados en tasa arancelaria estimada del 6%
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
