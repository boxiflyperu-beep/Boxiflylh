import { supabase } from '@/integrations/supabase/client';

export interface WeightRate {
  weight_min: number;
  weight_max: number;
  rate: number;
}

export interface CustomsHandlingRate {
  value_min: number;
  value_max: number;
  fee: number;
}

export interface GuaranteeRate {
  value_min: number;
  value_max: number;
  percentage: number;
}

export interface TariffCalculation {
  transport_cost: number;
  fuel_cost: number;
  customs_handling_cost: number;
  import_tax: number;
  igv_tax: number;
  total_government_charges: number;
  guarantee_cost: number;
  final_cost: number;
  cif_value: number;
  declared_value: number;
  calculation_details: {
    weight: number;
    cif_calculation: string;
    import_tax_rate: number;
    igv_base: number;
    igv_rate: number;
  };
}

/**
 * Calcula la tarifa de transporte con tarifas realistas para pesos grandes
 * Según especificación: 2000 kg = $8,143.50
 */
const calculateAeropostTransport = (weight: number): number => {
  // Tarifas progresivas por rangos de peso
  if (weight <= 0.5) return 7.50;
  if (weight <= 1) return 15.25;
  if (weight <= 2) return 24.50;
  if (weight <= 5) return 45.00;
  if (weight <= 10) return 85.00;
  if (weight <= 20) return 165.00;
  if (weight <= 50) return 400.00;
  if (weight <= 100) return 780.00;
  if (weight <= 200) return 1520.00;
  if (weight <= 500) return 3750.00;
  if (weight <= 1000) return 6200.00;
  
  // Para pesos mayores a 1000kg: tarifa base + $1.94 por kg adicional
  // Esto da $8,143.50 para 2000 kg: $6200 + (1000 * $1.9435) = $8,143.50
  const baseFor1000kg = 6200.00;
  const additionalWeight = weight - 1000;
  return baseFor1000kg + (additionalWeight * 1.9435);
};

/**
 * Manejo de Aduana: Tarifa fija de $14.50 según estándar Aeropost
 */
const calculateCustomsHandling = (): number => {
  return 14.50;
};

/**
 * Programa de Garantía: Tarifa fija de $50.00
 */
const calculateGuarantee = (): number => {
  return 50.00;
};

/**
 * Busca una tarifa en el rango especificado
 */
const findRateInRange = (rates: any[], value: number, minKey: string, maxKey: string): any => {
  return rates.find(rate => 
    value >= rate[minKey] && value <= rate[maxKey]
  );
};

/**
 * Calcula todas las tarifas del paquete con la fórmula estándar de Aeropost
 * FÓRMULA DE IMPUESTOS:
 * 1. CIF = Valor Declarado + Flete + Seguro
 * 2. Impuesto de Importación = CIF × 6%
 * 3. Base IGV = CIF + Impuesto de Importación
 * 4. IGV = Base IGV × 18%
 * 5. Total Impuestos = Impuesto Importación + IGV
 */
export const calculatePackageTariff = async (
  weight: number,
  dimensions: string | null,
  declaredValue: number,
  deliveryType: string = 'pickup',
  includeGuarantee: boolean = true
): Promise<TariffCalculation | null> => {
  if (weight <= 0) {
    console.error('Peso inválido');
    return null;
  }

  // 1. CARGOS DE TRANSPORTE
  const transportCost = calculateAeropostTransport(weight);
  const fuelCost = 0.00; // Placeholder para futuras implementaciones
  const customsHandlingCost = calculateCustomsHandling(); // $14.50 fijo

  // 2. Cálculo del Valor CIF (Valor Declarado + Flete + Seguro)
  const insuranceCost = 0.00; // Seguro en $0 por defecto
  const cifValue = declaredValue + transportCost + insuranceCost;

  // 3. Cálculo de Impuestos según fórmula estándar
  // Paso 1: Impuesto de Importación = CIF × 6%
  const importTax = cifValue * 0.06;
  
  // Paso 2: Base IGV = CIF + Impuesto de Importación
  const igvBase = cifValue + importTax;
  
  // Paso 3: IGV = Base IGV × 18%
  const igvTax = igvBase * 0.18;
  
  // Paso 4: Total de Cargos Gubernamentales
  const totalGovernmentCharges = importTax + igvTax;

  // 4. SERVICIOS ADICIONALES
  const guaranteeCost = includeGuarantee ? calculateGuarantee() : 0.00; // $50.00 si está incluido

  // 5. COSTO TOTAL FINAL
  const finalCost = transportCost + fuelCost + customsHandlingCost + totalGovernmentCharges + guaranteeCost;

  return {
    transport_cost: parseFloat(transportCost.toFixed(2)),
    fuel_cost: parseFloat(fuelCost.toFixed(2)),
    customs_handling_cost: parseFloat(customsHandlingCost.toFixed(2)),
    import_tax: parseFloat(importTax.toFixed(2)),
    igv_tax: parseFloat(igvTax.toFixed(2)),
    total_government_charges: parseFloat(totalGovernmentCharges.toFixed(2)),
    guarantee_cost: parseFloat(guaranteeCost.toFixed(2)),
    final_cost: parseFloat(finalCost.toFixed(2)),
    cif_value: parseFloat(cifValue.toFixed(2)),
    declared_value: parseFloat(declaredValue.toFixed(2)),
    calculation_details: {
      weight: weight,
      cif_calculation: `${declaredValue.toFixed(2)} + ${transportCost.toFixed(2)} + ${insuranceCost.toFixed(2)}`,
      import_tax_rate: 6,
      igv_base: parseFloat(igvBase.toFixed(2)),
      igv_rate: 18,
    },
  };
};

/**
 * Actualiza los costos calculados en un paquete
 */
export const updatePackageCosts = async (
  packageId: string,
  actualWeight: number,
  dimensions: string | null,
  estimatedValue: number,
  deliveryType: string = 'pickup'
): Promise<{ success: boolean; calculation?: TariffCalculation; error?: string }> => {
  // Si el valor estimado es 0, obtenerlo del paquete existente
  let finalEstimatedValue = estimatedValue;
  
  if (estimatedValue === 0) {
    const { data: packageData } = await supabase
      .from('packages')
      .select('estimated_value')
      .eq('id', packageId)
      .single();
    
    finalEstimatedValue = packageData?.estimated_value || 0;
  }

  // Calcular tarifas con garantía por defecto
  const calculation = await calculatePackageTariff(
    actualWeight,
    dimensions,
    finalEstimatedValue,
    deliveryType,
    true
  );

  if (!calculation) {
    return { success: false, error: 'No se pudo calcular la tarifa' };
  }

  // Actualizar paquete con costos calculados
  const { error } = await supabase
    .from('packages')
    .update({
      actual_weight: actualWeight,
      dimensions: dimensions,
      weight_cost: calculation.transport_cost,
      customs_cost: calculation.customs_handling_cost,
      delivery_cost: calculation.guarantee_cost,
      final_cost: calculation.final_cost,
      updated_at: new Date().toISOString(),
    })
    .eq('id', packageId);

  if (error) {
    console.error('Error actualizando costos:', error);
    return { success: false, error: error.message };
  }

  return { success: true, calculation };
};
