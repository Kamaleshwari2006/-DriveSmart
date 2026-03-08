import { motion } from 'framer-motion';
import GPSMap from '@/components/GPSMap';
import DrivingBehaviorPanel from '@/components/DrivingBehaviorPanel';
import SurroundingsRadar from '@/components/SurroundingsRadar';
import SafeLocationCard from '@/components/SafeLocationCard';
import { VehicleData, DrivingBehavior, NearbyObject, SafeLocation } from '@/hooks/useVehicleData';
import { Navigation, Clock, Gauge, Activity } from 'lucide-react';

interface TrackingPageProps {
  data: VehicleData;
  drivingBehavior: DrivingBehavior;
  nearbyObjects: NearbyObject[];
  nearestSafe: SafeLocation;
}

const TrackingPage = ({ data, drivingBehavior, nearbyObjects, nearestSafe }: TrackingPageProps) => {
  return (
    <div className="min-h-screen pb-24 px-4 pt-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="font-display text-lg font-bold text-foreground">LIVE TRACKING</h1>
        <p className="text-xs text-muted-foreground mt-1">Real-time GPS position & AI analysis</p>
      </motion.div>

      <GPSMap data={data} safeRoute={drivingBehavior.safeRoute} interventionActive={drivingBehavior.interventionActive} />

      <div className="grid grid-cols-3 gap-3 mt-6">
        {[
          { icon: Gauge, label: 'Speed', value: `${data.speed} km/h` },
          { icon: Navigation, label: 'Heading', value: `${Math.round(data.longitude * 100) % 360}°` },
          { icon: Clock, label: 'Updated', value: new Date(data.timestamp).toLocaleTimeString() },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.1 }}
            className="glass-card p-4 text-center"
          >
            <item.icon className="w-4 h-4 text-primary mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">{item.label}</p>
            <p className="text-sm font-display font-bold text-foreground mt-1">{item.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Sensor Data */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="glass-card p-5 mt-6"
      >
        <h3 className="font-display text-sm text-muted-foreground mb-3 flex items-center gap-2">
          <Activity className="w-4 h-4 text-primary" /> SENSOR DATA
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Gyro X', value: data.gyroX, unit: '°/s' },
            { label: 'Gyro Y', value: data.gyroY, unit: '°/s' },
            { label: 'Gyro Z', value: data.gyroZ, unit: '°/s' },
            { label: 'Steering', value: data.steeringAngle, unit: '°' },
            { label: 'Braking', value: data.braking, unit: 'm/s²' },
            { label: 'Accel', value: data.acceleration, unit: 'm/s²' },
          ].map((s) => (
            <div key={s.label} className="flex justify-between text-xs">
              <span className="text-muted-foreground">{s.label}</span>
              <motion.span key={s.value} initial={{ opacity: 0.5 }} animate={{ opacity: 1 }} className="font-display text-foreground">
                {s.value} {s.unit}
              </motion.span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Surroundings */}
      <div className="mt-6">
        <SurroundingsRadar nearbyObjects={nearbyObjects} />
      </div>

      {/* Safe Location */}
      <div className="mt-6">
        <SafeLocationCard location={nearestSafe} isNavigating={drivingBehavior.interventionActive} />
      </div>

      {/* Driving Behavior */}
      <div className="mt-6">
        <DrivingBehaviorPanel behavior={drivingBehavior} />
      </div>
    </div>
  );
};

export default TrackingPage;
