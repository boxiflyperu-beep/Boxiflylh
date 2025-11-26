import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";
import { ShippingCoverageMap } from "./ShippingCoverageMap";

interface ShippingCoverageModalProps {
  variant?: "default" | "outline" | "ghost";
  className?: string;
}

export function ShippingCoverageModal({ variant = "outline", className }: ShippingCoverageModalProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={variant} className={className}>
          <MapPin className="h-4 w-4 mr-2" />
          Ver cobertura de envíos
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-[95vw] max-h-[90vh] overflow-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <MapPin className="h-6 w-6 text-primary" />
            Cobertura de Envíos en Perú
          </DialogTitle>
          <DialogDescription>
            Encuentra nuestros almacenes y verifica si tu zona tiene cobertura
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4">
          <ShippingCoverageMap />
        </div>
      </DialogContent>
    </Dialog>
  );
}
