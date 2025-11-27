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
 * Calcula la tarifa de transporte según el peso estilo Aeropost (HARDCODED)
 */
const calculateAeropostTransport = (weight: number): number => {
  // Tarifas fijas hasta 3kg
  if (weight <= 0.5) return 7.50;
  if (weight <= 1) return 15.25;
  if (weight <= 1.5) return 19.75;
  if (weight <= 2) return 24.50;
  if (weight <= 2.5) return 30.50;
  if (weight <= 3) return 36.50;
  
  // Para más de 3kg, calcular incrementos progresivos
  let cost = 36.50; // Base de 3kg
  let remainingWeight = weight - 3;
  
  // 3.01-10kg: $5.50 cada 0.5kg
  if (remainingWeight > 0) {
    const weightIn3to10Range = Math.min(remainingWeight, 7); // máximo 7kg en este rango
    const increments3to10 = Math.ceil(weightIn3to10Range / 0.5);
    cost += increments3to10 * 5.50;
    remainingWeight -= weightIn3to10Range;
  }
  
  // 10.01-20kg: $5.50 cada 0.5kg
  if (remainingWeight > 0) {
    const weightIn10to20Range = Math.min(remainingWeight, 10); // máximo 10kg en este rango
    const increments10to20 = Math.ceil(weightIn10to20Range / 0.5);
    cost += increments10to20 * 5.50;
    remainingWeight -= weightIn10to20Range;
  }
  
  // >20kg: $2.00 cada 0.5kg
  if (remainingWeight > 0) {
    const incrementsAbove20 = Math.ceil(remainingWeight / 0.5);
    cost += incrementsAbove20 * 2.00;
  }
  
  return cost;
};

/**
 * Calcula el manejo aduanal según valor de factura (HARDCODED)
 */
const calculateAeropostCustomsHandling = (value: number): number => {
  if (value <= 100) return 3.75;
  if (value <= 200) return 5.95;
  if (value <= 1000) return 9.50;
  if (value <= 2000) return 14.50;
  return 165;
};

/**
 * Calcula el programa de garantía según el valor declarado (HARDCODED)
 */
const calculateAeropostGuarantee = (value: number): number => {
  // $0-$100: tarifa fija de $2.15
  if (value <= 100) {
    return 2.15;
  }
  
  // $100.01-$1,500: $1.50 por cada $100
  if (value <= 1500) {
    return (value / 100) * 1.50;
  }
  
  // >$1,500: 2.5% del valor declarado
  return value * 0.025;
};

/**
 * Calcula todas las tarifas del paquete estilo Aeropost HARDCODED
 * No depende de la base de datos, usa tarifas fijas de Aeropost
 */
export const calculatePackageTariff = async (
  weight: number,
  dimensions: string | null,
  declaredValue: number,
  deliveryType: string = 'pickup'
): Promise<TariffCalculation | null> => {
  if (weight <= 0 || declaredValue <= 0) {
    console.error('Peso o valor declarado inválido');
    return null;
  }

  // 1. Transporte según tabla Aeropost
  const transportCost = calculateAeropostTransport(weight);

  // 2. Programa de Garantía según tabla Aeropost
  const guaranteeCost = calculateAeropostGuarantee(declaredValue);

  // 3. Manejo de Aduanas según tabla Aeropost
  const customsHandlingCost = calculateAeropostCustomsHandling(declaredValue);

  // 4. Valor CIF = Valor declarado + Transporte + Manejo Aduanal + Programa Garantía
  const cifValue = declaredValue + transportCost + customsHandlingCost + guaranteeCost;

  // 5. Impuestos (18% del CIF si CIF > $200, sino 0)
  const taxThreshold = 200;
  const taxPercentage = 18;
  const taxCost = cifValue > taxThreshold ? cifValue * (taxPercentage / 100) : 0;

  // 6. Total cargos = Transporte + Manejo Aduanal + Programa Garantía + Impuestos
  const finalCost = transportCost + customsHandlingCost + guaranteeCost + taxCost;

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
      guarantee_percentage: (guaranteeCost / declaredValue) * 100,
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
