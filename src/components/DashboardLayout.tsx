import { ReactNode } from 'react';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import logoIcon from '@/assets/logo-boxifly-icon.png';
import { Badge } from '@/components/ui/badge';
import NotificationBell from './NotificationBell';

interface DashboardLayoutProps {
  children: ReactNode;
  title: string;
}

const DashboardLayout = ({ children, title }: DashboardLayoutProps) => {
  const { user, userRole, signOut } = useAuth();

  const getRoleBadge = () => {
    const roleLabels = {
      customer: 'Cliente B2C',
      b2b: 'Aliado B2B',
      warehouse: 'Warehouse',
      admin: 'Administrador',
      traveler: 'Viajero',
      shopper: 'Personal Shopper'
    };

    return roleLabels[userRole as keyof typeof roleLabels] || '';
  };

  return (
    <div className="min-h-screen bg-muted">
      {/* Header */}
      <header className="bg-navy border-b border-navy-foreground/10 sticky top-0 z-50 shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src={logoIcon} alt="Boxifly" className="h-10 w-10" />
              <div>
                <h1 className="text-xl font-bold text-white">{title}</h1>
                <Badge variant="secondary" className="mt-1 bg-secondary text-navy">
                  {getRoleBadge()}
                </Badge>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="[&_button]:text-white [&_button]:hover:bg-white/10">
                <NotificationBell />
              </div>
              <Button
                variant="ghost"
                onClick={signOut}
                className="text-white hover:bg-white/10 gap-2"
              >
                <LogOut className="h-4 w-4" />
                Salir
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;
