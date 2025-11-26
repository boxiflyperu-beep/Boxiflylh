import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Package, Clock, Phone } from 'lucide-react';

interface Store {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  hours: string;
  coordinates: [number, number];
  deliveryZones: string[];
}

// Mock data de almacenes en Perú
const stores: Store[] = [
  {
    id: '1',
    name: 'Boxifly Lima Centro',
    address: 'Av. Javier Prado Este 4200, San Isidro',
    city: 'Lima',
    phone: '+51 999 999 001',
    hours: 'Lun-Vie: 9am-7pm, Sáb: 9am-2pm',
    coordinates: [-77.0282, -12.0982],
    deliveryZones: ['Lima Metropolitana', 'Callao', 'Lima Provincias']
  },
  {
    id: '2',
    name: 'Boxifly Arequipa',
    address: 'Calle Mercaderes 121, Centro Histórico',
    city: 'Arequipa',
    phone: '+51 999 999 002',
    hours: 'Lun-Vie: 9am-6pm, Sáb: 9am-1pm',
    coordinates: [-71.5370, -16.4090],
    deliveryZones: ['Arequipa', 'Puno', 'Cusco', 'Moquegua', 'Tacna']
  },
  {
    id: '3',
    name: 'Boxifly Trujillo',
    address: 'Av. España 234, Centro',
    city: 'Trujillo',
    phone: '+51 999 999 003',
    hours: 'Lun-Vie: 9am-6pm, Sáb: 9am-1pm',
    coordinates: [-79.0290, -8.1116],
    deliveryZones: ['La Libertad', 'Lambayeque', 'Cajamarca', 'Ancash']
  },
  {
    id: '4',
    name: 'Boxifly Cusco',
    address: 'Av. El Sol 456, Centro Histórico',
    city: 'Cusco',
    phone: '+51 999 999 004',
    hours: 'Lun-Vie: 9am-6pm, Sáb: 9am-1pm',
    coordinates: [-71.9675, -13.5319],
    deliveryZones: ['Cusco', 'Apurímac', 'Madre de Dios']
  }
];

export function ShippingCoverageMap() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);

  useEffect(() => {
    if (!mapContainer.current) return;

    // Initialize map
    const mapboxToken = import.meta.env.VITE_MAPBOX_PUBLIC_TOKEN;
    if (!mapboxToken) {
      console.error('Mapbox token no configurado');
      return;
    }

    mapboxgl.accessToken = mapboxToken;
    
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [-75.0152, -9.1900], // Centro de Perú
      zoom: 5,
      pitch: 0,
    });

    // Add navigation controls
    map.current.addControl(
      new mapboxgl.NavigationControl({
        visualizePitch: true,
      }),
      'top-right'
    );

    // Wait for map to load
    map.current.on('load', () => {
      if (!map.current) return;

      // Add coverage zones (circles around stores)
      stores.forEach((store, index) => {
        // Add source for coverage area
        map.current!.addSource(`coverage-${store.id}`, {
          type: 'geojson',
          data: {
            type: 'Feature',
            geometry: {
              type: 'Point',
              coordinates: store.coordinates
            },
            properties: {}
          }
        });

        // Add circle layer for coverage
        map.current!.addLayer({
          id: `coverage-circle-${store.id}`,
          type: 'circle',
          source: `coverage-${store.id}`,
          paint: {
            'circle-radius': {
              stops: [
                [5, 30],
                [8, 80]
              ]
            },
            'circle-color': '#1A73E8',
            'circle-opacity': 0.1,
            'circle-stroke-width': 2,
            'circle-stroke-color': '#1A73E8',
            'circle-stroke-opacity': 0.3
          }
        });

        // Create custom marker
        const el = document.createElement('div');
        el.className = 'custom-marker';
        el.style.width = '40px';
        el.style.height = '40px';
        el.style.borderRadius = '50%';
        el.style.backgroundColor = '#1A73E8';
        el.style.border = '3px solid white';
        el.style.boxShadow = '0 2px 10px rgba(0,0,0,0.3)';
        el.style.cursor = 'pointer';
        el.style.display = 'flex';
        el.style.alignItems = 'center';
        el.style.justifyContent = 'center';
        el.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;

        el.addEventListener('click', () => {
          setSelectedStore(store);
          map.current?.flyTo({
            center: store.coordinates,
            zoom: 12,
            duration: 1500
          });
        });

        // Add marker
        new mapboxgl.Marker(el)
          .setLngLat(store.coordinates)
          .setPopup(
            new mapboxgl.Popup({ offset: 25 })
              .setHTML(`
                <div style="padding: 8px;">
                  <h3 style="font-weight: bold; margin-bottom: 4px;">${store.name}</h3>
                  <p style="font-size: 12px; color: #666; margin-bottom: 4px;">${store.city}</p>
                  <p style="font-size: 12px; margin: 0;">${store.address}</p>
                </div>
              `)
          )
          .addTo(map.current!);
      });
    });

    // Cleanup
    return () => {
      map.current?.remove();
    };
  }, []);

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      {/* Map */}
      <div className="lg:col-span-2">
        <Card className="overflow-hidden">
          <div ref={mapContainer} className="w-full h-[600px]" />
        </Card>
      </div>

      {/* Store List / Selected Store Info */}
      <div className="space-y-4">
        {selectedStore ? (
          <Card className="p-6">
            <div className="space-y-4">
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-xl font-bold">{selectedStore.name}</h3>
                    <Badge variant="secondary" className="mt-1">
                      {selectedStore.city}
                    </Badge>
                  </div>
                  <button
                    onClick={() => setSelectedStore(null)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    ✕
                  </button>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium">Dirección</p>
                      <p className="text-sm text-muted-foreground">{selectedStore.address}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium">Teléfono</p>
                      <p className="text-sm text-muted-foreground">{selectedStore.phone}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium">Horario</p>
                      <p className="text-sm text-muted-foreground">{selectedStore.hours}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Package className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium mb-2">Zonas de cobertura</p>
                      <div className="flex flex-wrap gap-2">
                        {selectedStore.deliveryZones.map((zone) => (
                          <Badge key={zone} variant="outline" className="text-xs">
                            {zone}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        ) : (
          <Card className="p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              Nuestros almacenes
            </h3>
            <div className="space-y-3">
              {stores.map((store) => (
                <button
                  key={store.id}
                  onClick={() => {
                    setSelectedStore(store);
                    map.current?.flyTo({
                      center: store.coordinates,
                      zoom: 12,
                      duration: 1500
                    });
                  }}
                  className="w-full text-left p-3 border rounded-lg hover:border-primary hover:bg-primary/5 transition-all"
                >
                  <div className="font-semibold mb-1">{store.name}</div>
                  <div className="text-sm text-muted-foreground">{store.city}</div>
                </button>
              ))}
            </div>

            <div className="mt-6 p-4 bg-muted/50 rounded-lg">
              <p className="text-xs text-muted-foreground">
                💡 Haz clic en los marcadores del mapa o en los almacenes de la lista para ver más detalles
              </p>
            </div>
          </Card>
        )}

        {/* Coverage Info */}
        <Card className="p-6 bg-gradient-to-br from-primary/5 to-primary/10">
          <h4 className="font-bold mb-3">Cobertura Nacional</h4>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-success"></div>
              <span>Entrega 24-48h en ciudades principales</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary"></div>
              <span>Entrega 3-5 días en provincias</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-secondary"></div>
              <span>Retiro gratis en tienda</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
