import { supabase } from '@/integrations/supabase/client';

export interface TariffCalculation {
  weight_cost: number;
  customs_cost: number;
  delivery_cost: number;
  custom_charges_total: number;
  final_cost: number;
  billable_weight: number;
  calculation_details: {
    actual_weight: number | null;
    volumetric_weight: number | null;
    used_weight: number;
    rate_per_kg: number;
    customs_percentage: number;
    estimated_value: number;
    custom_charges: Array<{ name: string; amount: number }>;
  };
}

/**
 * Calcula el peso volumétrico basado en dimensiones (LxWxH en cm)
 * Fórmula: (L x W x H) / 5000
 */
export const calculateVolumetricWeight = (dimensions: string): number => {
  if (!dimensions || dimensions.trim() === '') return 0;
  
  try {
    const parts = dimensions.split('x').map(p => parseFloat(p.trim()));
    if (parts.length !== 3 || parts.some(isNaN)) return 0;
    
    const [length, width, height] = parts;
    return (length * width * height) / 5000;
  } catch {
    return 0;
  }
};

/**
 * Calcula todas las tarifas del paquete basado en peso real, dimensiones y valor declarado
 */
export const calculatePackageTariff = async (
  actualWeight: number | null,
  dimensions: string | null,
  estimatedValue: number,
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

  // Calcular peso volumétrico
  const volumetricWeight = dimensions ? calculateVolumetricWeight(dimensions) : 0;

  // Determinar peso facturable (el mayor entre real y volumétrico)
  const billableWeight = Math.max(actualWeight || 0, volumetricWeight);

  if (billableWeight === 0) {
    console.error('Peso facturable es 0');
    return null;
  }

  // Calcular costos
  const weightCost = billableWeight * tariff.base_rate_per_kg;
  const customsCost = estimatedValue * (tariff.customs_percentage / 100);
  
  // Costo de delivery según tipo (puede ser configurado diferente en el futuro)
  let deliveryCost = tariff.delivery_fee;
  if (deliveryType === 'express') {
    deliveryCost = tariff.delivery_fee * 1.5; // Express cuesta 50% más
  }

  // Calcular cargos personalizados
  const customCharges = (tariff.custom_charges as any as Array<{ name: string; amount: number }>) || [];
  const customChargesTotal = customCharges.reduce((sum, charge) => sum + charge.amount, 0);

  const finalCost = weightCost + customsCost + deliveryCost + customChargesTotal;

  return {
    weight_cost: parseFloat(weightCost.toFixed(2)),
    customs_cost: parseFloat(customsCost.toFixed(2)),
    delivery_cost: parseFloat(deliveryCost.toFixed(2)),
    custom_charges_total: parseFloat(customChargesTotal.toFixed(2)),
    final_cost: parseFloat(finalCost.toFixed(2)),
    billable_weight: parseFloat(billableWeight.toFixed(2)),
    calculation_details: {
      actual_weight: actualWeight,
      volumetric_weight: parseFloat(volumetricWeight.toFixed(2)),
      used_weight: parseFloat(billableWeight.toFixed(2)),
      rate_per_kg: tariff.base_rate_per_kg,
      customs_percentage: tariff.customs_percentage,
      estimated_value: estimatedValue,
      custom_charges: customCharges,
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
      volumetric_weight: calculation.calculation_details.volumetric_weight,
      weight_cost: calculation.weight_cost,
      customs_cost: calculation.customs_cost,
      delivery_cost: calculation.delivery_cost,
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
