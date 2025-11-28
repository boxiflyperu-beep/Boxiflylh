import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Calculation {
  // Datos de entrada
  weightKg: number;
  declaredValue: number;
  
  // Costos internos
  providerFreight: number;
  providerGuide: number;
  internalCosts: number;
  
  // Tarifas al cliente
  customerFreight: number;
  customerGuide: number;
  
  // Impuestos
  cifValue: number;
  adValorem: number;
  igv: number;
  ipm: number;
  totalTaxes: number;
  
  // Totales
  totalCost: number;
  minimumPrice: number;
  recommendedPrice: number;
  margin: number;
}

export default function ShippingCalculator() {
  const [weight, setWeight] = useState<number>(1);
  const [weightUnit, setWeightUnit] = useState<"kg" | "lb">("kg");
  const [value, setValue] = useState<number>(200);
  const [calculation, setCalculation] = useState<Calculation | null>(null);

  // Convertir libras a kg si es necesario
  const convertToKg = (weight: number, unit: "kg" | "lb"): number => {
    return unit === "lb" ? weight * 0.453592 : weight;
  };

  // Calcular flete al cliente según valor y peso
  const calculateCustomerFreight = (kg: number, value: number): number => {
    if (value < 100) {
      // Flete: $10/kg, incrementos de $5 cada 0.5 kg, mínimo 1 kg y máximo 5 kg
      const effectiveKg = Math.max(1, Math.min(5, kg));
      const baseKg = Math.floor(effectiveKg);
      const extraHalfKg = Math.ceil((effectiveKg - baseKg) / 0.5);
      return baseKg * 10 + extraHalfKg * 5;
    }
    
    // Valor ≥ $100
    if (kg <= 2.5) return kg * 10;
    if (kg <= 9) return kg * 10;
    if (kg <= 19) return kg * 9;
    return kg * 9; // 20 kg o más
  };

  // Calcular guía al cliente según valor y peso
  const calculateCustomerGuide = (kg: number, value: number): number => {
    if (value < 100) return 10;
    
    // Valor ≥ $100
    if (kg <= 2.5) return 12;
    if (kg <= 9) return 15;
    if (kg <= 19) return 20;
    return 30; // 20 kg o más
  };

  const calculateCost = () => {
    // Validaciones de input
    if (!weight || weight <= 0) {
      alert("Por favor ingresa un peso válido mayor a 0");
      return;
    }
    
    if (weight < 0.5 || weight > 50) {
      alert("El peso debe estar entre 0.5 kg y 50 kg");
      return;
    }
    
    if (!value || value < 0) {
      alert("Por favor ingresa un valor declarado válido (0 o mayor)");
      return;
    }

    const weightKg = convertToKg(weight, weightUnit);

    // 1. Costos internos del negocio
    const providerFreight = weightKg * 5.50;
    const providerGuide = 5;
    const internalCosts = 4.50;

    // 2. Tarifas al cliente
    const customerFreight = calculateCustomerFreight(weightKg, value);
    const customerGuide = calculateCustomerGuide(weightKg, value);

    // 3. Valor CIF = Valor declarado + Flete proveedor + Guía proveedor
    const cifValue = value + providerFreight + providerGuide;

    // 4. Impuestos aduaneros (solo si valor > $200)
    let adValorem = 0;
    let igv = 0;
    let ipm = 0;
    let totalTaxes = 0;

    if (value > 200) {
      adValorem = cifValue * 0.04; // 4%
      igv = cifValue * 0.16; // 16%
      ipm = cifValue * 0.02; // 2%
      totalTaxes = adValorem + igv + ipm; // Total 22%
    }

    // 5. Costo total para el negocio
    const totalInternalCost = providerFreight + providerGuide + internalCosts + totalTaxes;

    // 6. Precio al cliente
    const totalCost = customerFreight + customerGuide + totalTaxes;

    // 7. Precio mínimo (cubrir costos)
    const minimumPrice = totalInternalCost;

    // 8. Precio recomendado (25-40% margen)
    const recommendedPrice = totalInternalCost * 1.35; // 35% margen promedio

    // 9. Margen actual
    const margin = totalCost > 0 ? ((totalCost - totalInternalCost) / totalCost) * 100 : 0;

    setCalculation({
      weightKg,
      declaredValue: value,
      providerFreight,
      providerGuide,
      internalCosts,
      customerFreight,
      customerGuide,
      cifValue,
      adValorem,
      igv,
      ipm,
      totalTaxes,
      totalCost,
      minimumPrice,
      recommendedPrice,
      margin,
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
              <Label htmlFor="weight">Peso del paquete</Label>
              <div className="flex gap-2">
                <Input
                  id="weight"
                  type="number"
                  value={weight}
                  min={0.5}
                  max={50}
                  step={0.1}
                  onChange={(e) => setWeight(parseFloat(e.target.value) || 0)}
                  required
                  className="flex-1"
                />
                <Select value={weightUnit} onValueChange={(value) => setWeightUnit(value as "kg" | "lb")}>
                  <SelectTrigger className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="kg">Kg</SelectItem>
                    <SelectItem value="lb">Lb</SelectItem>
                  </SelectContent>
                </Select>
              </div>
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
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-muted p-4 rounded-lg">
                    <div className="text-2xl font-bold text-primary">
                      ${calculation.totalCost.toFixed(2)}
                    </div>
                    <div className="text-sm text-muted-foreground">Precio al Cliente</div>
                  </div>
                  <div className="bg-muted p-4 rounded-lg">
                    <div className="text-2xl font-bold text-primary">
                      ${calculation.minimumPrice.toFixed(2)}
                    </div>
                    <div className="text-sm text-muted-foreground">Precio Mínimo</div>
                  </div>
                  <div className="bg-muted p-4 rounded-lg">
                    <div className="text-2xl font-bold text-primary">
                      {calculation.margin.toFixed(1)}%
                    </div>
                    <div className="text-sm text-muted-foreground">Margen Actual</div>
                  </div>
                </div>

                {/* Internal Costs Breakdown */}
                <div className="border rounded-lg overflow-hidden">
                  <div className="bg-muted px-4 py-3 flex justify-between font-semibold">
                    <span>Costos Internos del Negocio</span>
                    <span>USD</span>
                  </div>
                  
                  <div className="divide-y">
                    <div className="flex justify-between items-center px-4 py-3">
                      <span className="text-sm text-muted-foreground">
                        Flete Proveedor ({calculation.weightKg.toFixed(2)} kg × $5.50)
                      </span>
                      <span className="font-semibold">${calculation.providerFreight.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center px-4 py-3">
                      <span className="text-sm text-muted-foreground">
                        Manejo Aduanal / Guía Proveedor
                      </span>
                      <span className="font-semibold">${calculation.providerGuide.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center px-4 py-3">
                      <span className="text-sm text-muted-foreground">
                        Gastos Internos (embalaje, marketing, web)
                      </span>
                      <span className="font-semibold">${calculation.internalCosts.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Customer Charges Breakdown */}
                <div className="border rounded-lg overflow-hidden">
                  <div className="bg-primary text-primary-foreground px-4 py-3 flex justify-between font-semibold">
                    <span>Tarifas al Cliente</span>
                    <span>USD</span>
                  </div>
                  
                  <div className="divide-y">
                    <div className="flex justify-between items-center px-4 py-3">
                      <span className="text-sm text-muted-foreground">
                        Flete ({calculation.weightKg.toFixed(2)} kg)
                      </span>
                      <span className="font-semibold">${calculation.customerFreight.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center px-4 py-3">
                      <span className="text-sm text-muted-foreground">
                        Guía (incluye IGV)
                      </span>
                      <span className="font-semibold">${calculation.customerGuide.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Taxes Breakdown */}
                {calculation.totalTaxes > 0 && (
                  <div className="border rounded-lg overflow-hidden">
                    <div className="bg-muted px-4 py-3 flex justify-between font-semibold">
                      <span>Impuestos Aduaneros</span>
                      <span>USD</span>
                    </div>
                    
                    <div className="divide-y">
                      <div className="flex justify-between items-center px-4 py-3 bg-muted/50">
                        <span className="text-sm font-medium">
                          Valor CIF
                          <span className="text-xs ml-1 text-muted-foreground">(Valor + Flete + Guía)</span>
                        </span>
                        <span className="font-semibold">${calculation.cifValue.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center px-4 py-3">
                        <span className="text-sm text-muted-foreground">
                          Ad Valorem (4%)
                        </span>
                        <span className="font-semibold">${calculation.adValorem.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center px-4 py-3">
                        <span className="text-sm text-muted-foreground">
                          IGV (16%)
                        </span>
                        <span className="font-semibold">${calculation.igv.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center px-4 py-3">
                        <span className="text-sm text-muted-foreground">
                          IPM (2%)
                        </span>
                        <span className="font-semibold">${calculation.ipm.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center px-4 py-3 bg-muted/50 border-t-2">
                        <span className="text-sm font-medium">Total Impuestos (22%)</span>
                        <span className="font-semibold">${calculation.totalTaxes.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                )}

                {calculation.totalTaxes === 0 && (
                  <div className="border rounded-lg p-4 bg-green-50 dark:bg-green-950/20">
                    <p className="text-sm text-green-700 dark:text-green-400 flex items-center gap-2">
                      <span>✓</span>
                      <span>Paquete exento de impuestos aduaneros (valor ≤ $200)</span>
                    </p>
                  </div>
                )}

                {/* Final Total */}
                <div className="border rounded-lg overflow-hidden">
                  <div className="bg-primary text-primary-foreground px-4 py-4 flex justify-between font-bold text-lg">
                    <span>Total a Pagar por Cliente</span>
                    <span>${calculation.totalCost.toFixed(2)}</span>
                  </div>
                </div>

                {/* Pricing Recommendations */}
                <div className="border rounded-lg p-4 bg-blue-50 dark:bg-blue-950/20">
                  <h3 className="font-semibold mb-3 text-blue-900 dark:text-blue-100">
                    Análisis de Rentabilidad
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-blue-700 dark:text-blue-300">Precio Mínimo (cubrir costos):</span>
                      <span className="font-semibold text-blue-900 dark:text-blue-100">
                        ${calculation.minimumPrice.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-blue-700 dark:text-blue-300">Precio Recomendado (35% margen):</span>
                      <span className="font-semibold text-blue-900 dark:text-blue-100">
                        ${calculation.recommendedPrice.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-blue-200 dark:border-blue-800">
                      <span className="text-blue-700 dark:text-blue-300">Margen Objetivo (25-40%):</span>
                      <span className={`font-semibold ${
                        calculation.margin >= 25 && calculation.margin <= 40 
                          ? 'text-green-600 dark:text-green-400' 
                          : calculation.margin < 25 
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-blue-900 dark:text-blue-100'
                      }`}>
                        {calculation.margin.toFixed(1)}% 
                        {calculation.margin >= 25 && calculation.margin <= 40 && ' ✓'}
                        {calculation.margin < 25 && ' ⚠️ Bajo'}
                        {calculation.margin > 40 && ' ⚠️ Alto'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Disclaimer */}
                <div className="px-4 py-3 text-xs text-muted-foreground bg-muted/30 rounded-lg">
                  <p className="flex items-start gap-2">
                    <span className="mt-0.5">⚠️</span>
                    <span>
                      Los costos son estimaciones y pueden variar dependiendo de las declaraciones aduaneras reales, 
                      cambios en tarifas de proveedores y otros cargos aplicables. La calculadora asegura rentabilidad 
                      con un margen objetivo del 25-40%.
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
