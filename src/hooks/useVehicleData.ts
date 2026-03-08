import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface VehicleData {
  speed: number;
  temperature: number;
  battery: number;
  rpm: number;
  fuel: number;
  latitude: number;
  longitude: number;
  acceleration: number;
  braking: number;
  gyroX: number;
  gyroY: number;
  gyroZ: number;
  steeringAngle: number;
  timestamp: number;
}

export interface VehicleHistory {
  speed: number[];
  temperature: number[];
  battery: number[];
  fuel: number[];
  acceleration: number[];
  timestamps: string[];
}

export interface DrivingBehavior {
  score: number;
  status: 'normal' | 'drowsy' | 'distracted' | 'erratic';
  confidence: number;
  warnings: string[];
  safeRoute: { lat: number; lng: number }[] | null;
  interventionActive: boolean;
}

export interface NearbyObject {
  id: string;
  type: 'vehicle' | 'pedestrian' | 'obstacle';
  distance: number; // meters
  direction: 'front' | 'rear' | 'left' | 'right';
  speed: number;
  threat: 'low' | 'medium' | 'high';
}

export interface SafeLocation {
  name: string;
  lat: number;
  lng: number;
  type: 'parking' | 'roadside' | 'gas_station';
  distance: number; // km
}

export type AlertType = 'speed' | 'temperature' | 'battery' | 'accident' | 'driving_behavior' | 'proximity' | 'camera';

export interface Alert {
  id: string;
  type: AlertType;
  message: string;
  severity: 'warning' | 'critical';
  timestamp: number;
  data?: Record<string, string | number>;
}

const HISTORY_SIZE = 50;

// Simulated safe locations near the vehicle
const SAFE_LOCATIONS: SafeLocation[] = [
  { name: 'Marina Beach Parking', lat: 13.0500, lng: 80.2824, type: 'parking', distance: 0.5 },
  { name: 'Anna Salai Rest Area', lat: 13.0700, lng: 80.2550, type: 'roadside', distance: 0.8 },
  { name: 'HP Petrol Station', lat: 13.0900, lng: 80.2800, type: 'gas_station', distance: 1.2 },
];

const generateVehicleData = (prev: VehicleData): VehicleData => {
  const speedDelta = (Math.random() - 0.48) * 15;
  const speed = Math.max(0, Math.min(200, prev.speed + speedDelta));
  const tempDelta = (Math.random() - 0.45) * 3;
  const temperature = Math.max(60, Math.min(110, prev.temperature + tempDelta));
  const batteryDelta = (Math.random() - 0.55) * 2;
  const battery = Math.max(5, Math.min(100, prev.battery + batteryDelta));
  const acceleration = speedDelta / 3;
  const braking = speedDelta < -3 ? Math.abs(speedDelta) / 2 : 0;
  const gyroX = prev.gyroX + (Math.random() - 0.5) * 2;
  const gyroY = prev.gyroY + (Math.random() - 0.5) * 2;
  const gyroZ = prev.gyroZ + (Math.random() - 0.5) * 1.5;
  const steeringAngle = Math.max(-45, Math.min(45, prev.steeringAngle + (Math.random() - 0.5) * 10));

  return {
    speed: Math.round(speed),
    temperature: Math.round(temperature * 10) / 10,
    battery: Math.round(battery),
    rpm: Math.round(speed * 35 + Math.random() * 500),
    fuel: Math.max(0, Math.min(100, prev.fuel - Math.random() * 0.3)),
    latitude: prev.latitude + (Math.random() - 0.5) * 0.001,
    longitude: prev.longitude + (Math.random() - 0.5) * 0.001,
    acceleration: Math.round(acceleration * 100) / 100,
    braking: Math.round(braking * 100) / 100,
    gyroX: Math.round(gyroX * 100) / 100,
    gyroY: Math.round(gyroY * 100) / 100,
    gyroZ: Math.round(gyroZ * 100) / 100,
    steeringAngle: Math.round(steeringAngle * 10) / 10,
    timestamp: Date.now(),
  };
};

// Simulate nearby objects detection (sensors/camera)
const detectNearbyObjects = (): NearbyObject[] => {
  const objects: NearbyObject[] = [];
  const count = Math.floor(Math.random() * 4);
  const types: NearbyObject['type'][] = ['vehicle', 'pedestrian', 'obstacle'];
  const directions: NearbyObject['direction'][] = ['front', 'rear', 'left', 'right'];

  for (let i = 0; i < count; i++) {
    const distance = Math.round((5 + Math.random() * 95) * 10) / 10;
    const type = types[Math.floor(Math.random() * types.length)];
    objects.push({
      id: `obj-${Date.now()}-${i}`,
      type,
      distance,
      direction: directions[Math.floor(Math.random() * directions.length)],
      speed: type === 'pedestrian' ? Math.round(Math.random() * 6) : Math.round(Math.random() * 120),
      threat: distance < 10 ? 'high' : distance < 30 ? 'medium' : 'low',
    });
  }
  return objects;
};

// Simulate camera-based driver behavior detection
const detectDriverBehaviorCamera = (): { detected: boolean; behavior: string } | null => {
  const roll = Math.random();
  if (roll < 0.03) return { detected: true, behavior: 'Eyes closed — possible fatigue' };
  if (roll < 0.05) return { detected: true, behavior: 'Phone usage detected' };
  if (roll < 0.07) return { detected: true, behavior: 'Yawning detected — drowsiness risk' };
  if (roll < 0.08) return { detected: true, behavior: 'Driver looking away — distraction' };
  return null;
};

const detectAccident = (current: VehicleData, prev: VehicleData): boolean => {
  const suddenDeceleration = current.acceleration < -4;
  const highImpact = Math.abs(current.gyroX) > 8 || Math.abs(current.gyroY) > 8;
  const speedDrop = prev.speed - current.speed > 40;
  const heavyBraking = current.braking > 5;
  let score = 0;
  if (suddenDeceleration) score += 3;
  if (highImpact) score += 4;
  if (speedDrop) score += 3;
  if (heavyBraking) score += 2;
  return score >= 5;
};

const analyzeDrivingBehavior = (history: VehicleData[], current: VehicleData): DrivingBehavior => {
  if (history.length < 5) {
    return { score: 100, status: 'normal', confidence: 0.3, warnings: [], safeRoute: null, interventionActive: false };
  }
  const warnings: string[] = [];
  let score = 100;

  const recentSteering = history.slice(-10).map(d => d.steeringAngle);
  const steeringVariance = recentSteering.reduce((acc, s, i, arr) => {
    if (i === 0) return 0;
    return acc + Math.abs(s - arr[i - 1]);
  }, 0) / recentSteering.length;
  if (steeringVariance > 12) { score -= 30; warnings.push('Erratic steering detected'); }
  if (Math.abs(current.gyroY) > 5) { score -= 20; warnings.push('Possible lane departure'); }

  const recentSpeeds = history.slice(-10).map(d => d.speed);
  const speedVariance = recentSpeeds.reduce((acc, s, i, arr) => {
    if (i === 0) return 0;
    return acc + Math.abs(s - arr[i - 1]);
  }, 0) / recentSpeeds.length;
  if (speedVariance < 1 && Math.abs(current.gyroY) > 3) { score -= 25; warnings.push('Drowsiness indicators detected'); }
  if (current.braking > 3 && speedVariance < 2) { score -= 15; warnings.push('Sudden braking — possible distraction'); }

  let status: DrivingBehavior['status'] = 'normal';
  if (score < 40) status = 'erratic';
  else if (score < 55 && warnings.some(w => w.includes('Drowsiness'))) status = 'drowsy';
  else if (score < 65 && warnings.some(w => w.includes('distraction'))) status = 'distracted';
  score = Math.max(0, Math.min(100, score));

  let safeRoute: { lat: number; lng: number }[] | null = null;
  let interventionActive = false;
  if (score < 40) {
    interventionActive = true;
    const nearest = SAFE_LOCATIONS[0];
    safeRoute = [
      { lat: current.latitude, lng: current.longitude },
      { lat: current.latitude + (nearest.lat - current.latitude) * 0.25, lng: current.longitude + (nearest.lng - current.longitude) * 0.25 },
      { lat: current.latitude + (nearest.lat - current.latitude) * 0.5, lng: current.longitude + (nearest.lng - current.longitude) * 0.5 },
      { lat: current.latitude + (nearest.lat - current.latitude) * 0.75, lng: current.longitude + (nearest.lng - current.longitude) * 0.75 },
      { lat: nearest.lat, lng: nearest.lng },
    ];
  }

  return { score, status, confidence: Math.min(0.95, 0.3 + history.length * 0.05), warnings, safeRoute, interventionActive };
};

// Find nearest safe location based on current position
const findNearestSafeLocation = (lat: number, lng: number): SafeLocation => {
  let nearest = SAFE_LOCATIONS[0];
  let minDist = Infinity;
  for (const loc of SAFE_LOCATIONS) {
    const dist = Math.sqrt(Math.pow(loc.lat - lat, 2) + Math.pow(loc.lng - lng, 2));
    if (dist < minDist) { minDist = dist; nearest = loc; }
  }
  return nearest;
};

export const useVehicleData = (userId?: string) => {
  const userIdRef = useRef(userId);
  userIdRef.current = userId;

  const [data, setData] = useState<VehicleData>({
    speed: 72, temperature: 78, battery: 85, rpm: 2520, fuel: 68,
    latitude: 13.0827, longitude: 80.2707, acceleration: 0, braking: 0,
    gyroX: 0, gyroY: 0, gyroZ: 0, steeringAngle: 0, timestamp: Date.now(),
  });

  const [history, setHistory] = useState<VehicleHistory>({
    speed: Array.from({ length: 10 }, () => 70 + Math.random() * 10),
    temperature: Array.from({ length: 10 }, () => 76 + Math.random() * 4),
    battery: Array.from({ length: 10 }, () => 83 + Math.random() * 4),
    fuel: Array.from({ length: 10 }, () => 65 + Math.random() * 5),
    acceleration: Array.from({ length: 10 }, () => (Math.random() - 0.5) * 4),
    timestamps: Array.from({ length: 10 }, (_, i) => {
      const d = new Date(Date.now() - (9 - i) * 3000);
      return d.toLocaleTimeString();
    }),
  });

  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [drivingBehavior, setDrivingBehavior] = useState<DrivingBehavior>({
    score: 100, status: 'normal', confidence: 0, warnings: [], safeRoute: null, interventionActive: false,
  });
  const [nearbyObjects, setNearbyObjects] = useState<NearbyObject[]>([]);
  const [nearestSafe, setNearestSafe] = useState<SafeLocation>(SAFE_LOCATIONS[0]);

  const dataHistoryRef = useRef<VehicleData[]>([]);
  const saveCounterRef = useRef(0);
  // Track which alert IDs have been notified to avoid duplicate toasts
  const notifiedAlertsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const persistTelemetry = async (d: VehicleData) => {
      const uid = userIdRef.current;
      if (!uid) return;
      try {
        await supabase.from('vehicle_telemetry').insert({
          user_id: uid, speed: d.speed, temperature: d.temperature, battery: d.battery,
          rpm: d.rpm, fuel: d.fuel, latitude: d.latitude, longitude: d.longitude,
          acceleration: d.acceleration, braking: d.braking, gyro_x: d.gyroX,
          gyro_y: d.gyroY, gyro_z: d.gyroZ, steering_angle: d.steeringAngle,
        });
      } catch (e) {
        console.error('Failed to persist telemetry:', e);
      }
    };

    const persistAlert = async (alert: Alert, d: VehicleData) => {
      const uid = userIdRef.current;
      if (!uid) return;
      try {
        await supabase.from('alerts').insert({
          user_id: uid, alert_type: alert.type, message: alert.message,
          severity: alert.severity, latitude: d.latitude, longitude: d.longitude,
        });
      } catch (e) {
        console.error('Failed to persist alert:', e);
      }
    };

    const interval = setInterval(() => {
      setData((prev) => {
        const next = generateVehicleData(prev);
        dataHistoryRef.current = [...dataHistoryRef.current.slice(-(HISTORY_SIZE - 1)), next];

        // Detect nearby objects (sensor/camera simulation)
        const nearby = detectNearbyObjects();
        setNearbyObjects(nearby);

        // Detect driver behavior via camera
        const cameraBehavior = detectDriverBehaviorCamera();

        // Update nearest safe location
        setNearestSafe(findNearestSafeLocation(next.latitude, next.longitude));

        // Build alerts
        const newAlerts: Alert[] = [];
        const ts = Date.now();

        if (next.speed > 140) {
          newAlerts.push({
            id: `speed-${ts}`, type: 'speed', severity: 'critical', timestamp: ts,
            message: `SPEED CRITICAL: ${next.speed} km/h`,
            data: { speed: next.speed, lat: next.latitude, lng: next.longitude },
          });
        }
        if (next.temperature > 90) {
          newAlerts.push({
            id: `temp-${ts}`, type: 'temperature', severity: 'critical', timestamp: ts,
            message: `TEMP CRITICAL: ${next.temperature}°C`,
            data: { temperature: next.temperature, lat: next.latitude, lng: next.longitude },
          });
        }
        if (next.battery < 20) {
          newAlerts.push({
            id: `bat-${ts}`, type: 'battery', severity: 'critical', timestamp: ts,
            message: `BATTERY LOW: ${next.battery}%`,
            data: { battery: next.battery, lat: next.latitude, lng: next.longitude },
          });
        }
        if (detectAccident(next, prev)) {
          newAlerts.push({
            id: `accident-${ts}`, type: 'accident', severity: 'critical', timestamp: ts,
            message: 'AI DETECTED: Possible accident/collision!',
            data: { speed: next.speed, acceleration: next.acceleration, lat: next.latitude, lng: next.longitude },
          });
        }

        // Proximity alerts
        const highThreat = nearby.filter(o => o.threat === 'high');
        if (highThreat.length > 0) {
          const obj = highThreat[0];
          newAlerts.push({
            id: `prox-${ts}`, type: 'proximity', severity: 'warning', timestamp: ts,
            message: `⚠ ${obj.type.toUpperCase()} ${obj.distance}m ${obj.direction} — HIGH RISK`,
            data: { objectType: obj.type, distance: obj.distance, direction: obj.direction },
          });
        }

        // Camera-based driver alerts
        if (cameraBehavior) {
          newAlerts.push({
            id: `camera-${ts}`, type: 'camera', severity: 'critical', timestamp: ts,
            message: `CAMERA: ${cameraBehavior.behavior}`,
            data: { behavior: cameraBehavior.behavior, speed: next.speed, lat: next.latitude, lng: next.longitude },
          });
        }

        // Driving behavior analysis
        const behavior = analyzeDrivingBehavior(dataHistoryRef.current, next);
        if (behavior.status !== 'normal' && behavior.confidence > 0.5) {
          newAlerts.push({
            id: `behavior-${ts}`, type: 'driving_behavior', timestamp: ts,
            message: `AI DRIVING: ${behavior.status.toUpperCase()} behavior (score: ${behavior.score})`,
            severity: behavior.score < 40 ? 'critical' : 'warning',
            data: { score: behavior.score, status: behavior.status },
          });
        }

        // Persist critical alerts
        newAlerts.filter(a => a.severity === 'critical').forEach(a => persistAlert(a, next));

        setAlerts(newAlerts);
        setDrivingBehavior(behavior);

        setHistory((h) => ({
          speed: [...h.speed.slice(-(HISTORY_SIZE - 1)), next.speed],
          temperature: [...h.temperature.slice(-(HISTORY_SIZE - 1)), next.temperature],
          battery: [...h.battery.slice(-(HISTORY_SIZE - 1)), next.battery],
          fuel: [...h.fuel.slice(-(HISTORY_SIZE - 1)), Math.round(next.fuel)],
          acceleration: [...h.acceleration.slice(-(HISTORY_SIZE - 1)), next.acceleration],
          timestamps: [...h.timestamps.slice(-(HISTORY_SIZE - 1)), new Date(next.timestamp).toLocaleTimeString()],
        }));

        saveCounterRef.current++;
        if (saveCounterRef.current % 5 === 0) {
          persistTelemetry(next);
        }

        return next;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return { data, history, alerts, drivingBehavior, nearbyObjects, nearestSafe, notifiedAlertsRef };
};
