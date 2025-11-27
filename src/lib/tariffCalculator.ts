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
  weight_cost: number;
  guarantee_cost: number;
  customs_handling_cost: number;
  tax_cost: number;
  final_cost: number;
  cif_value: number;
  declared_value: number;
  calculation_details: {
    weight: number;
    transport_rate: number;
    guarantee_percentage: number;
    customs_handling_fee: number;
    tax_threshold: number;
    tax_percentage: number;
  };
}

/**
 * Encuentra la tarifa de transporte según el peso usando tabla de rangos
 */
const findWeightRate = (weight: number, rates: WeightRate[]): number => {
  if (!rates || rates.length === 0) return 0;
  
  const sortedRates = [...rates].sort((a, b) => a.weight_min - b.weight_min);
  const matchingRate = sortedRates.find(r => weight >= r.weight_min && weight <= r.weight_max);
  
  return matchingRate?.rate || 0;
};

/**
 * Encuentra el cargo de manejo aduanal según el valor de factura
 */
const findCustomsHandlingFee = (value: number, rates: CustomsHandlingRate[]): number => {
  if (!rates || rates.length === 0) return 0;
  
  const sortedRates = [...rates].sort((a, b) => a.value_min - b.value_min);
  const matchingRate = sortedRates.find(r => value >= r.value_min && value <= r.value_max);
  
  return matchingRate?.fee || 0;
};

/**
 * Encuentra el porcentaje de garantía según el valor declarado
 */
const findGuaranteePercentage = (value: number, rates: GuaranteeRate[]): number => {
  if (!rates || rates.length === 0) return 2; // Default 2%
  
  const sortedRates = [...rates].sort((a, b) => a.value_min - b.value_min);
  const matchingRate = sortedRates.find(r => value >= r.value_min && value <= r.value_max);
  
  return matchingRate?.percentage || 2;
};

/**
 * Calcula todas las tarifas del paquete estilo Aeropost con tablas de rangos
 * Incluye: Transporte, Garantía y Devoluciones, Manejo de Aduanas, Impuestos
 */
export const calculatePackageTariff = async (
  weight: number,
  dimensions: string | null,
  declaredValue: number,
  deliveryType: string = 'pickup'
): Promise<TariffCalculation | null> => {
  // Obtener tarifa activa con tablas de rangos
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

  // 1. Costo de Transporte según tabla de rangos de peso
  const weightRates = (tariff.weight_rates as unknown as WeightRate[]) || [];
  
  if (weightRates.length === 0) {
    console.warn('No hay rangos de peso configurados. Usando tarifa base.');
  }
  
  const transportCost = weightRates.length > 0 
    ? findWeightRate(weight, weightRates)
    : weight * (tariff.base_rate_per_kg || 0);

  // 2. Programa de Garantía según tabla de rangos de valor declarado
  const guaranteeRates = (tariff.guarantee_rates as unknown as GuaranteeRate[]) || [];
  const guaranteePercentage = guaranteeRates.length > 0
    ? findGuaranteePercentage(declaredValue, guaranteeRates)
    : 2;
  const guaranteeCost = declaredValue * (guaranteePercentage / 100);

  // 3. Manejo de Aduanas según tabla de rangos de valor de factura
  const customsRates = (tariff.customs_handling_rates as unknown as CustomsHandlingRate[]) || [];
  const customsHandlingCost = customsRates.length > 0
    ? findCustomsHandlingFee(declaredValue, customsRates)
    : declaredValue * ((tariff.customs_percentage || 0) / 100);

  // 4. Valor CIF = Valor declarado + Transporte + Manejo de Aduanas + Garantía
  const cifValue = declaredValue + transportCost + customsHandlingCost + guaranteeCost;

  // 5. Impuestos: 0 si CIF ≤ threshold, 18% sobre CIF si CIF > threshold
  const taxThreshold = tariff.tax_threshold || 200;
  const taxPercentage = 18;
  const taxCost = cifValue > taxThreshold ? cifValue * (taxPercentage / 100) : 0;

  // 6. Total Cargos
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
      transport_rate: transportCost,
      guarantee_percentage: guaranteePercentage,
      customs_handling_fee: customsHandlingCost,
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
