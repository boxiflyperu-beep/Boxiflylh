import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Calculation {
  declaredValue: number;
  weightCost: number;
  customsHandling: number;
  guaranteeCost: number;
  cifValue: number;
  taxCost: number;
  totalCost: number;
}

export default function ShippingCalculator() {
  const [weight, setWeight] = useState<number>(1);
  const [value, setValue] = useState<number>(200);
  const [calculation, setCalculation] = useState<Calculation | null>(null);

  const calculateTransport = (kg: number) => {
    if (kg <= 0.5) return 7.5;
    if (kg <= 1) return 15.25;
    if (kg <= 1.5) return 19.75;
    if (kg <= 2) return 24.5;
    if (kg <= 2.5) return 30.5;
    if (kg <= 3) return 36.5;
    if (kg <= 10) return 36.5 + Math.ceil((kg - 3) / 0.5) * 5.5;
    if (kg <= 20) return 36.5 + ((10 - 3) / 0.5) * 5.5 + Math.ceil((kg - 10) / 0.5) * 5.5;
    return 36.5 + ((10 - 3) / 0.5) * 5.5 + ((20 - 10) / 0.5) * 5.5 + Math.ceil((kg - 20) / 0.5) * 2;
  };

  const calculateCustomsHandling = (value: number) => {
    if (value <= 100) return 3.75;
    if (value <= 200) return 5.95;
    if (value <= 1000) return 9.5;
    if (value <= 2000) return 17.5;
    return value * 0.025; // 2.5% del valor declarado para >$2000
  };

  const calculateGuarantee = (value: number) => {
    if (value <= 100) return 2.15;
    if (value <= 1500) return 5.95;
    return value * 0.025;
  };

  const calculateCost = () => {
    // Validaciones de input
    if (!weight || weight <= 0) {
      alert("Por favor ingresa un peso válido mayor a 0");
      return;
    }
    
    if (!value || value < 0) {
      alert("Por favor ingresa un valor declarado válido (0 o mayor)");
      return;
    }

    const weightCost = calculateTransport(weight);
    const customsHandling = calculateCustomsHandling(value);
    const guaranteeCost = calculateGuarantee(value);

    // 🔥 CIF NO incluye garantía (solo valor + transporte + manejo)
    const cifValue = value + weightCost + customsHandling;

    // Impuestos 18% solo si VALOR DECLARADO > 200 (envíos personales exentos hasta $200)
    const taxCost = value > 200 ? cifValue * 0.18 : 0;

    // Total = transporte + manejo + garantía + impuestos
    const totalCost = weightCost + customsHandling + guaranteeCost + taxCost;

    setCalculation({
      declaredValue: value,
      weightCost,
      customsHandling,
      guaranteeCost,
      cifValue,
      taxCost,
      totalCost,
    });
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
              <Label htmlFor="weight">Peso aproximado (kg)</Label>
              <Input
                id="weight"
                type="number"
                value={weight}
                min={0.01}
                step={0.01}
                onChange={(e) => setWeight(parseFloat(e.target.value) || 0)}
                required
              />
            </div>

            {/* Declared Value Input */}
            <div>
              <Label htmlFor="value">Valor declarado (USD)</Label>
              <Input
                id="value"
                type="number"
                value={value}
                min={0}
                step={0.01}
                onChange={(e) => setValue(parseFloat(e.target.value) || 0)}
                required
              />
            </div>

            {/* Calculate Button */}
            <Button 
              onClick={calculateCost} 
              className="w-full h-12 text-lg"
            >
              Calcular ahora
            </Button>

            {/* Results */}
            {calculation && (
              <div className="space-y-6 pt-4">
                {/* Summary Cards */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-muted p-4 rounded-lg">
                    <div className="text-2xl font-bold text-primary">
                      ${calculation.declaredValue.toFixed(2)}
                    </div>
                    <div className="text-sm text-muted-foreground">Valor Declarado</div>
                  </div>
                  <div className="bg-muted p-4 rounded-lg">
                    <div className="text-2xl font-bold text-primary">
                      ${calculation.cifValue.toFixed(2)}
                    </div>
                    <div className="text-sm text-muted-foreground flex items-center gap-1">
                      Valor CIF (valor aduanero)
                      <span className="text-xs" title="Costo, Seguro y Flete">ⓘ</span>
                    </div>
                  </div>
                </div>

                {/* Charges Breakdown */}
                <div className="border rounded-lg overflow-hidden">
                  <div className="bg-primary text-primary-foreground px-4 py-3 flex justify-between font-semibold">
                    <span>Detalle de Cargos</span>
                    <span>USD</span>
                  </div>
                  
                  <div className="divide-y">
                    <div className="flex justify-between items-center px-4 py-3 bg-muted/50">
                      <span className="text-sm font-medium">Valor Declarado</span>
                      <span className="font-semibold">${calculation.declaredValue.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center px-4 py-3 border-t">
                      <span className="text-sm text-muted-foreground">
                        Transporte ({weight} kg)
                      </span>
                      <span className="font-semibold">${calculation.weightCost.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center px-4 py-3 border-t">
                      <span className="text-sm text-muted-foreground">
                        Manejo Aduanal
                      </span>
                      <span className="font-semibold">${calculation.customsHandling.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center px-4 py-3 border-t">
                      <span className="text-sm text-muted-foreground">
                        Programa de Garantía y Devoluciones
                      </span>
                      <span className="font-semibold">${calculation.guaranteeCost.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center px-4 py-3 bg-muted/50 border-t-2">
                      <span className="text-sm font-medium">Valor CIF</span>
                      <span className="font-semibold">${calculation.cifValue.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center px-4 py-3 border-t">
                      <span className="text-sm text-muted-foreground">
                        Impuestos (18%)
                        {calculation.taxCost === 0 && (
                          <span className="text-xs ml-1"> - Exonerado</span>
                        )}
                      </span>
                      <span className="font-semibold">${calculation.taxCost.toFixed(2)}</span>
                    </div>
                  </div>
                  
                  <div className="bg-primary text-primary-foreground px-4 py-4 flex justify-between font-bold text-lg border-t-2">
                    <span>Total Cargos</span>
                    <span>${calculation.totalCost.toFixed(2)}</span>
                  </div>
                  
                  <div className="px-4 py-3 text-xs text-muted-foreground bg-muted/30 rounded-b-lg border-t">
                    <p className="flex items-start gap-2">
                      <span className="mt-0.5">⚠️</span>
                      <span>
                        Tarifas basadas en el modelo Aeropost Perú. Los costos son estimaciones y pueden variar.
                      </span>
                    </p>
                  </div>
                </div>

                {/* Disclaimer */}
                <p className="text-xs text-muted-foreground text-center">
                  El precio indicado arriba es solo una estimación de los cargos de flete y aduanas.
                  Los costos finales pueden variar dependiendo de las declaraciones aduaneras reales y/o otros cargos.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
