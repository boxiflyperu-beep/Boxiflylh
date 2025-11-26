import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Check } from "lucide-react";

interface ProductVariantSelectorProps {
  productId: string;
  onVariantSelect: (variantId: string | null, priceModifier: number) => void;
}

export function ProductVariantSelector({ productId, onVariantSelect }: ProductVariantSelectorProps) {
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});

  const { data: variants } = useQuery({
    queryKey: ["product-variants", productId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("product_variants")
        .select("*")
        .eq("product_id", productId)
        .eq("is_available", true)
        .order("variant_type")
        .order("variant_value");
      
      if (error) throw error;
      return data;
    },
  });

  if (!variants || variants.length === 0) return null;

  const variantTypes = [...new Set(variants.map(v => v.variant_type))];

  const handleVariantSelect = (type: string, variantId: string, value: string, priceModifier: number) => {
    const newSelected = { ...selectedVariants, [type]: value };
    setSelectedVariants(newSelected);
    
    const allSelected = variantTypes.every(t => newSelected[t]);
    if (allSelected) {
      const totalModifier = variants
        .filter(v => Object.values(newSelected).includes(v.variant_value))
        .reduce((sum, v) => sum + Number(v.price_modifier || 0), 0);
      onVariantSelect(variantId, totalModifier);
    } else {
      onVariantSelect(null, 0);
    }
  };

  return (
    <div className="space-y-6">
      {variantTypes.map(type => {
        const typeVariants = variants.filter(v => v.variant_type === type);
        
        return (
          <div key={type} className="space-y-3">
            <Label className="text-base font-semibold capitalize">
              Selecciona {type === 'size' ? 'Talla' : type === 'color' ? 'Color' : type}
            </Label>
            
            <div className="flex flex-wrap gap-2">
              {typeVariants.map(variant => {
                const isSelected = selectedVariants[type] === variant.variant_value;
                const isColor = type === 'color';
                
                return (
                  <Button
                    key={variant.id}
                    variant={isSelected ? "default" : "outline"}
                    className={`relative ${isColor ? 'w-12 h-12 p-0 rounded-full' : ''}`}
                    onClick={() => handleVariantSelect(
                      type,
                      variant.id,
                      variant.variant_value,
                      Number(variant.price_modifier || 0)
                    )}
                    disabled={variant.stock === 0}
                  >
                    {isColor ? (
                      <div 
                        className="w-full h-full rounded-full border-2"
                        style={{ backgroundColor: variant.variant_value.toLowerCase() }}
                      />
                    ) : (
                      <span className="text-sm font-medium">{variant.variant_value}</span>
                    )}
                    
                    {isSelected && (
                      <div className={`absolute ${isColor ? 'inset-0 flex items-center justify-center' : 'top-0 right-0 -mt-1 -mr-1'}`}>
                        <Check className={`${isColor ? 'h-6 w-6 text-white drop-shadow-lg' : 'h-4 w-4'}`} />
                      </div>
                    )}
                    
                    {variant.stock === 0 && (
                      <Badge variant="destructive" className="absolute -top-2 -right-2 text-xs">
                        Agotado
                      </Badge>
                    )}
                    
                    {variant.price_modifier && Number(variant.price_modifier) > 0 && (
                      <span className="absolute -bottom-1 -right-1 text-xs bg-primary text-white px-1 rounded">
                        +S/ {Number(variant.price_modifier).toFixed(0)}
                      </span>
                    )}
                  </Button>
                );
              })}
            </div>
            
            {selectedVariants[type] && (
              <p className="text-sm text-muted-foreground">
                Seleccionado: <span className="font-semibold">{selectedVariants[type]}</span>
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
