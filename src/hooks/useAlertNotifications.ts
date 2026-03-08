import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { Alert } from '@/hooks/useVehicleData';

// Maps alert types to sonner toast styles
const alertConfig: Record<string, { icon: string; duration: number }> = {
  speed: { icon: '🚨', duration: 5000 },
  temperature: { icon: '🌡️', duration: 5000 },
  battery: { icon: '🔋', duration: 5000 },
  accident: { icon: '💥', duration: 10000 },
  driving_behavior: { icon: '🧠', duration: 6000 },
  proximity: { icon: '📡', duration: 4000 },
  camera: { icon: '📷', duration: 7000 },
};

export const useAlertNotifications = (alerts: Alert[]) => {
  const notifiedRef = useRef<Set<string>>(new Set());
  // Track last notification time per type to avoid spam
  const lastNotifTimeRef = useRef<Record<string, number>>({});

  useEffect(() => {
    const now = Date.now();

    for (const alert of alerts) {
      // Skip if already notified this exact alert
      if (notifiedRef.current.has(alert.id)) continue;

      // Rate-limit: max 1 toast per type per 10 seconds
      const lastTime = lastNotifTimeRef.current[alert.type] || 0;
      if (now - lastTime < 10000) continue;

      notifiedRef.current.add(alert.id);
      lastNotifTimeRef.current[alert.type] = now;

      const config = alertConfig[alert.type] || { icon: '⚠️', duration: 5000 };

      if (alert.severity === 'critical') {
        toast.error(alert.message, {
          description: buildDescription(alert),
          duration: config.duration,
          icon: config.icon,
          action: alert.type === 'accident' ? {
            label: 'Call 911',
            onClick: () => window.open('tel:911'),
          } : undefined,
        });
      } else {
        toast.warning(alert.message, {
          description: buildDescription(alert),
          duration: config.duration,
          icon: config.icon,
        });
      }

      // Clean up old IDs to prevent memory leak
      if (notifiedRef.current.size > 100) {
        const entries = Array.from(notifiedRef.current);
        entries.slice(0, 50).forEach(id => notifiedRef.current.delete(id));
      }
    }
  }, [alerts]);
};

function buildDescription(alert: Alert): string {
  if (!alert.data) return '';
  const parts: string[] = [];

  if (alert.data.speed !== undefined) parts.push(`Speed: ${alert.data.speed} km/h`);
  if (alert.data.lat !== undefined) parts.push(`📍 ${Number(alert.data.lat).toFixed(4)}, ${Number(alert.data.lng).toFixed(4)}`);
  if (alert.data.distance !== undefined) parts.push(`Distance: ${alert.data.distance}m ${alert.data.direction}`);
  if (alert.data.behavior !== undefined) parts.push(`${alert.data.behavior}`);
  if (alert.data.score !== undefined) parts.push(`Driver Score: ${alert.data.score}/100`);

  return parts.join(' · ');
}
