import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { calculatePackageTariff } from "@/lib/tariffCalculator";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export default function ShippingCalculator() {
  const [weight, setWeight] = useState("");
  const [weightUnit, setWeightUnit] = useState("kg");
  const [declaredValue, setDeclaredValue] = useState("");
  const [calculating, setCalculating] = useState(false);
  const [result, setResult] = useState<any>(null);

  // Listen for real-time updates to tariffs
  useEffect(() => {
    const channel = supabase
      .channel('tariff-changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'tariffs'
        },
        () => {
          // Recalculate if we have current values
          if (weight && declaredValue) {
            handleCalculate();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [weight, declaredValue, weightUnit]);

  const handleCalculate = async () => {
    if (!weight || !declaredValue) {
      toast.error("Por favor completa todos los campos");
      return;
    }

    setCalculating(true);
    try {
      const weightInKg = weightUnit === "lb" ? parseFloat(weight) * 0.453592 : parseFloat(weight);
      const value = parseFloat(declaredValue);

      const calculation = await calculatePackageTariff(weightInKg, null, value, "pickup");
      
      if (calculation) {
        setResult(calculation);
      } else {
        toast.error("No se pudo calcular el costo. Por favor intenta nuevamente.");
      }
    } catch (error) {
      console.error("Error calculating:", error);
      toast.error("Error al calcular el envío");
    } finally {
      setCalculating(false);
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
              Calcula el precio de tu envío
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Weight Input */}
            <div className="flex gap-2">
              <div className="flex-1">
                <Label htmlFor="weight">Peso</Label>
                <Input
                  id="weight"
                  type="number"
                  placeholder="1"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  min="0.1"
                  step="0.1"
                />
              </div>
              <div className="w-24">
                <Label htmlFor="unit">Unidad</Label>
                <Select value={weightUnit} onValueChange={setWeightUnit}>
                  <SelectTrigger id="unit">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="kg">KG</SelectItem>
                    <SelectItem value="lb">LB</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Declared Value Input */}
            <div>
              <Label htmlFor="value">Valor Declarado (USD)</Label>
              <Input
                id="value"
                type="number"
                placeholder="20"
                value={declaredValue}
                onChange={(e) => setDeclaredValue(e.target.value)}
                min="0"
                step="0.01"
              />
            </div>

            {/* Calculate Button */}
            <Button 
              onClick={handleCalculate} 
              className="w-full h-12 text-lg"
              disabled={calculating}
            >
              {calculating ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Calculando...
                </>
              ) : (
                "CALCULAR"
              )}
            </Button>

            {/* Results */}
            {result && (
              <div className="space-y-6 pt-4">
                {/* Summary Cards */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-muted p-4 rounded-lg">
                    <div className="text-2xl font-bold text-primary">
                      ${parseFloat(declaredValue).toFixed(2)}
                    </div>
                    <div className="text-sm text-muted-foreground">Valor Declarado</div>
                  </div>
                  <div className="bg-muted p-4 rounded-lg">
                    <div className="text-2xl font-bold text-primary">
                      ${(parseFloat(declaredValue) + result.customs_cost).toFixed(2)}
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
                    <span>Cargos</span>
                    <span>USD</span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Transporte ({result.billable_weight} kg)</span>
                      <span className="font-semibold">${result.weight_cost.toFixed(2)}</span>
                    </div>
                    {result.calculation_details.custom_charges.map((charge, idx) => (
                      <div key={idx} className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">{charge.name}</span>
                        <span className="font-semibold">${charge.amount.toFixed(2)}</span>
                      </div>
                    ))}
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Manejo de Aduanas</span>
                      <span className="font-semibold">${result.customs_cost.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Delivery</span>
                      <span className="font-semibold">${result.delivery_cost.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Impuestos</span>
                      <span className="font-semibold">$0.00</span>
                    </div>
                  </div>

                  <div className="bg-muted px-4 py-3 flex justify-between">
                    <span>Total Cargos Boxifly</span>
                    <span className="font-semibold">
                      ${(result.weight_cost + result.customs_cost + result.delivery_cost + result.custom_charges_total).toFixed(2)}
                    </span>
                  </div>
                  <div className="bg-muted px-4 py-3 flex justify-between">
                    <span>Total Cargos Gubernamentales</span>
                    <span className="font-semibold">$0.00</span>
                  </div>
                  
                  <div className="bg-primary text-primary-foreground px-4 py-3 flex justify-between font-bold text-lg">
                    <span>Total Cargos</span>
                    <span>${result.final_cost.toFixed(2)}</span>
                  </div>
                </div>

                {/* Disclaimer */}
                <p className="text-xs text-muted-foreground text-center">
                  El precio indicado arriba es solo una estimación de los cargos de flete y aduanas.
                  Te recomendamos que los costos finales pueden variar dependiendo de las declaraciones
                  aduaneras reales y/o otros cargos.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
