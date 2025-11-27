import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useGuestCart } from "@/hooks/useGuestCart";
import { Badge } from "@/components/ui/badge";

interface CartButtonProps {
  variant?: "default" | "ghost" | "outline";
  size?: "default" | "sm" | "lg" | "icon";
  showText?: boolean;
}

export function CartButton({ variant = "ghost", size = "default", showText = true }: CartButtonProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getGuestCartCount } = useGuestCart();

  // Get authenticated cart count
  const { data: authCartItems } = useQuery({
    queryKey: ["cart-count", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("cart_items")
        .select("quantity")
        .eq("user_id", user.id);
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const cartCount = user 
    ? authCartItems?.reduce((sum, item) => sum + item.quantity, 0) || 0
    : getGuestCartCount();

  return (
    <Button
      variant={variant}
      size={size}
      onClick={() => navigate("/cart")}
      className="relative gap-2 transition-all duration-300 hover:scale-105 active:scale-95"
    >
      <ShoppingCart className="h-5 w-5 transition-transform duration-300 group-hover:rotate-12" />
      {showText && <span className="hidden sm:inline">Carrito</span>}
      {cartCount > 0 && (
        <Badge 
          variant="destructive" 
          className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs animate-scale-in"
        >
          {cartCount}
        </Badge>
      )}
    </Button>
  );
}
