import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { calculatePackageTariff, TariffCalculation } from "@/lib/tariffCalculator";
import { TARIFF_CONFIG } from "@/lib/tariffConfig";
import { toast } from "sonner";
import { Package, DollarSign, Truck, Shield, Calculator, Info, Copy, FileText, Mail, Phone } from "lucide-react";
import jsPDF from "jspdf";

export default function ShippingCalculator() {
  // Inputs
  const [weight, setWeight] = useState<string>("1");
  const [value, setValue] = useState<string>("200");
  const [deliveryType, setDeliveryType] = useState<"pickup" | "delivery">("pickup");
  const [deliveryCity, setDeliveryCity] = useState<string>("");
  const [includeGuarantee, setIncludeGuarantee] = useState<boolean>(false);
  const [includeMiamiPickup, setIncludeMiamiPickup] = useState<boolean>(false);
  
  // Estados
  const [calculation, setCalculation] = useState<TariffCalculation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showHighValueModal, setShowHighValueModal] = useState(false);
  
  // Validaciones
  const weightNum = parseFloat(weight) || 0;
  const valueNum = parseFloat(value) || 0;
  
  const isValid = 
    weightNum >= TARIFF_CONFIG.limits.minWeight && 
    valueNum >= 0;

  // Cálculo en tiempo real
  useEffect(() => {
    const calculateInRealTime = async () => {
      if (!isValid) {
        setCalculation(null);
        return;
      }
      
      // Modal para valores > 2000
      if (valueNum > TARIFF_CONFIG.limits.maxValueAutoCalc) {
        setShowHighValueModal(true);
        setCalculation(null);
        return;
      }

      setIsLoading(true);
      try {
        const result = await calculatePackageTariff(
          weightNum,
          valueNum,
          deliveryType,
          deliveryCity,
          includeGuarantee,
          includeMiamiPickup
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

    const timer = setTimeout(() => {
      calculateInRealTime();
    }, 300);

    return () => clearTimeout(timer);
  }, [weight, value, deliveryType, deliveryCity, includeGuarantee, includeMiamiPickup, isValid, weightNum, valueNum]);

  // Limpiar formulario
  const handleClear = () => {
    setWeight("1");
    setValue("200");
    setDeliveryType("pickup");
    setDeliveryCity("");
    setIncludeGuarantee(false);
    setIncludeMiamiPickup(false);
    setCalculation(null);
  };

  // Copiar al portapapeles
  const handleCopy = () => {
    if (!calculation) return;
    
    const text = `
COTIZACIÓN BOXIFLY
==================
Peso original: ${calculation.originalWeight} kg
Peso redondeado: ${calculation.roundedWeight} kg
Valor declarado: $${calculation.declaredValue.toFixed(2)}
Tipo de entrega: ${calculation.deliveryType === 'pickup' ? 'Retiro en tienda' : 'Envío a domicilio'}
${calculation.deliveryCity ? `Ciudad: ${calculation.deliveryCity}` : ''}

CARGOS DE TRANSPORTE
- Flete: $${calculation.freight_cost.toFixed(2)}
- Combustible: $${calculation.fuel_cost.toFixed(2)}
- Manejo Aduanal: $${calculation.customs_handling_cost.toFixed(2)}
TOTAL TRANSPORTE: $${calculation.total_transport_charges.toFixed(2)}

${calculation.applies_taxes ? `CARGOS GUBERNAMENTALES
- Seguro: $${calculation.insurance_cost.toFixed(2)}
- Valor CIF: $${calculation.cif_value.toFixed(2)}
- Ad Valorem (${(calculation.ad_valorem_rate * 100).toFixed(0)}%): $${calculation.ad_valorem_tax.toFixed(2)}
- IGV (18%): $${calculation.igv_tax.toFixed(2)}
- IPM (2%): $${calculation.ipm_tax.toFixed(2)}
TOTAL IMPUESTOS: $${calculation.total_government_charges.toFixed(2)}
` : 'CARGOS GUBERNAMENTALES: No aplican (valor ≤ $200)'}

SERVICIOS ADICIONALES
- Programa de Garantía: $${calculation.guarantee_cost.toFixed(2)}
- Recojo Miami: $${calculation.miami_pickup_cost.toFixed(2)}
- Envío a domicilio: $${calculation.delivery_cost.toFixed(2)}
TOTAL SERVICIOS: $${calculation.total_additional_services.toFixed(2)}

TOTAL FINAL: $${calculation.final_cost.toFixed(2)}

${TARIFF_CONFIG.texts.disclaimer}
    `.trim();
    
    navigator.clipboard.writeText(text);
    toast.success("Cotización copiada al portapapeles");
  };

  // Exportar a PDF
  const handleExportPDF = () => {
    if (!calculation) return;
    
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPos = 20;
    
    // Título
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("COTIZACIÓN BOXIFLY", pageWidth / 2, yPos, { align: "center" });
    yPos += 15;
    
    // Resumen
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("RESUMEN", 20, yPos);
    yPos += 7;
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Peso original: ${calculation.originalWeight} kg`, 20, yPos);
    yPos += 5;
    doc.text(`Peso redondeado: ${calculation.roundedWeight} kg`, 20, yPos);
    yPos += 5;
    doc.text(`Valor declarado: $${calculation.declaredValue.toFixed(2)}`, 20, yPos);
    yPos += 5;
    doc.text(`Tipo de entrega: ${calculation.deliveryType === 'pickup' ? 'Retiro en tienda' : 'Envío a domicilio'}`, 20, yPos);
    yPos += 5;
    if (calculation.deliveryCity) {
      doc.text(`Ciudad: ${calculation.deliveryCity}`, 20, yPos);
      yPos += 5;
    }
    yPos += 5;
    
    // Cargos de transporte
    doc.setFont("helvetica", "bold");
    doc.text("CARGOS DE TRANSPORTE", 20, yPos);
    yPos += 7;
    
    doc.setFont("helvetica", "normal");
    doc.text(`Flete: $${calculation.freight_cost.toFixed(2)}`, 25, yPos);
    yPos += 5;
    doc.text(`Combustible: $${calculation.fuel_cost.toFixed(2)}`, 25, yPos);
    yPos += 5;
    doc.text(`Manejo Aduanal: $${calculation.customs_handling_cost.toFixed(2)}`, 25, yPos);
    yPos += 5;
    
    doc.setFont("helvetica", "bold");
    doc.text(`TOTAL TRANSPORTE: $${calculation.total_transport_charges.toFixed(2)}`, 20, yPos);
    yPos += 10;
    
    // Cargos gubernamentales
    if (calculation.applies_taxes) {
      doc.setFont("helvetica", "bold");
      doc.text("CARGOS GUBERNAMENTALES", 20, yPos);
      yPos += 7;
      
      doc.setFont("helvetica", "normal");
      doc.text(`Seguro: $${calculation.insurance_cost.toFixed(2)}`, 25, yPos);
      yPos += 5;
      doc.text(`Valor CIF: $${calculation.cif_value.toFixed(2)}`, 25, yPos);
      yPos += 5;
      doc.text(`Ad Valorem (${(calculation.ad_valorem_rate * 100).toFixed(0)}%): $${calculation.ad_valorem_tax.toFixed(2)}`, 25, yPos);
      yPos += 5;
      doc.text(`IGV (18%): $${calculation.igv_tax.toFixed(2)}`, 25, yPos);
      yPos += 5;
      doc.text(`IPM (2%): $${calculation.ipm_tax.toFixed(2)}`, 25, yPos);
      yPos += 5;
      
      doc.setFont("helvetica", "bold");
      doc.text(`TOTAL IMPUESTOS: $${calculation.total_government_charges.toFixed(2)}`, 20, yPos);
      yPos += 10;
    }
    
    // Servicios adicionales
    doc.setFont("helvetica", "bold");
    doc.text("SERVICIOS ADICIONALES", 20, yPos);
    yPos += 7;
    
    doc.setFont("helvetica", "normal");
    doc.text(`Programa de Garantía: $${calculation.guarantee_cost.toFixed(2)}`, 25, yPos);
    yPos += 5;
    doc.text(`Recojo Miami: $${calculation.miami_pickup_cost.toFixed(2)}`, 25, yPos);
    yPos += 5;
    doc.text(`Envío a domicilio: $${calculation.delivery_cost.toFixed(2)}`, 25, yPos);
    yPos += 5;
    
    doc.setFont("helvetica", "bold");
    doc.text(`TOTAL SERVICIOS: $${calculation.total_additional_services.toFixed(2)}`, 20, yPos);
    yPos += 15;
    
    // Total final
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text(`TOTAL FINAL A PAGAR: $${calculation.final_cost.toFixed(2)}`, 20, yPos);
    yPos += 15;
    
    // Disclaimer
    doc.setFontSize(8);
    doc.setFont("helvetica", "italic");
    const disclaimerLines = doc.splitTextToSize(TARIFF_CONFIG.texts.disclaimer, pageWidth - 40);
    doc.text(disclaimerLines, 20, yPos);
    
    doc.save(`cotizacion-boxifly-${Date.now()}.pdf`);
    toast.success("PDF descargado exitosamente");
  };

  // Lista de ciudades
  const allCities = [
    ...TARIFF_CONFIG.cityRoutes.route30,
    ...TARIFF_CONFIG.cityRoutes.route40,
  ].sort();

  return (
    <TooltipProvider>
      {/* Modal para valores > $2000 */}
      <Dialog open={showHighValueModal} onOpenChange={setShowHighValueModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <DollarSign className="h-6 w-6 text-primary" />
              Cotización Personalizada Requerida
            </DialogTitle>
            <DialogDescription className="pt-4 text-base">
              {TARIFF_CONFIG.texts.highValueModal}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4" />
              <span>{TARIFF_CONFIG.texts.contactEmail}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Phone className="h-4 w-4" />
              <span>{TARIFF_CONFIG.texts.contactPhone}</span>
            </div>
          </div>
          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setShowHighValueModal(false)}>
              Entendido
            </Button>
            <Button asChild>
              <a href={`mailto:${TARIFF_CONFIG.texts.contactEmail}`}>
                Solicitar Cotización
              </a>
            </Button>
          </DialogFooter>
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
              Calculadora de Envíos Boxifly
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Sistema completo con tarifas de transporte, impuestos, garantía, envío a domicilio y recojo en Miami.
              Calcula tu cotización en tiempo real con todas las reglas SUNAT.
            </p>
          </div>

          <Card className="max-w-6xl mx-auto shadow-2xl border-0 bg-card/80 backdrop-blur">
            <CardHeader className="border-b bg-muted/30">
              <CardTitle className="text-center text-2xl flex items-center justify-center gap-2">
                <Package className="w-6 h-6 text-primary" />
                Cotizador Profesional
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
                    onChange={(e) => setWeight(e.target.value)}
                    className="h-12 text-lg transition-all group-hover:border-primary"
                    placeholder="Ej: 5.5"
                  />
                  <p className="text-xs text-muted-foreground">
                    Peso mínimo: {TARIFF_CONFIG.limits.minWeight} kg (se redondea a incrementos de {TARIFF_CONFIG.limits.weightRoundingIncrement} kg)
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
                    onChange={(e) => setValue(e.target.value)}
                    className="h-12 text-lg transition-all group-hover:border-primary"
                    placeholder="Ej: 500"
                  />
                  <p className="text-xs text-muted-foreground">
                    Máximo ${TARIFF_CONFIG.limits.maxValueAutoCalc} para cálculo automático
                  </p>
                </div>
              </div>

              {/* Delivery Type */}
              <div className="space-y-4">
                <Label className="flex items-center gap-2 text-base">
                  <Truck className="w-4 h-4 text-primary" />
                  Tipo de entrega
                </Label>
                <RadioGroup value={deliveryType} onValueChange={(v) => setDeliveryType(v as "pickup" | "delivery")} className="grid md:grid-cols-2 gap-4">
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
                        <p className="text-xs text-muted-foreground">Cargo adicional según ciudad</p>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* City Selector (solo si delivery) */}
              {deliveryType === 'delivery' && (
                <div className="space-y-2">
                  <Label htmlFor="city" className="flex items-center gap-2 text-base">
                    <Truck className="w-4 h-4 text-primary" />
                    Selecciona tu ciudad
                  </Label>
                  <Select value={deliveryCity} onValueChange={setDeliveryCity}>
                    <SelectTrigger className="h-12 text-lg">
                      <SelectValue placeholder="Selecciona una ciudad" />
                    </SelectTrigger>
                    <SelectContent>
                      {allCities.map((city) => (
                        <SelectItem key={city} value={city}>
                          {city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Ruta 30 (Lima/GAM) o Ruta 40 (Capitales de departamento)
                  </p>
                </div>
              )}

              {/* Checkboxes */}
              <div className="space-y-4">
                {/* Guarantee Program */}
                <div className="rounded-xl border-2 border-primary/20 bg-primary/5 p-6 space-y-4 transition-all hover:border-primary/40">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="guarantee"
                      checked={includeGuarantee}
                      onCheckedChange={(checked) => setIncludeGuarantee(checked as boolean)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <Label htmlFor="guarantee" className="text-base font-semibold cursor-pointer flex items-center gap-2">
                        <Shield className="w-5 h-5 text-primary" />
                        Programa de Garantía y Devoluciones
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info className="w-4 h-4 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent className="max-w-sm">
                            <p className="font-semibold mb-2">Cálculo de Garantía:</p>
                            <ul className="text-xs space-y-1">
                              <li>• Valor ≤ $100: Tarifa fija ${TARIFF_CONFIG.guarantee.fixedRate}</li>
                              <li>• $100 - $1500: ${TARIFF_CONFIG.guarantee.midTierRatePer100} por cada $100</li>
                              <li>• Valor &gt; $1500: {TARIFF_CONFIG.guarantee.highTierRate * 100}% del valor</li>
                            </ul>
                          </TooltipContent>
                        </Tooltip>
                      </Label>
                      <p className="text-sm text-muted-foreground mt-1">
                        Protege tu envío con cobertura adicional
                      </p>
                    </div>
                  </div>
                </div>

                {/* Miami Pickup */}
                <div className="rounded-xl border-2 border-blue-500/20 bg-blue-500/5 p-6 space-y-4 transition-all hover:border-blue-500/40">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="miamiPickup"
                      checked={includeMiamiPickup}
                      onCheckedChange={(checked) => setIncludeMiamiPickup(checked as boolean)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <Label htmlFor="miamiPickup" className="text-base font-semibold cursor-pointer flex items-center gap-2">
                        <Package className="w-5 h-5 text-blue-500" />
                        Recojo en Almacén Miami
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info className="w-4 h-4 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent className="max-w-sm">
                            <p className="font-semibold mb-2">Recojo Miami:</p>
                            <ul className="text-xs space-y-1">
                              <li>• Base 1kg: ${TARIFF_CONFIG.miamiPickup.baseRate}</li>
                              <li>• Kg adicional: ${TARIFF_CONFIG.miamiPickup.additionalKgRate}/kg</li>
                              <li>• ≥ {TARIFF_CONFIG.miamiPickup.bulkThreshold}kg: ${TARIFF_CONFIG.miamiPickup.bulkRate} (tarifa fija)</li>
                              <li>• {TARIFF_CONFIG.miamiPickup.usaTaxNote}</li>
                            </ul>
                          </TooltipContent>
                        </Tooltip>
                      </Label>
                      <p className="text-sm text-muted-foreground mt-1">
                        Servicio de recolección en nuestro almacén de Miami
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <Button 
                  onClick={handleClear} 
                  variant="outline" 
                  className="flex-1"
                  size="lg"
                >
                  Limpiar
                </Button>
                {calculation && (
                  <>
                    <Button 
                      onClick={handleCopy} 
                      variant="outline" 
                      size="lg"
                      className="gap-2"
                    >
                      <Copy className="w-4 h-4" />
                      Copiar
                    </Button>
                    <Button 
                      onClick={handleExportPDF} 
                      variant="default" 
                      size="lg"
                      className="gap-2"
                    >
                      <FileText className="w-4 h-4" />
                      Exportar PDF
                    </Button>
                  </>
                )}
              </div>

              {/* Results Section */}
              {calculation && (
                <div className="space-y-6 pt-6 animate-fade-in border-t-2">
                  {/* Summary Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-4 text-center border border-primary/20">
                      <p className="text-sm text-muted-foreground mb-1">Peso Original</p>
                      <p className="text-2xl font-bold text-primary">
                        {calculation.originalWeight.toFixed(2)} kg
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-4 text-center border border-primary/20">
                      <p className="text-sm text-muted-foreground mb-1">Peso Redondeado</p>
                      <p className="text-2xl font-bold text-primary">
                        {calculation.roundedWeight.toFixed(2)} kg
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-4 text-center border border-primary/20">
                      <p className="text-sm text-muted-foreground mb-1">Valor Declarado</p>
                      <p className="text-2xl font-bold text-primary">
                        ${calculation.declaredValue.toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-4 text-center border border-primary/20">
                      <p className="text-sm text-muted-foreground mb-1">Entrega</p>
                      <p className="text-lg font-bold text-primary">
                        {calculation.deliveryType === 'pickup' ? 'Retiro' : calculation.deliveryCity}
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
                        <div className="flex items-center gap-2">
                          <span className="font-medium">Transporte (Flete)</span>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent className="max-w-md">
                              <p className="text-xs">{calculation.freight_formula}</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <span className="text-lg font-bold">${calculation.freight_cost.toFixed(2)}</span>
                      </div>
                      
                      <div className="flex justify-between items-center px-6 py-4 hover:bg-muted/50 transition-colors">
                        <span className="font-medium">Combustible</span>
                        <span className="text-lg font-bold text-muted-foreground">${calculation.fuel_cost.toFixed(2)}</span>
                      </div>

                      <div className="flex justify-between items-center px-6 py-4 hover:bg-muted/50 transition-colors">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">Manejo de Aduana</span>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent className="max-w-md">
                              <p className="text-xs">{calculation.customs_handling_formula}</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <span className="text-lg font-bold">${calculation.customs_handling_cost.toFixed(2)}</span>
                      </div>

                      <div className="flex justify-between items-center px-6 py-4 bg-blue-50 dark:bg-blue-950/20">
                        <span className="font-bold text-blue-700 dark:text-blue-400">Total Cargos de Transporte</span>
                        <span className="text-xl font-bold text-blue-700 dark:text-blue-400">
                          ${calculation.total_transport_charges.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* CARGOS GUBERNAMENTALES */}
                  {calculation.applies_taxes && (
                    <div className="rounded-xl overflow-hidden border-2 shadow-lg">
                      <div className="bg-gradient-to-r from-amber-500 to-amber-600 px-6 py-4 flex justify-between items-center text-white">
                        <span className="font-bold text-lg">CARGOS GUBERNAMENTALES</span>
                        <span className="font-semibold">USD</span>
                      </div>
                      
                      <div className="divide-y bg-card">
                        <div className="flex justify-between items-center px-6 py-4 bg-amber-50 dark:bg-amber-950/20">
                          <div className="flex items-center gap-2">
                            <div className="flex flex-col">
                              <span className="font-medium">Valor CIF</span>
                              <span className="text-xs text-muted-foreground">
                                (Valor + Flete + Seguro)
                              </span>
                            </div>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                              </TooltipTrigger>
                              <TooltipContent className="max-w-md">
                                <p className="text-xs">{calculation.cif_formula}</p>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <span className="text-lg font-bold">${calculation.cif_value.toFixed(2)}</span>
                        </div>
                        
                        <div className="flex justify-between items-center px-6 py-4 hover:bg-muted/50 transition-colors">
                          <div className="flex items-center gap-2">
                            <div className="flex flex-col">
                              <span className="font-medium">Impuesto de Importación (Ad Valorem)</span>
                              <span className="text-xs text-muted-foreground">
                                {(calculation.ad_valorem_rate * 100).toFixed(0)}% del CIF
                              </span>
                            </div>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                              </TooltipTrigger>
                              <TooltipContent className="max-w-md">
                                <p className="text-xs">{calculation.ad_valorem_formula}</p>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <span className="text-lg font-bold">${calculation.ad_valorem_tax.toFixed(2)}</span>
                        </div>

                        <div className="flex justify-between items-center px-6 py-4 hover:bg-muted/50 transition-colors">
                          <div className="flex items-center gap-2">
                            <div className="flex flex-col">
                              <span className="font-medium">IGV</span>
                              <span className="text-xs text-muted-foreground">
                                18% de (CIF + Ad Valorem)
                              </span>
                            </div>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                              </TooltipTrigger>
                              <TooltipContent className="max-w-md">
                                <p className="text-xs">{calculation.igv_formula}</p>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <span className="text-lg font-bold">${calculation.igv_tax.toFixed(2)}</span>
                        </div>

                        <div className="flex justify-between items-center px-6 py-4 hover:bg-muted/50 transition-colors">
                          <div className="flex items-center gap-2">
                            <div className="flex flex-col">
                              <span className="font-medium">IPM</span>
                              <span className="text-xs text-muted-foreground">
                                2% del CIF
                              </span>
                            </div>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                              </TooltipTrigger>
                              <TooltipContent className="max-w-md">
                                <p className="text-xs">{calculation.ipm_formula}</p>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <span className="text-lg font-bold">${calculation.ipm_tax.toFixed(2)}</span>
                        </div>

                        <div className="flex justify-between items-center px-6 py-4 bg-amber-50 dark:bg-amber-950/20">
                          <span className="font-bold text-amber-700 dark:text-amber-400">Total Cargos Gubernamentales</span>
                          <span className="text-xl font-bold text-amber-700 dark:text-amber-400">
                            ${calculation.total_government_charges.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SERVICIOS ADICIONALES */}
                  {calculation.total_additional_services > 0 && (
                    <div className="rounded-xl overflow-hidden border-2 shadow-lg">
                      <div className="bg-gradient-to-r from-green-500 to-green-600 px-6 py-4 flex justify-between items-center text-white">
                        <span className="font-bold text-lg">SERVICIOS ADICIONALES</span>
                        <span className="font-semibold">USD</span>
                      </div>
                      
                      <div className="divide-y bg-card">
                        {calculation.guarantee_cost > 0 && (
                          <div className="flex justify-between items-center px-6 py-4 hover:bg-muted/50 transition-colors">
                            <div className="flex items-center gap-2">
                              <Shield className="w-5 h-5 text-green-600 dark:text-green-400" />
                              <span className="font-medium text-green-700 dark:text-green-400">
                                Programa de Garantía y Devoluciones
                              </span>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                                </TooltipTrigger>
                                <TooltipContent className="max-w-md">
                                  <p className="text-xs">{calculation.guarantee_formula}</p>
                                </TooltipContent>
                              </Tooltip>
                            </div>
                            <span className="text-lg font-bold text-green-700 dark:text-green-400">
                              ${calculation.guarantee_cost.toFixed(2)}
                            </span>
                          </div>
                        )}
                        
                        {calculation.miami_pickup_cost > 0 && (
                          <div className="flex justify-between items-center px-6 py-4 hover:bg-muted/50 transition-colors">
                            <div className="flex items-center gap-2">
                              <Package className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                              <span className="font-medium">Recojo en Almacén Miami</span>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                                </TooltipTrigger>
                                <TooltipContent className="max-w-md">
                                  <p className="text-xs">{calculation.miami_pickup_formula}</p>
                                </TooltipContent>
                              </Tooltip>
                            </div>
                            <span className="text-lg font-bold">${calculation.miami_pickup_cost.toFixed(2)}</span>
                          </div>
                        )}
                        
                        {calculation.delivery_cost > 0 && (
                          <div className="flex justify-between items-center px-6 py-4 hover:bg-muted/50 transition-colors">
                            <div className="flex items-center gap-2">
                              <Truck className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                              <span className="font-medium">Envío a Domicilio</span>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                                </TooltipTrigger>
                                <TooltipContent className="max-w-md">
                                  <p className="text-xs">{calculation.delivery_formula}</p>
                                </TooltipContent>
                              </Tooltip>
                            </div>
                            <span className="text-lg font-bold">${calculation.delivery_cost.toFixed(2)}</span>
                          </div>
                        )}

                        <div className="flex justify-between items-center px-6 py-4 bg-green-50 dark:bg-green-950/20">
                          <span className="font-bold text-green-700 dark:text-green-400">Total Servicios Adicionales</span>
                          <span className="text-xl font-bold text-green-700 dark:text-green-400">
                            ${calculation.total_additional_services.toFixed(2)}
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
                        {TARIFF_CONFIG.texts.disclaimer}
                      </span>
                    </p>
                    <p className="text-sm text-yellow-700 dark:text-yellow-300 italic pl-9">
                      {TARIFF_CONFIG.texts.taxNote}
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
    </TooltipProvider>
  );
}
