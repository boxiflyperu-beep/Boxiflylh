import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Gift, TrendingUp, TrendingDown, Calendar, Award } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface LoyaltyTransaction {
  id: string;
  created_at: string;
  transaction_type: string;
  points_earned: number;
  points_spent: number;
  points_balance: number;
  description: string | null;
  order_id: string | null;
  expires_at: string | null;
}

export default function LoyaltyPoints() {
  const { user } = useAuth();

  // Fetch user's current points balance
  const { data: pointsBalance } = useQuery({
    queryKey: ["loyalty-points-balance", user?.id],
    queryFn: async () => {
      if (!user) return 0;
      
      const { data, error } = await supabase
        .rpc("get_user_points_balance", { p_user_id: user.id });

      if (error) throw error;
      return data || 0;
    },
    enabled: !!user,
  });

  // Fetch all loyalty transactions
  const { data: transactions, isLoading } = useQuery({
    queryKey: ["loyalty-transactions", user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from("loyalty_points")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as LoyaltyTransaction[];
    },
    enabled: !!user,
  });

  // Calculate statistics
  const totalEarned = transactions?.reduce((sum, t) => sum + t.points_earned, 0) || 0;
  const totalSpent = transactions?.reduce((sum, t) => sum + t.points_spent, 0) || 0;
  const activePoints = pointsBalance || 0;

  return (
    <DashboardLayout title="Mis Puntos de Fidelidad">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="border-l-4 border-l-primary shadow-lg">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardDescription>Puntos Disponibles</CardDescription>
              <Gift className="h-5 w-5 text-primary" />
            </div>
            <CardTitle className="text-4xl font-bold text-primary">
              {activePoints}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Equivale a S/ {activePoints.toFixed(2)} en descuentos
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-success">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardDescription>Total Ganado</CardDescription>
              <TrendingUp className="h-5 w-5 text-success" />
            </div>
            <CardTitle className="text-4xl font-bold text-success">
              {totalEarned}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Puntos acumulados históricamente
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardDescription>Total Canjeado</CardDescription>
              <TrendingDown className="h-5 w-5 text-orange-500" />
            </div>
            <CardTitle className="text-4xl font-bold text-orange-500">
              {totalSpent}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Puntos utilizados en descuentos
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Info Card */}
      <Card className="mb-8 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-primary/10 rounded-lg">
              <Award className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-lg mb-2">¿Cómo funcionan los puntos?</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span>Ganas <strong>1 punto por cada S/33 gastados</strong> en compras de la tienda online</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span>Cada punto equivale a <strong>S/1 de descuento</strong> en tus próximas compras</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span>Los puntos se acreditan cuando tu pedido es entregado</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span>Los puntos expiran <strong>1 año</strong> después de ser ganados</span>
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transaction History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Historial de Transacciones
          </CardTitle>
          <CardDescription>
            Todas tus transacciones de puntos de fidelidad
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-20 bg-muted rounded-lg" />
              ))}
            </div>
          ) : !transactions || transactions.length === 0 ? (
            <div className="text-center py-12">
              <Gift className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground mb-2">
                No tienes transacciones aún
              </p>
              <p className="text-sm text-muted-foreground">
                Realiza compras en la tienda online para empezar a ganar puntos
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((transaction, index) => {
                const isEarned = transaction.transaction_type === "earned";
                const isSpent = transaction.transaction_type === "spent";
                
                return (
                  <div key={transaction.id}>
                    <div className="flex items-start justify-between p-4 hover:bg-muted/50 rounded-lg transition-colors">
                      <div className="flex items-start gap-4 flex-1">
                        <div
                          className={`p-2 rounded-lg ${
                            isEarned
                              ? "bg-success/10"
                              : isSpent
                              ? "bg-orange-500/10"
                              : "bg-muted"
                          }`}
                        >
                          {isEarned ? (
                            <TrendingUp className="h-5 w-5 text-success" />
                          ) : isSpent ? (
                            <TrendingDown className="h-5 w-5 text-orange-500" />
                          ) : (
                            <Gift className="h-5 w-5 text-muted-foreground" />
                          )}
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-1">
                            <div>
                              <p className="font-medium text-sm">
                                {transaction.description || 
                                  (isEarned ? "Puntos ganados" : "Puntos canjeados")}
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {format(new Date(transaction.created_at), "PPP 'a las' p", { locale: es })}
                              </p>
                            </div>
                            
                            <div className="text-right">
                              <Badge
                                variant={isEarned ? "secondary" : "outline"}
                                className={`text-sm font-bold ${
                                  isEarned
                                    ? "bg-success/10 text-success border-success/20"
                                    : "bg-orange-500/10 text-orange-500 border-orange-500/20"
                                }`}
                              >
                                {isEarned ? "+" : "-"}
                                {isEarned ? transaction.points_earned : transaction.points_spent} pts
                              </Badge>
                              {transaction.order_id && (
                                <p className="text-xs text-muted-foreground mt-1 font-mono">
                                  #{transaction.order_id.slice(0, 8)}
                                </p>
                              )}
                            </div>
                          </div>
                          
                          {transaction.expires_at && new Date(transaction.expires_at) > new Date() && isEarned && (
                            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              Expira el {format(new Date(transaction.expires_at), "PPP", { locale: es })}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {index < transactions.length - 1 && <Separator className="my-2" />}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}