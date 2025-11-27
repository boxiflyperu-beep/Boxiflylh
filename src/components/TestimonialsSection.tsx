import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star } from "lucide-react";

const LANDING_TESTIMONIALS = [
  {
    name: "María González",
    role: "Usuario Personal Shopper",
    rating: 5,
    comment:
      "El servicio de Personal Shopper es increíble. Me ayudaron a conseguir productos que no encontraba en Perú. Todo el proceso fue súper fácil y transparente.",
    avatarUrl: undefined as string | undefined,
  },
  {
    name: "Carlos Mendoza",
    role: "Viajero Boxifly",
    rating: 5,
    comment:
      "Viajé con paquetes de Boxifly desde Miami y la experiencia fue excelente. La declaración jurada y todo el flujo están súper claros y ordenados.",
    avatarUrl: undefined,
  },
  {
    name: "Ana Rodríguez",
    role: "Cliente Courier",
    rating: 5,
    comment:
      "El servicio de courier es muy confiable. Mis paquetes llegaron de USA a Lima en tiempo récord y la consolidación me ahorró bastante en envío.",
    avatarUrl: undefined,
  },
  {
    name: "Luis Torres",
    role: "Cliente Tienda Online",
    rating: 5,
    comment:
      "La tienda online de Boxifly es un golazo. Los precios son excelentes, el pago es sencillo y todo llegó en perfectas condiciones.",
    avatarUrl: undefined,
  },
  {
    name: "Patricia Silva",
    role: "Cliente Multiservicio",
    rating: 5,
    comment:
      "He usado tanto el courier como el Personal Shopper y ambos servicios son espectaculares. La plataforma es intuitiva y el soporte responde rapidísimo.",
    avatarUrl: undefined,
  },
  {
    name: "Roberto Castillo",
    role: "Cliente B2B",
    rating: 5,
    comment:
      "Como empresa, Boxifly nos ha simplificado la importación. Las tarifas B2B son competitivas y el servicio corporativo es de primera.",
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
