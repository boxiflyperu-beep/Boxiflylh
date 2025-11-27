import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Plus, Edit, Trash2, DollarSign, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface CustomCharge {
  name: string;
  amount: number;
}

interface Tariff {
  id: string;
  name: string;
  base_rate_per_kg: number;
  customs_percentage: number;
  delivery_fee: number;
  custom_charges: CustomCharge[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

const TariffManagement = () => {
  const { toast } = useToast();
  const [tariffs, setTariffs] = useState<Tariff[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTariff, setEditingTariff] = useState<Tariff | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    base_rate_per_kg: '',
    customs_percentage: '',
    delivery_fee: '',
    custom_charges: [] as CustomCharge[],
    is_active: true
  });

  useEffect(() => {
    fetchTariffs();
  }, []);

  const fetchTariffs = async () => {
    const { data, error } = await supabase
      .from('tariffs')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      const mappedTariffs = data.map(t => ({
        ...t,
        custom_charges: (t.custom_charges as any as CustomCharge[]) || []
      }));
      setTariffs(mappedTariffs);
    }
  };

  const handleOpenDialog = (tariff?: Tariff) => {
    if (tariff) {
      setEditingTariff(tariff);
      setFormData({
        name: tariff.name,
        base_rate_per_kg: tariff.base_rate_per_kg.toString(),
        customs_percentage: tariff.customs_percentage.toString(),
        delivery_fee: tariff.delivery_fee.toString(),
        custom_charges: tariff.custom_charges || [],
        is_active: tariff.is_active
      });
    } else {
      setEditingTariff(null);
      setFormData({
        name: '',
        base_rate_per_kg: '',
        customs_percentage: '',
        delivery_fee: '',
        custom_charges: [],
        is_active: true
      });
    }
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.base_rate_per_kg || !formData.customs_percentage || !formData.delivery_fee) {
      toast({
        title: "Campos requeridos",
        description: "Por favor completa todos los campos",
        variant: "destructive"
      });
      return;
    }

    const tariffData: any = {
      name: formData.name,
      base_rate_per_kg: parseFloat(formData.base_rate_per_kg),
      customs_percentage: parseFloat(formData.customs_percentage),
      delivery_fee: parseFloat(formData.delivery_fee),
      custom_charges: formData.custom_charges,
      is_active: formData.is_active
    };

    try {
      if (editingTariff) {
        // Update existing tariff
        const { error } = await supabase
          .from('tariffs')
          .update(tariffData)
          .eq('id', editingTariff.id);

        if (error) throw error;

        toast({
          title: "Tarifa actualizada",
          description: "La tarifa ha sido actualizada exitosamente"
        });
      } else {
        // Create new tariff
        // If setting as active, deactivate all others first
        if (tariffData.is_active) {
          await supabase
            .from('tariffs')
            .update({ is_active: false })
            .neq('id', '00000000-0000-0000-0000-000000000000'); // Update all
        }

        const { error } = await supabase
          .from('tariffs')
          .insert(tariffData);

        if (error) throw error;

        toast({
          title: "Tarifa creada",
          description: "La nueva tarifa ha sido creada exitosamente"
        });
      }

      fetchTariffs();
      setDialogOpen(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const toggleActiveTariff = async (tariff: Tariff) => {
    try {
      if (!tariff.is_active) {
        // Deactivate all other tariffs first
        await supabase
          .from('tariffs')
          .update({ is_active: false })
          .neq('id', tariff.id);
      }

      const { error } = await supabase
        .from('tariffs')
        .update({ is_active: !tariff.is_active })
        .eq('id', tariff.id);

      if (error) throw error;

      toast({
        title: tariff.is_active ? "Tarifa desactivada" : "Tarifa activada",
        description: `La tarifa "${tariff.name}" ha sido ${tariff.is_active ? 'desactivada' : 'activada'}`
      });

      fetchTariffs();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const deleteTariff = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar esta tarifa?')) return;

    try {
      const { error } = await supabase
        .from('tariffs')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Tarifa eliminada",
        description: "La tarifa ha sido eliminada exitosamente"
      });

      fetchTariffs();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  return (
    <DashboardLayout title="Gestión de Tarifas">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-navy">Tarifas de Envío</h2>
            <p className="text-muted-foreground">Administra las tarifas de transporte, manejo de aduanas y límites de impuestos</p>
          </div>
          <Button 
            className="bg-action-primary hover:bg-primary"
            onClick={() => handleOpenDialog()}
          >
            <Plus className="mr-2 h-4 w-4" />
            Nueva Tarifa
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {tariffs.map((tariff) => (
            <Card key={tariff.id} className={tariff.is_active ? 'border-2 border-primary' : ''}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{tariff.name}</CardTitle>
                    {tariff.is_active && (
                      <Badge className="mt-2 bg-success text-white">Activa</Badge>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      size="icon" 
                      variant="ghost"
                      onClick={() => handleOpenDialog(tariff)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      size="icon" 
                      variant="ghost"
                      onClick={() => deleteTariff(tariff.id)}
                      disabled={tariff.is_active}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Transporte por kg</span>
                    <span className="font-semibold text-primary">${tariff.base_rate_per_kg}/kg</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Manejo de Aduanas</span>
                    <span className="font-semibold">{tariff.customs_percentage}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Límite Exoneración</span>
                    <span className="font-semibold">${tariff.delivery_fee}</span>
                  </div>
                  {tariff.custom_charges && tariff.custom_charges.length > 0 && (
                    <>
                      <div className="border-t pt-2 mt-2">
                        <span className="text-xs text-muted-foreground font-medium">Cargos Adicionales:</span>
                      </div>
                      {tariff.custom_charges.map((charge, idx) => (
                        <div key={idx} className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">{charge.name}</span>
                          <span className="font-semibold">${charge.amount}</span>
                        </div>
                      ))}
                    </>
                  )}
                </div>

                <div className="pt-3 border-t flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Estado</span>
                  <Switch
                    checked={tariff.is_active}
                    onCheckedChange={() => toggleActiveTariff(tariff)}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {tariffs.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <DollarSign className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">No hay tarifas configuradas</p>
              <Button 
                className="bg-action-primary hover:bg-primary"
                onClick={() => handleOpenDialog()}
              >
                <Plus className="mr-2 h-4 w-4" />
                Crear Primera Tarifa
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingTariff ? 'Editar Tarifa' : 'Nueva Tarifa'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre de la Tarifa *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ej: Tarifa Estándar 2025"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="rate">Tarifa de Transporte por KG (USD) *</Label>
              <p className="text-xs text-muted-foreground">
                Se multiplica por el peso del paquete. Ej: 1kg × $8.50 = $8.50
              </p>
              <Input
                id="rate"
                type="number"
                step="0.01"
                value={formData.base_rate_per_kg}
                onChange={(e) => setFormData({ ...formData, base_rate_per_kg: e.target.value })}
                placeholder="Ej: 11.17"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customs">Manejo de Aduanas (% del valor declarado) *</Label>
              <p className="text-xs text-muted-foreground">
                Porcentaje aplicado sobre el valor declarado del producto
              </p>
              <Input
                id="customs"
                type="number"
                step="0.1"
                value={formData.customs_percentage}
                onChange={(e) => setFormData({ ...formData, customs_percentage: e.target.value })}
                placeholder="Ej: 5"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="delivery">Límite de Exoneración de Impuestos (USD) *</Label>
              <p className="text-xs text-muted-foreground">
                Si el valor CIF supera este monto, se aplica 18% de impuestos
              </p>
              <Input
                id="delivery"
                type="number"
                step="0.01"
                value={formData.delivery_fee}
                onChange={(e) => setFormData({ ...formData, delivery_fee: e.target.value })}
                placeholder="Ej: 200.00"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label>Cargos Adicionales</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setFormData({
                      ...formData,
                      custom_charges: [...formData.custom_charges, { name: '', amount: 0 }]
                    });
                  }}
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Agregar Cargo
                </Button>
              </div>
              
              {formData.custom_charges.map((charge, index) => (
                <div key={index} className="flex gap-2 items-start">
                  <div className="flex-1">
                    <Input
                      placeholder="Nombre del cargo"
                      value={charge.name}
                      onChange={(e) => {
                        const updated = [...formData.custom_charges];
                        updated[index].name = e.target.value;
                        setFormData({ ...formData, custom_charges: updated });
                      }}
                    />
                  </div>
                  <div className="w-32">
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={charge.amount}
                      onChange={(e) => {
                        const updated = [...formData.custom_charges];
                        updated[index].amount = parseFloat(e.target.value) || 0;
                        setFormData({ ...formData, custom_charges: updated });
                      }}
                    />
                  </div>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => {
                      setFormData({
                        ...formData,
                        custom_charges: formData.custom_charges.filter((_, i) => i !== index)
                      });
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div>
                <Label htmlFor="active">Activar Tarifa</Label>
                <p className="text-xs text-muted-foreground">Solo una tarifa puede estar activa</p>
              </div>
              <Switch
                id="active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>
            <Button 
              className="bg-action-primary hover:bg-primary"
              onClick={handleSubmit}
            >
              {editingTariff ? 'Actualizar' : 'Crear'} Tarifa
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default TariffManagement;
