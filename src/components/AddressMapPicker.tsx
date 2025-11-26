import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { MapPin, Navigation, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface AddressMapPickerProps {
  address: string;
  city: string;
  onAddressChange: (address: string) => void;
  onCityChange: (city: string) => void;
  onCoordinatesChange?: (lat: number, lng: number) => void;
}

export function AddressMapPicker({
  address,
  city,
  onAddressChange,
  onCityChange,
  onCoordinatesChange,
}: AddressMapPickerProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const marker = useRef<mapboxgl.Marker | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const { toast } = useToast();

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    const mapboxToken = import.meta.env.VITE_MAPBOX_PUBLIC_TOKEN;
    if (!mapboxToken) {
      console.error('Mapbox token not configured');
      return;
    }

    mapboxgl.accessToken = mapboxToken;

    // Initialize map centered on Peru
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [-77.0428, -12.0464], // Lima, Peru
      zoom: 12,
      attributionControl: false,
    });

    // Add navigation controls
    map.current.addControl(
      new mapboxgl.NavigationControl({
        visualizePitch: false,
      }),
      'top-right'
    );

    // Add scale control
    map.current.addControl(
      new mapboxgl.ScaleControl({
        maxWidth: 100,
        unit: 'metric'
      }),
      'bottom-left'
    );

    // Add draggable marker
    marker.current = new mapboxgl.Marker({
      draggable: true,
      color: '#1A73E8',
    })
      .setLngLat([-77.0428, -12.0464])
      .addTo(map.current);

    // Handle marker drag end
    marker.current.on('dragend', async () => {
      if (!marker.current) return;
      const lngLat = marker.current.getLngLat();
      await reverseGeocode(lngLat.lng, lngLat.lat);
    });

    // Cleanup
    return () => {
      marker.current?.remove();
      map.current?.remove();
    };
  }, []);

  // Geocode address when user searches
  const geocodeAddress = async (query: string) => {
    if (!query.trim()) return;

    setIsSearching(true);
    const mapboxToken = import.meta.env.VITE_MAPBOX_PUBLIC_TOKEN;

    try {
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
          query + ', Peru'
        )}.json?access_token=${mapboxToken}&country=PE&language=es&limit=1`
      );

      if (!response.ok) throw new Error('Error al buscar la dirección');

      const data = await response.json();

      if (data.features && data.features.length > 0) {
        const feature = data.features[0];
        const [lng, lat] = feature.center;

        // Update map and marker
        if (map.current && marker.current) {
          map.current.flyTo({
            center: [lng, lat],
            zoom: 16,
            duration: 1500,
          });
          marker.current.setLngLat([lng, lat]);
        }

        // Extract address components
        const placeName = feature.place_name;
        const cityFeature = feature.context?.find((c: any) => 
          c.id.includes('place')
        );
        
        onAddressChange(feature.text || placeName);
        if (cityFeature) {
          onCityChange(cityFeature.text);
        }
        
        if (onCoordinatesChange) {
          onCoordinatesChange(lat, lng);
        }

        toast({
          title: 'Ubicación encontrada',
          description: 'Puedes ajustar el pin arrastrándolo',
        });
      } else {
        toast({
          title: 'No se encontró la dirección',
          description: 'Intenta con una dirección más específica',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      toast({
        title: 'Error al buscar dirección',
        description: 'Por favor intenta nuevamente',
        variant: 'destructive',
      });
    } finally {
      setIsSearching(false);
    }
  };

  // Reverse geocode coordinates to address
  const reverseGeocode = async (lng: number, lat: number) => {
    const mapboxToken = import.meta.env.VITE_MAPBOX_PUBLIC_TOKEN;

    try {
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${mapboxToken}&country=PE&language=es&types=address,poi,place`
      );

      if (!response.ok) throw new Error('Error al obtener la dirección');

      const data = await response.json();

      if (data.features && data.features.length > 0) {
        const feature = data.features[0];
        const cityFeature = feature.context?.find((c: any) => 
          c.id.includes('place')
        );

        onAddressChange(feature.place_name);
        if (cityFeature) {
          onCityChange(cityFeature.text);
        }
        
        if (onCoordinatesChange) {
          onCoordinatesChange(lat, lng);
        }
      }
    } catch (error) {
      console.error('Reverse geocoding error:', error);
    }
  };

  // Handle search on enter
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    geocodeAddress(searchQuery);
  };

  // Get current location
  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: 'Geolocalización no disponible',
        description: 'Tu navegador no soporta geolocalización',
        variant: 'destructive',
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        if (map.current && marker.current) {
          map.current.flyTo({
            center: [longitude, latitude],
            zoom: 16,
            duration: 1500,
          });
          marker.current.setLngLat([longitude, latitude]);
          await reverseGeocode(longitude, latitude);
        }

        toast({
          title: 'Ubicación detectada',
          description: 'Pin actualizado a tu ubicación actual',
        });
      },
      (error) => {
        toast({
          title: 'Error al obtener ubicación',
          description: 'No se pudo acceder a tu ubicación',
          variant: 'destructive',
        });
      }
    );
  };

  return (
    <Card className="overflow-hidden">
      <div className="p-4 bg-muted/30 border-b">
        <Label className="text-sm font-medium mb-3 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-primary" />
          Confirma tu ubicación en el mapa
        </Label>
        
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="flex-1">
            <Input
              placeholder="Buscar dirección: Av. Principal 123, Miraflores"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10"
            />
          </div>
          <Button
            type="submit"
            disabled={isSearching}
            size="default"
            className="px-4"
          >
            <Search className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="default"
            onClick={handleGetCurrentLocation}
            className="px-4"
          >
            <Navigation className="h-4 w-4" />
          </Button>
        </form>

        <p className="text-xs text-muted-foreground mt-3 flex items-start gap-2">
          <MapPin className="h-3 w-3 mt-0.5 flex-shrink-0" />
          <span>Arrastra el pin para ajustar la ubicación exacta de entrega</span>
        </p>
      </div>

      <div
        ref={mapContainer}
        className="w-full h-[400px] md:h-[500px] bg-muted relative"
        style={{ touchAction: 'pan-y' }}
      >
        <div className="absolute top-4 left-4 bg-background/95 backdrop-blur-sm px-3 py-2 rounded-lg shadow-lg border z-10">
          <p className="text-xs font-medium text-primary flex items-center gap-2">
            <MapPin className="h-3 w-3" />
            {city || 'Buscando ubicación...'}
          </p>
        </div>
      </div>
    </Card>
  );
}
