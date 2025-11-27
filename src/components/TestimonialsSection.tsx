import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star } from "lucide-react";

const LANDING_TESTIMONIALS = [
  {
    name: "María González",
    role: "Personal Shopper",
    rating: 5,
    comment:
      "Necesitaba unos Nike Air Jordan que estaban agotados en Perú. Mi shopper los consiguió en 3 días y llegaron impecables. El proceso fue transparente y súper fácil. ¡100% recomendado!",
    avatarUrl: undefined as string | undefined,
  },
  {
    name: "Carlos Mendoza",
    role: "Viajero",
    rating: 5,
    comment:
      "Viajé con 5 paquetes desde Miami sin complicaciones. La declaración jurada digital y el sistema de tracking son brutales. Gané $200 extra por viaje. Excelente oportunidad.",
    avatarUrl: undefined,
  },
  {
    name: "Ana Rodríguez",
    role: "Servicio Courier",
    rating: 5,
    comment:
      "Consolidé 4 paquetes de diferentes tiendas y me ahorré 60% en envío. Llegaron en 8 días directo a mi casa en Lima. El tracking en tiempo real me dio total tranquilidad.",
    avatarUrl: undefined,
  },
  {
    name: "Luis Torres",
    role: "Tienda Online",
    rating: 5,
    comment:
      "La tienda online tiene productos originales a precios increíbles. Compré un MacBook y llegó en 5 días. El programa de puntos me dio $30 de descuento en mi segunda compra.",
    avatarUrl: undefined,
  },
  {
    name: "Patricia Silva",
    role: "Cliente Frecuente",
    rating: 5,
    comment:
      "Llevo 6 meses usando Boxifly para todo: courier, personal shopper y la tienda. Ya soy VIP Gold y los beneficios son increíbles. Mejor que cualquier otra opción del mercado.",
    avatarUrl: undefined,
  },
  {
    name: "Roberto Castillo",
    role: "Empresario B2B",
    rating: 5,
    comment:
      "Importo productos para mi negocio y Boxifly me da tarifas corporativas competitivas. Consolidación rápida, facturación clara y atención personalizada. Ahorro 40% vs otros couriers.",
    avatarUrl: undefined,
  },
];

export function TestimonialsSection() {
  if (!LANDING_TESTIMONIALS.length) return null;

  return (
    <section id="testimonios" className="py-24 bg-gradient-to-br from-muted/30 to-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <span className="text-secondary font-semibold text-sm uppercase tracking-wider mb-3 block">
            Testimonios
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Lo que dicen nuestros clientes
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Opiniones reales sobre nuestros servicios de Personal Shopper, Viajeros, Courier y Tienda Online
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {LANDING_TESTIMONIALS.map((testimonial) => (
            <Card
              key={testimonial.name + testimonial.role}
              className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-2"
            >
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-4">
                  <Avatar className="h-14 w-14">
                    {testimonial.avatarUrl && (
                      <AvatarImage src={testimonial.avatarUrl} alt={testimonial.name} />
                    )}
                    <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                      {testimonial.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg">{testimonial.name}</h3>
                    {testimonial.role && (
                      <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                    )}
                  </div>
                </div>

                <div className="flex gap-1 mb-3">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-secondary text-secondary" />
                  ))}
                </div>

                <p className="text-muted-foreground leading-relaxed">"{testimonial.comment}"</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
