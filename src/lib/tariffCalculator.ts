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
  if (value <= 2000) return 17.50;
  return value * 0.025; // 2.5% del valor declarado para >$2000
};

/**
 * Calcula el programa de garantía según el valor declarado (HARDCODED)
 */
const calculateAeropostGuarantee = (value: number): number => {
  // $0-$100: tarifa fija de $2.15
  if (value <= 100) {
    return 2.15;
  }
  
  // $101-$1,500: tarifa fija de $5.95
  if (value <= 1500) {
    return 5.95;
  }
  
  // >$1,500: 2.5% del valor declarado
  return value * 0.025;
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
 * Calcula todas las tarifas del paquete
 * Primero intenta usar tarifas dinámicas del Admin
 * Si no hay tarifas activas, usa tarifas Aeropost hardcodeadas como fallback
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

  // Intentar obtener tarifa activa del Admin
  const { data: activeTariff, error } = await supabase
    .from('tariffs')
    .select('*')
    .eq('is_active', true)
    .single();

  // Si hay tarifa activa en el Admin, usarla
  if (activeTariff && !error) {
    console.log('Usando tarifas dinámicas del Admin:', activeTariff.name);

    // 1. Calcular transporte desde weight_rates
    let transportCost = 0;
    if (activeTariff.weight_rates && Array.isArray(activeTariff.weight_rates)) {
      const weightRate = findRateInRange(
        activeTariff.weight_rates,
        weight,
        'weight_min',
        'weight_max'
      );
      transportCost = weightRate?.rate || 0;
    }

    // 2. Calcular programa de garantía desde guarantee_rates
    let guaranteeCost = 0;
    if (activeTariff.guarantee_rates && Array.isArray(activeTariff.guarantee_rates)) {
      const guaranteeRate = findRateInRange(
        activeTariff.guarantee_rates,
        declaredValue,
        'value_min',
        'value_max'
      );
      if (guaranteeRate) {
        guaranteeCost = (declaredValue * guaranteeRate.percentage) / 100;
      }
    }

    // 3. Calcular manejo aduanal desde customs_handling_rates
    let customsHandlingCost = 0;
    if (activeTariff.customs_handling_rates && Array.isArray(activeTariff.customs_handling_rates)) {
      const customsRate = findRateInRange(
        activeTariff.customs_handling_rates,
        declaredValue,
        'value_min',
        'value_max'
      );
      customsHandlingCost = customsRate?.fee || 0;
    }

    // 4. Valor CIF = Valor declarado + Transporte + Manejo Aduanal (SIN Garantía)
    const cifValue = declaredValue + transportCost + customsHandlingCost;

    // 5. Impuestos (según tax_threshold y customs_percentage del Admin)
    const taxThreshold = activeTariff.tax_threshold || 200;
    const taxPercentage = activeTariff.customs_percentage || 18;
    const taxCost = cifValue > taxThreshold ? cifValue * (taxPercentage / 100) : 0;

    // 6. Total cargos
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
        guarantee_percentage: guaranteeCost > 0 ? (guaranteeCost / declaredValue) * 100 : 0,
        customs_handling_fee: customsHandlingCost,
        tax_threshold: taxThreshold,
        tax_percentage: taxPercentage,
      },
    };
  }

  // FALLBACK: Si no hay tarifa activa, usar tarifas Aeropost hardcodeadas
  console.log('No hay tarifa activa en Admin. Usando tarifas Aeropost hardcodeadas');

  // 1. Transporte según tabla Aeropost
  const transportCost = calculateAeropostTransport(weight);

  // 2. Programa de Garantía según tabla Aeropost
  const guaranteeCost = calculateAeropostGuarantee(declaredValue);

  // 3. Manejo de Aduanas según tabla Aeropost
  const customsHandlingCost = calculateAeropostCustomsHandling(declaredValue);

  // 4. Valor CIF = Valor declarado + Transporte + Manejo Aduanal (SIN Garantía)
  const cifValue = declaredValue + transportCost + customsHandlingCost;

  // 5. Impuestos (18% del CIF solo si VALOR DECLARADO > $200, sino 0)
  const taxThreshold = 200;
  const taxPercentage = 18;
  const taxCost = declaredValue > taxThreshold ? cifValue * (taxPercentage / 100) : 0;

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
