import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { VehicleData, DrivingBehavior } from '@/hooks/useVehicleData';

interface GPSMapProps {
  data: VehicleData;
  safeRoute?: DrivingBehavior['safeRoute'];
  interventionActive?: boolean;
}

const carIconHtml = (alert: boolean) => `<div style="
  width:32px;height:32px;border-radius:50%;
  background:${alert ? 'hsl(0,84%,60%)' : 'hsl(142,71%,45%)'};
  display:flex;align-items:center;justify-content:center;
  box-shadow:0 0 16px ${alert ? 'hsl(0,84%,60%,0.6)' : 'hsl(142,71%,45%,0.6)'};
  border:2px solid ${alert ? 'hsl(0,84%,70%)' : 'hsl(142,71%,55%)'};
"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg></div>`;

const safeIconHtml = `<div style="
  width:28px;height:28px;border-radius:50%;
  background:hsl(47,100%,50%);display:flex;align-items:center;justify-content:center;
  box-shadow:0 0 12px hsl(47,100%,50%,0.5);border:2px solid hsl(47,100%,60%);
"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></div>`;

const GPSMap = ({ data, safeRoute, interventionActive }: GPSMapProps) => {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const circleRef = useRef<L.Circle | null>(null);
  const routeRef = useRef<L.Polyline | null>(null);
  const safeMarkerRef = useRef<L.Marker | null>(null);

  // Initialize map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [data.latitude, data.longitude],
      zoom: 15,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    const icon = L.divIcon({ className: '', html: carIconHtml(false), iconSize: [32, 32], iconAnchor: [16, 16] });
    const marker = L.marker([data.latitude, data.longitude], { icon }).addTo(map);
    marker.bindPopup(`<b>🚗 Vehicle</b><br>Speed: ${data.speed} km/h`);

    const circle = L.circle([data.latitude, data.longitude], {
      radius: 50, color: 'hsl(142,71%,45%)', fillColor: 'hsl(142,71%,45%)', fillOpacity: 0.1, weight: 1,
    }).addTo(map);

    mapRef.current = map;
    markerRef.current = marker;
    circleRef.current = circle;

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update marker position
  useEffect(() => {
    if (!mapRef.current || !markerRef.current || !circleRef.current) return;

    const pos: L.LatLngExpression = [data.latitude, data.longitude];
    markerRef.current.setLatLng(pos);
    circleRef.current.setLatLng(pos);
    mapRef.current.panTo(pos, { animate: true, duration: 2 });

    const color = interventionActive ? 'hsl(0,84%,60%)' : 'hsl(142,71%,45%)';
    circleRef.current.setStyle({ color, fillColor: color });

    const icon = L.divIcon({ className: '', html: carIconHtml(!!interventionActive), iconSize: [32, 32], iconAnchor: [16, 16] });
    markerRef.current.setIcon(icon);
    markerRef.current.setPopupContent(
      `<b>🚗 Vehicle</b><br>Speed: ${data.speed} km/h<br>Temp: ${data.temperature}°C<br>Battery: ${data.battery}%`
    );
  }, [data.latitude, data.longitude, data.speed, data.temperature, data.battery, interventionActive]);

  // Update safe route
  useEffect(() => {
    if (!mapRef.current) return;

    // Clear old route
    if (routeRef.current) { routeRef.current.remove(); routeRef.current = null; }
    if (safeMarkerRef.current) { safeMarkerRef.current.remove(); safeMarkerRef.current = null; }

    if (safeRoute && safeRoute.length > 1) {
      const positions: L.LatLngExpression[] = safeRoute.map(p => [p.lat, p.lng]);
      routeRef.current = L.polyline(positions, {
        color: 'hsl(47,100%,50%)', weight: 4, dashArray: '10 6', opacity: 0.8,
      }).addTo(mapRef.current);

      const last = safeRoute[safeRoute.length - 1];
      const icon = L.divIcon({ className: '', html: safeIconHtml, iconSize: [28, 28], iconAnchor: [14, 14] });
      safeMarkerRef.current = L.marker([last.lat, last.lng], { icon }).addTo(mapRef.current);
      safeMarkerRef.current.bindPopup('<b>🛡️ Safe Location</b>');
    }
  }, [safeRoute]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className={`glass-card p-6 relative overflow-hidden ${interventionActive ? 'glow-destructive' : ''}`}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-sm text-muted-foreground flex items-center gap-2">
          <MapPin className="w-4 h-4 text-primary" /> LIVE GPS TRACKING
        </h3>
        <span className="text-xs text-primary flex items-center gap-1">
          <motion.span
            animate={{ scale: [1, 1.5, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
            className="w-2 h-2 rounded-full bg-accent inline-block"
          />
          LIVE
        </span>
      </div>

      <div ref={containerRef} className="w-full h-72 rounded-lg overflow-hidden border border-border" />

      <div className="flex justify-between mt-3 text-xs text-muted-foreground">
        <span>Lat: {data.latitude.toFixed(4)}</span>
        <span>Lng: {data.longitude.toFixed(4)}</span>
        {interventionActive && (
          <motion.span
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1, repeat: Infinity }}
            className="text-destructive font-display font-bold"
          >
            AUTO NAV
          </motion.span>
        )}
      </div>
    </motion.div>
  );
};

export default GPSMap;
