import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { X, Mail, Gift } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function NewsletterPopup() {
  const [isVisible, setIsVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    // Mostrar popup después de 10 segundos si no se ha cerrado antes
    const hasSeenPopup = localStorage.getItem("newsletter-popup-seen");
    if (!hasSeenPopup) {
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 10000);
      return () => clearTimeout(timer);
    }
  }, []);

  const subscribe = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("newsletter_subscribers")
        .insert({
          email: email,
          full_name: name || null,
        });

      if (error) {
        if (error.code === "23505") {
          throw new Error("Este correo ya está suscrito");
        }
        throw error;
      }
    },
    onSuccess: () => {
      toast({
        title: "¡Suscripción exitosa!",
        description: "Recibirás un cupón de 10% en tu correo",
      });
      setIsVisible(false);
      localStorage.setItem("newsletter-popup-seen", "true");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleClose = () => {
    setIsVisible(false);
    localStorage.setItem("newsletter-popup-seen", "true");
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
      <Card className="max-w-md w-full shadow-2xl animate-in zoom-in duration-300 relative">
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-3 right-3 z-10 h-8 w-8 rounded-full bg-white/90 hover:bg-white shadow-md transition-all hover:scale-110"
          onClick={handleClose}
        >
          <X className="h-5 w-5 text-gray-700" />
        </Button>

        <CardHeader className="bg-gradient-to-br from-primary to-primary/80 text-white text-center pb-8">
          <div className="mx-auto mb-4 w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
            <Gift className="h-8 w-8" />
          </div>
          <CardTitle className="text-3xl mb-2">
            ¡10% de descuento!
          </CardTitle>
          <p className="text-white/90">
            Únete a nuestra comunidad y recibe ofertas exclusivas
          </p>
        </CardHeader>

        <CardContent className="p-6 space-y-4">
          <div className="space-y-2">
            <Input
              placeholder="Tu nombre (opcional)"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              type="email"
              placeholder="Tu correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <Button
            className="w-full h-12 text-base"
            onClick={() => subscribe.mutate()}
            disabled={!email || subscribe.isPending}
          >
            <Mail className="h-4 w-4 mr-2" />
            {subscribe.isPending ? "Suscribiendo..." : "Obtener mi descuento"}
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            Al suscribirte aceptas recibir correos promocionales. Puedes darte de baja en cualquier momento.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
