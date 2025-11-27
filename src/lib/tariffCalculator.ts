import { supabase } from '@/integrations/supabase/client';

export interface TariffCalculation {
  weight_cost: number;
  guarantee_cost: number;
  customs_handling_cost: number;
  tax_cost: number;
  final_cost: number;
  cif_value: number;
  declared_value: number;
  calculation_details: {
    weight: number;
    rate_per_kg: number;
    guarantee_percentage: number;
    customs_handling_fee: number;
    tax_threshold: number;
    tax_percentage: number;
  };
}

/**
 * Calcula el costo de transporte basado en el peso
 * Ejemplo: 1kg → $15.25, 20kg → $223.5 (aproximadamente $11.17 por kg)
 */
export const calculateTransportCost = (weightKg: number, ratePerKg: number): number => {
  return weightKg * ratePerKg;
};

/**
 * Calcula todas las tarifas del paquete estilo Aeropost
 * Incluye: Transporte, Garantía y Devoluciones, Manejo de Aduanas, Impuestos
 */
export const calculatePackageTariff = async (
  weight: number,
  dimensions: string | null,
  declaredValue: number,
  deliveryType: string = 'pickup'
): Promise<TariffCalculation | null> => {
  // Obtener tarifa activa
  const { data: tariff, error } = await supabase
    .from('tariffs')
    .select('*')
    .eq('is_active', true)
    .single();

  if (error || !tariff) {
    console.error('No se encontró tarifa activa:', error);
    return null;
  }

  if (weight <= 0 || declaredValue <= 0) {
    console.error('Peso o valor declarado inválido');
    return null;
  }

  // 1. Costo de Transporte (basado en peso y tarifa por kg)
  const transportCost = calculateTransportCost(weight, tariff.base_rate_per_kg);

  // 2. Programa de Garantía y Devoluciones (2-10% del valor declarado según monto)
  // Ejemplo: 2% para valores bajos, hasta 10% para valores altos
  let guaranteePercentage = 2;
  if (declaredValue > 500) guaranteePercentage = 5;
  if (declaredValue > 1000) guaranteePercentage = 7;
  if (declaredValue > 2000) guaranteePercentage = 10;
  
  const guaranteeCost = declaredValue * (guaranteePercentage / 100);

  // 3. Manejo de Aduanas (cargo fijo o semi-fijo según peso y valor)
  // Usar el customs_percentage de la tarifa como base
  const customsHandlingCost = declaredValue * (tariff.customs_percentage / 100);

  // 4. Valor CIF = Valor declarado + Transporte + Manejo de Aduanas + Garantía
  const cifValue = declaredValue + transportCost + customsHandlingCost + guaranteeCost;

  // 5. Impuestos: 18% del CIF solo si supera el límite de exoneración
  // Usando delivery_fee como threshold configurable (por defecto es el límite)
  const taxThreshold = tariff.delivery_fee || 200; // Límite de exoneración
  const taxPercentage = 18; // IGV 18%
  const taxCost = cifValue > taxThreshold ? cifValue * (taxPercentage / 100) : 0;

  // 6. Total de Cargos
  const finalCost = transportCost + guaranteeCost + customsHandlingCost + taxCost;

  return {
    weight_cost: parseFloat(transportCost.toFixed(2)),
    guarantee_cost: parseFloat(guaranteeCost.toFixed(2)),
    customs_handling_cost: parseFloat(customsHandlingCost.toFixed(2)),
    tax_cost: parseFloat(taxCost.toFixed(2)),
    final_cost: parseFloat(finalCost.toFixed(2)),
    cif_value: parseFloat(cifValue.toFixed(2)),
    declared_value: parseFloat(declaredValue.toFixed(2)),
    calculation_details: {
      weight: weight,
      rate_per_kg: tariff.base_rate_per_kg,
      guarantee_percentage: guaranteePercentage,
      customs_handling_fee: tariff.customs_percentage,
      tax_threshold: taxThreshold,
      tax_percentage: taxPercentage,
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

  // Calcular tarifas
  const calculation = await calculatePackageTariff(
    actualWeight,
    dimensions,
    finalEstimatedValue,
    deliveryType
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
      weight_cost: calculation.weight_cost,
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
