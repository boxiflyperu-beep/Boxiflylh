import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Calculation {
  weight: number;
  declaredValue: number;
  administrativeExpenses: number;
  freightTotal: number;
  localTax: number;
  totalOperative: number;
  cifValue: number;
  adValorem: number;
  igvCustoms: number;
  ipm: number;
  totalCustoms: number;
  totalFinal: number;
}

export default function ShippingCalculator() {
  const [weight, setWeight] = useState<number>(1);
  const [value, setValue] = useState<number>(200);
  const [calculation, setCalculation] = useState<Calculation | null>(null);

  const getAdministrativeExpenses = (weightKg: number): number => {
    if (weightKg <= 0.5) return 8.47;
    if (weightKg <= 2) return 10.17;
    if (weightKg <= 5) return 12.71;
    if (weightKg <= 10) return 16.95;
    return 25.42;
  };

  const getFreightRate = (weightKg: number): number => {
    return weightKg <= 5 ? 8.47 : 7.627;
  };

  const calculateCost = () => {
    if (!weight || weight <= 0) {
      alert("Por favor ingresa un peso válido mayor a 0");
      return;
    }
    
    if (weight < 0.5 || weight > 50) {
      alert("El peso debe estar entre 0.5 kg y 50 kg");
      return;
    }
    
    if (value < 0) {
      alert("Por favor ingresa un valor declarado válido (0 o mayor)");
      return;
    }

    // A. Operational Cost Calculation
    const administrativeExpenses = getAdministrativeExpenses(weight);
    const freightRate = getFreightRate(weight);
    const freightTotal = weight * freightRate;
    const localTax = (administrativeExpenses + freightTotal) * 0.18; // 18% IGV
    const totalOperative = administrativeExpenses + freightTotal + localTax;

    // B. Customs Clearance
    const cifValue = value + totalOperative;
    let adValorem = 0;
    let igvCustoms = 0;
    let ipm = 0;
    let totalCustoms = 0;

    if (value > 200) {
      adValorem = cifValue * 0.04;
      igvCustoms = cifValue * 0.16;
      ipm = cifValue * 0.02;
      totalCustoms = adValorem + igvCustoms + ipm;
    }

    // C. Total Final
    const totalFinal = totalOperative + totalCustoms;

    setCalculation({
      weight,
      declaredValue: value,
      administrativeExpenses,
      freightTotal,
      localTax,
      totalOperative,
      cifValue,
      adValorem,
      igvCustoms,
      ipm,
      totalCustoms,
      totalFinal,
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
              <Label htmlFor="weight">Peso del paquete (kg)</Label>
              <Input
                id="weight"
                type="number"
                value={weight}
                min={0.5}
                max={50}
                step={0.1}
                onChange={(e) => setWeight(parseFloat(e.target.value) || 0)}
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                Rango: 0.5 - 50 kg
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
                Valor de la mercancía en dólares
              </p>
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
                <div className="grid grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Peso</p>
                    <p className="text-lg font-semibold">{calculation.weight.toFixed(2)} kg</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Valor Declarado</p>
                    <p className="text-lg font-semibold">${calculation.declaredValue.toFixed(2)}</p>
                  </div>
                </div>

                {/* Operational Cost Breakdown */}
                <div className="border rounded-lg overflow-hidden">
                  <div className="bg-muted px-4 py-3 flex justify-between font-semibold">
                    <span>Costo Operativo</span>
                    <span>USD</span>
                  </div>
                  
                  <div className="divide-y">
                    <div className="flex justify-between items-center px-4 py-3">
                      <span className="text-sm text-muted-foreground">
                        Gastos Administrativos
                      </span>
                      <span className="font-semibold">${calculation.administrativeExpenses.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center px-4 py-3">
                      <span className="text-sm text-muted-foreground">
                        Flete / Transporte
                      </span>
                      <span className="font-semibold">${calculation.freightTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center px-4 py-3">
                      <span className="text-sm text-muted-foreground">
                        Impuesto Local (IGV 18%)
                      </span>
                      <span className="font-semibold">${calculation.localTax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center px-4 py-3 bg-muted/50 border-t-2 font-semibold">
                      <span>Total Operativo</span>
                      <span>${calculation.totalOperative.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Customs Clearance Breakdown */}
                <div className="border rounded-lg overflow-hidden">
                  <div className="bg-primary text-primary-foreground px-4 py-3 flex justify-between font-semibold">
                    <span>Liquidación de Aduana</span>
                    <span>USD</span>
                  </div>
                  
                  <div className="divide-y">
                    <div className="flex justify-between items-center px-4 py-3 bg-muted/30">
                      <span className="text-sm font-medium">
                        Valor CIF
                        <span className="text-xs ml-1 text-muted-foreground">(Valor + Operativo)</span>
                      </span>
                      <span className="font-semibold">${calculation.cifValue.toFixed(2)}</span>
                    </div>
                    
                    {calculation.totalCustoms > 0 ? (
                      <>
                        <div className="flex justify-between items-center px-4 py-3">
                          <span className="text-sm text-muted-foreground">
                            Ad Valorem (4%)
                          </span>
                          <span className="font-semibold">${calculation.adValorem.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center px-4 py-3">
                          <span className="text-sm text-muted-foreground">
                            IGV Aduanero (16%)
                          </span>
                          <span className="font-semibold">${calculation.igvCustoms.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center px-4 py-3">
                          <span className="text-sm text-muted-foreground">
                            IPM (2%)
                          </span>
                          <span className="font-semibold">${calculation.ipm.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center px-4 py-3 bg-muted/50 border-t-2 font-semibold">
                          <span>Total Aduana (22%)</span>
                          <span>${calculation.totalCustoms.toFixed(2)}</span>
                        </div>
                      </>
                    ) : (
                      <div className="flex justify-between items-center px-4 py-3 bg-green-50 dark:bg-green-950/30">
                        <span className="text-sm font-medium text-green-700 dark:text-green-400">
                          Exonerado (Valor ≤ $200)
                        </span>
                        <span className="font-semibold text-green-700 dark:text-green-400">$0.00</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Final Total */}
                <div className="border-2 border-primary rounded-lg overflow-hidden">
                  <div className="bg-primary text-primary-foreground px-4 py-4 flex justify-between items-center">
                    <span className="text-lg font-bold">TOTAL FINAL A PAGAR</span>
                    <span className="text-2xl font-bold">${calculation.totalFinal.toFixed(2)}</span>
                  </div>
                </div>

                {/* Disclaimer */}
                <div className="px-4 py-3 text-xs bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                  <p className="flex items-start gap-2 text-yellow-800 dark:text-yellow-200">
                    <span className="mt-0.5">⚠️</span>
                    <span>
                      Tarifas basadas en estimaciones, los costos finales pueden variar según aduana y valor declarado real.
                    </span>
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
