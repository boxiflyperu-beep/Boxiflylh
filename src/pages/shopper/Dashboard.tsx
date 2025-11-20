import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  ShoppingCart, 
  DollarSign, 
  Package,
  CheckCircle,
  Clock,
  TrendingUp
} from 'lucide-react';

const ShopperDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [stats, setStats] = useState({
    availableRequests: 0,
    activeRequests: 0,
    completedRequests: 0,
    totalEarnings: 0,
    pendingPayment: 0
  });
  const [recentRequests, setRecentRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get shopper's requests
      const { data: myRequests } = await supabase
        .from('shopping_requests')
        .select('*')
        .eq('shopper_id', user.id);

      // Get available requests count
      const { count: availableCount } = await supabase
        .from('shopping_requests')
        .select('*', { count: 'exact', head: true })
        .is('shopper_id', null)
        .eq('status', 'pending');

      // Calculate stats
      const activeRequests = myRequests?.filter(r => 
        ['in_purchase', 'purchased', 'shipped'].includes(r.status)
      ).length || 0;
      
      const completedRequests = myRequests?.filter(r => r.status === 'completed').length || 0;
      
      const totalEarnings = myRequests?.filter(r => r.status === 'completed')
        .reduce((sum, r) => sum + Number(r.shopper_commission || 0), 0) || 0;
      
      const pendingPayment = myRequests?.filter(r => 
        r.status === 'completed' && r.payment_status === 'pending'
      ).reduce((sum, r) => sum + Number(r.shopper_commission || 0), 0) || 0;

      setStats({
        availableRequests: availableCount || 0,
        activeRequests,
        completedRequests,
        totalEarnings,
        pendingPayment
      });

      // Get recent requests
      const { data: recent } = await supabase
        .from('shopping_requests')
        .select('*, profiles!shopping_requests_customer_id_fkey(full_name)')
        .eq('shopper_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5);

      setRecentRequests(recent || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: "No se pudieron cargar los datos del dashboard",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-status-warning',
      in_purchase: 'bg-status-processing',
      purchased: 'bg-status-info',
      shipped: 'bg-status-transit',
      completed: 'bg-status-delivered',
      cancelled: 'bg-status-error'
    };
    return colors[status] || 'bg-muted';
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: 'Pendiente',
      in_purchase: 'En Compra',
      purchased: 'Comprado',
      shipped: 'Enviado',
      completed: 'Completado',
      cancelled: 'Cancelado'
    };
    return labels[status] || status;
  };

  if (loading) {
    return (
      <DashboardLayout title="Dashboard - Personal Shopper">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Dashboard - Personal Shopper">
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-primary to-navy rounded-lg p-8 text-white">
          <h1 className="text-3xl font-bold mb-2">Bienvenido, Personal Shopper</h1>
          <p className="text-white/90">
            Gana comisiones comprando productos para clientes
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-6">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/shopper/available')}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <ShoppingCart className="w-4 h-4" />
                Solicitudes Disponibles
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary">{stats.availableRequests}</p>
              <p className="text-xs text-muted-foreground mt-1">Listas para tomar</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Package className="w-4 h-4" />
                Compras Activas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-secondary">{stats.activeRequests}</p>
              <p className="text-xs text-muted-foreground mt-1">En proceso</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                Compras Completadas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-success">{stats.completedRequests}</p>
              <p className="text-xs text-muted-foreground mt-1">Total histórico</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <DollarSign className="w-4 h-4" />
                Comisiones Totales
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-success">${stats.totalEarnings.toFixed(2)}</p>
              <p className="text-xs text-muted-foreground mt-1">Acumulado</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Pago Pendiente
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-secondary">${stats.pendingPayment.toFixed(2)}</p>
              <p className="text-xs text-muted-foreground mt-1">Por cobrar</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-primary" />
                Solicitudes Disponibles
              </CardTitle>
              <CardDescription>
                Encuentra solicitudes de compra de clientes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={() => navigate('/shopper/available')}
                className="w-full"
              >
                Ver Solicitudes Disponibles
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-secondary/5 border-secondary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-secondary" />
                Mis Compras
              </CardTitle>
              <CardDescription>
                Gestiona tus compras activas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={() => navigate('/shopper/my-requests')}
                variant="secondary"
                className="w-full"
              >
                Ver Mis Compras
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recent Requests */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5" />
              Solicitudes Recientes
            </CardTitle>
            <CardDescription>Tus últimas 5 compras</CardDescription>
          </CardHeader>
          <CardContent>
            {recentRequests.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingCart className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">Aún no tienes solicitudes asignadas</p>
                <Button 
                  onClick={() => navigate('/shopper/available')}
                  variant="outline"
                  className="mt-4"
                >
                  Ver Solicitudes Disponibles
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {recentRequests.map((request) => (
                  <div
                    key={request.id}
                    className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/shopper/request/${request.id}`)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                        <ShoppingCart className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold">{request.product_name}</p>
                        <p className="text-sm text-muted-foreground">
                          Cliente: {request.profiles?.full_name || 'N/A'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Cantidad: {request.quantity}
                        </p>
                      </div>
                    </div>
                    <div className="text-right space-y-2">
                      <Badge className={getStatusColor(request.status)}>
                        {getStatusLabel(request.status)}
                      </Badge>
                      <p className="font-semibold text-success">
                        ${Number(request.shopper_commission || 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default ShopperDashboard;
