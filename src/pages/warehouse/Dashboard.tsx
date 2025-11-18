import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Package, CheckCircle, AlertCircle, Archive } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';

interface PackageData {
  id: string;
  tracking_number: string;
  store_name: string;
  current_status: string;
  estimated_weight: number;
  actual_weight: number | null;
  created_at: string;
}

const WarehouseDashboard = () => {
  const navigate = useNavigate();
  const [packages, setPackages] = useState<PackageData[]>([]);
  const [stats, setStats] = useState({
    pending: 0,
    processing: 0,
    ready: 0,
  });

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    const { data, error } = await supabase
      .from('packages')
      .select('*')
      .in('current_status', ['prealerted', 'received_warehouse', 'ready_consolidation'])
      .order('created_at', { ascending: false });

    if (!error && data) {
      setPackages(data);
      
      setStats({
        pending: data.filter(p => p.current_status === 'prealerted').length,
        processing: data.filter(p => p.current_status === 'received_warehouse').length,
        ready: data.filter(p => p.current_status === 'ready_consolidation').length,
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; className: string }> = {
      prealerted: { label: 'Prealertado', className: 'bg-status-info text-white' },
      received_warehouse: { label: 'Procesando', className: 'bg-status-processing text-white' },
      ready_consolidation: { label: 'Listo', className: 'bg-success text-white' },
    };

    const config = statusMap[status] || { label: status, className: 'bg-muted' };
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  return (
    <DashboardLayout title="Warehouse Panel">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="border-l-4 border-l-status-warning">
          <CardHeader className="pb-3">
            <CardDescription>Pendientes de Recibir</CardDescription>
            <CardTitle className="text-3xl font-bold text-status-warning">{stats.pending}</CardTitle>
          </CardHeader>
          <CardContent>
            <AlertCircle className="h-8 w-8 text-status-warning opacity-50" />
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-status-processing">
          <CardHeader className="pb-3">
            <CardDescription>En Procesamiento</CardDescription>
            <CardTitle className="text-3xl font-bold text-status-processing">{stats.processing}</CardTitle>
          </CardHeader>
          <CardContent>
            <Package className="h-8 w-8 text-status-processing opacity-50" />
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-success">
          <CardHeader className="pb-3">
            <CardDescription>Listos para Consolidar</CardDescription>
            <CardTitle className="text-3xl font-bold text-success">{stats.ready}</CardTitle>
          </CardHeader>
          <CardContent>
            <CheckCircle className="h-8 w-8 text-success opacity-50" />
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="mb-6 flex gap-4">
        <Button className="bg-action-primary hover:bg-primary" size="lg">
          <CheckCircle className="mr-2 h-5 w-5" />
          Confirmar Llegada
        </Button>
        <Button 
          variant="outline" 
          size="lg"
          onClick={() => navigate('/warehouse/consolidation')}
        >
          <Archive className="mr-2 h-5 w-5" />
          Consolidar Paquetes
        </Button>
      </div>

      {/* Packages to Process */}
      <Card>
        <CardHeader>
          <CardTitle>Paquetes en Warehouse</CardTitle>
          <CardDescription>Gestiona los paquetes recibidos</CardDescription>
        </CardHeader>
        <CardContent>
          {packages.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">No hay paquetes pendientes</p>
            </div>
          ) : (
            <div className="space-y-4">
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Package className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-navy">{pkg.tracking_number}</p>
                      <p className="text-sm text-muted-foreground">{pkg.store_name}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Peso Est: {pkg.estimated_weight}kg
                        {pkg.actual_weight && ` | Real: ${pkg.actual_weight}kg`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {getStatusBadge(pkg.current_status)}
                    <Button size="sm" className="bg-action-primary hover:bg-primary">
                      Procesar
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
};

export default WarehouseDashboard;
