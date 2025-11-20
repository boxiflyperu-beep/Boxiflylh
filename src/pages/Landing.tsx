import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Package, 
  Plane, 
  Truck, 
  CheckCircle, 
  DollarSign, 
  Clock, 
  Shield,
  Star,
  Facebook,
  Instagram,
  Twitter,
  Mail,
  Phone,
  MapPin
} from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import logoFull from '@/assets/logo-boxifly-full.png';

const Landing = () => {
  const navigate = useNavigate();
  const [trackingCode, setTrackingCode] = useState('');
  const [calcWeight, setCalcWeight] = useState('');
  const [calcValue, setCalcValue] = useState('');
  const [estimatedCost, setEstimatedCost] = useState<number | null>(null);

  const calculateCost = () => {
    if (!calcWeight || !calcValue) return;
    const weight = parseFloat(calcWeight);
    const value = parseFloat(calcValue);
    const baseRate = 8.5; // USD per kg
    const customs = value * 0.15; // 15% customs
    const delivery = 15; // Fixed delivery
    const total = (weight * baseRate) + customs + delivery;
    setEstimatedCost(total);
  };

  const handleTrackPackage = () => {
    if (trackingCode.trim()) {
      navigate(`/tracking/${trackingCode}`);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <img src={logoFull} alt="Boxifly" className="h-10" />
          <div className="hidden md:flex items-center gap-6">
            <a href="#como-funciona" className="text-sm hover:text-primary transition-colors">Cómo funciona</a>
            <a href="#calculadora" className="text-sm hover:text-primary transition-colors">Calculadora</a>
            <a href="#beneficios" className="text-sm hover:text-primary transition-colors">Beneficios</a>
            <a href="#testimonios" className="text-sm hover:text-primary transition-colors">Testimonios</a>
            <a href="#faq" className="text-sm hover:text-primary transition-colors">FAQ</a>
            <Button variant="outline" onClick={() => navigate('/auth')}>Iniciar Sesión</Button>
            <Button onClick={() => navigate('/auth')}>Registrarse</Button>
          </div>
          <div className="md:hidden">
            <Button variant="ghost" onClick={() => navigate('/auth')}>Ingresar</Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-secondary py-24 md:py-32">
        <div className="absolute inset-0 bg-grid-white/10 bg-[size:20px_20px]" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center text-white">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 animate-in fade-in slide-in-from-bottom-4 duration-1000">
              Tu casillero global fácil y rápido
            </h1>
            <p className="text-lg md:text-xl mb-8 text-white/90 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-150">
              Compra en USA y recibe en Perú. Consolidamos tus paquetes, reducimos costos y entregamos directo a tu puerta.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-300">
              <Button 
                size="lg" 
                className="bg-white text-primary hover:bg-white/90 text-lg px-8"
                onClick={() => navigate('/auth')}
              >
                Obtén tu casillero gratis
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="bg-transparent border-2 border-white text-white hover:bg-white/10 text-lg px-8"
                onClick={() => document.getElementById('calculadora')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Calcular envío
              </Button>
            </div>

            {/* Quick Tracking */}
            <div className="mt-12 bg-white/10 backdrop-blur-sm rounded-lg p-6 max-w-md mx-auto">
              <p className="text-sm text-white/80 mb-3">¿Ya tienes un paquete? Rastréalo aquí:</p>
              <div className="flex gap-2">
                <Input 
                  placeholder="Ingresa tu código de tracking" 
                  className="bg-white/20 border-white/30 text-white placeholder:text-white/50"
                  value={trackingCode}
                  onChange={(e) => setTrackingCode(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleTrackPackage()}
                />
                <Button 
                  variant="secondary" 
                  onClick={handleTrackPackage}
                >
                  Rastrear
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="como-funciona" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Cómo funciona Boxifly</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              En 4 simples pasos, tus compras de USA llegan a tu puerta en Perú
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8 max-w-5xl mx-auto">
            {[
              {
                icon: Package,
                step: '1',
                title: 'Regístrate gratis',
                description: 'Obtén tu casillero único en Miami para recibir tus compras de cualquier tienda online'
              },
              {
                icon: Plane,
                step: '2',
                title: 'Compra y envía',
                description: 'Usa tu dirección Boxifly al comprar. Nosotros recibimos y almacenamos tus paquetes'
              },
              {
                icon: Truck,
                step: '3',
                title: 'Consolidamos',
                description: 'Agrupamos tus paquetes en uno solo para reducir costos de envío internacional'
              },
              {
                icon: CheckCircle,
                step: '4',
                title: 'Recibe en casa',
                description: 'Entregamos directo a tu puerta en Perú. Rápido, seguro y con tracking completo'
              }
            ].map((item, index) => (
              <Card key={index} className="border-2 hover:border-primary transition-all duration-300 hover:shadow-lg">
                <CardHeader>
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 mx-auto">
                    <item.icon className="w-8 h-8 text-primary" />
                  </div>
                  <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-secondary text-white flex items-center justify-center font-bold">
                    {item.step}
                  </div>
                  <CardTitle className="text-center text-lg">{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-center text-sm text-muted-foreground">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Tariff Calculator */}
      <section id="calculadora" className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Calculadora de tarifas</h2>
              <p className="text-lg text-muted-foreground">
                Estima el costo de tu envío en segundos
              </p>
            </div>

            <Card className="border-2">
              <CardHeader>
                <CardTitle>Calcula tu envío</CardTitle>
                <CardDescription>Ingresa los datos de tu paquete para obtener una cotización aproximada</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="weight">Peso aproximado (kg)</Label>
                  <Input 
                    id="weight" 
                    type="number" 
                    placeholder="Ej: 2.5"
                    value={calcWeight}
                    onChange={(e) => setCalcWeight(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="value">Valor declarado (USD)</Label>
                  <Input 
                    id="value" 
                    type="number" 
                    placeholder="Ej: 100"
                    value={calcValue}
                    onChange={(e) => setCalcValue(e.target.value)}
                  />
                </div>
                <Button className="w-full" size="lg" onClick={calculateCost}>
                  Calcular costo
                </Button>

                {estimatedCost !== null && (
                  <div className="mt-6 p-6 bg-primary/5 rounded-lg border-2 border-primary/20 animate-in fade-in slide-in-from-bottom-2">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground mb-2">Costo estimado total:</p>
                      <p className="text-4xl font-bold text-primary">${estimatedCost.toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground mt-4">
                        * Incluye envío internacional, aduanas y entrega a domicilio
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="beneficios" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">¿Por qué elegir Boxifly?</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              La plataforma logística más confiable para tus envíos internacionales
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                icon: DollarSign,
                title: 'Ahorra hasta 60%',
                description: 'Consolidamos tus paquetes para reducir costos. Sin tarifas ocultas, todo transparente.',
                color: 'text-success'
              },
              {
                icon: Clock,
                title: 'Rapidez garantizada',
                description: '7-10 días desde Miami hasta tu puerta. Tracking en tiempo real de todo el proceso.',
                color: 'text-primary'
              },
              {
                icon: Shield,
                title: 'Total seguridad',
                description: 'Warehouse certificado, seguro incluido y atención 24/7. Tu tranquilidad es nuestra prioridad.',
                color: 'text-secondary'
              }
            ].map((benefit, index) => (
              <Card key={index} className="border-2 hover:shadow-xl transition-all duration-300">
                <CardHeader>
                  <div className={`w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 mx-auto`}>
                    <benefit.icon className={`w-8 h-8 ${benefit.color}`} />
                  </div>
                  <CardTitle className="text-center">{benefit.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-center text-muted-foreground">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonios" className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Lo que dicen nuestros clientes</h2>
            <p className="text-lg text-muted-foreground">Miles de envíos exitosos respaldan nuestro servicio</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                name: 'María González',
                role: 'Cliente frecuente',
                text: 'Excelente servicio. He enviado más de 15 paquetes y siempre llegaron perfectos. El ahorro es real.',
                rating: 5
              },
              {
                name: 'Carlos Mendoza',
                role: 'Emprendedor',
                text: 'Para mi negocio es fundamental. La consolidación me permite traer inventario a precios competitivos.',
                rating: 5
              },
              {
                name: 'Ana Torres',
                role: 'Compradora online',
                text: 'El tracking en tiempo real y las notificaciones me dan total tranquilidad. ¡100% recomendado!',
                rating: 5
              }
            ].map((testimonial, index) => (
              <Card key={index} className="border-2">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                      {testimonial.name[0]}
                    </div>
                    <div>
                      <p className="font-semibold">{testimonial.name}</p>
                      <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-secondary text-secondary" />
                    ))}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground italic">"{testimonial.text}"</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Preguntas frecuentes</h2>
              <p className="text-lg text-muted-foreground">Todo lo que necesitas saber sobre Boxifly</p>
            </div>

            <Accordion type="single" collapsible className="space-y-4">
              <AccordionItem value="item-1" className="bg-white border-2 rounded-lg px-6">
                <AccordionTrigger className="text-left font-semibold">
                  ¿Cómo funciona el casillero en Miami?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Al registrarte, te asignamos una dirección única en Miami. Usa esta dirección al comprar en cualquier tienda online de USA. Nosotros recibimos, almacenamos y consolidamos tus paquetes antes de enviarlos a Perú.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-2" className="bg-white border-2 rounded-lg px-6">
                <AccordionTrigger className="text-left font-semibold">
                  ¿Cuánto tiempo tarda el envío?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  El proceso completo toma entre 7-10 días desde que consolidamos tu paquete hasta la entrega en tu domicilio en Perú. Puedes hacer seguimiento en tiempo real desde tu dashboard.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-3" className="bg-white border-2 rounded-lg px-6">
                <AccordionTrigger className="text-left font-semibold">
                  ¿Qué es la consolidación de paquetes?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Es cuando agrupamos varios de tus paquetes en uno solo antes del envío internacional. Esto reduce significativamente los costos de envío y aduanas, pudiendo ahorrarte hasta 60%.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-4" className="bg-white border-2 rounded-lg px-6">
                <AccordionTrigger className="text-left font-semibold">
                  ¿Hay productos prohibidos?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Sí. No podemos enviar productos peligrosos, armas, líquidos inflamables, medicamentos controlados ni productos perecederos. Consulta nuestra lista completa de productos prohibidos en la sección de términos y condiciones.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-5" className="bg-white border-2 rounded-lg px-6">
                <AccordionTrigger className="text-left font-semibold">
                  ¿Cómo funcionan los pagos?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Aceptamos transferencias bancarias, Yape, Plin y tarjetas de crédito/débito. Solo pagas cuando tu paquete está listo para ser enviado a Perú. Sin cargos anticipados ni sorpresas.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-primary to-secondary">
        <div className="container mx-auto px-4 text-center text-white">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            ¿Listo para empezar a ahorrar?
          </h2>
          <p className="text-lg mb-8 text-white/90 max-w-2xl mx-auto">
            Únete a miles de peruanos que ya confían en Boxifly para sus compras internacionales
          </p>
          <Button 
            size="lg" 
            className="bg-white text-primary hover:bg-white/90 text-lg px-12"
            onClick={() => navigate('/auth')}
          >
            Crear cuenta gratis
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-navy text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <img src={logoFull} alt="Boxifly" className="h-10 mb-4 brightness-0 invert" />
              <p className="text-sm text-white/70">
                Tu solución logística para envíos USA - Perú. Rápido, seguro y económico.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Servicios</h3>
              <ul className="space-y-2 text-sm text-white/70">
                <li><a href="#" className="hover:text-white transition-colors">Casillero Miami</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Consolidación</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Envío Express</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Servicio B2B</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Empresa</h3>
              <ul className="space-y-2 text-sm text-white/70">
                <li><a href="#" className="hover:text-white transition-colors">Nosotros</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Afiliados</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Términos y condiciones</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Contacto</h3>
              <ul className="space-y-3 text-sm text-white/70">
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <span>hola@boxifly.com</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  <span>+51 999 888 777</span>
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>Lima, Perú</span>
                </li>
              </ul>
              <div className="flex gap-3 mt-4">
                <a href="#" className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors">
                  <Facebook className="w-4 h-4" />
                </a>
                <a href="#" className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors">
                  <Instagram className="w-4 h-4" />
                </a>
                <a href="#" className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors">
                  <Twitter className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 pt-8 text-center text-sm text-white/50">
            <p>&copy; {new Date().getFullYear()} Boxifly. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
