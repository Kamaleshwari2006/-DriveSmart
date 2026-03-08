import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gauge, Thermometer, Battery, Fuel } from 'lucide-react';
import SpeedDial from '@/components/SpeedDial';
import MetricCard from '@/components/MetricCard';
import GPSMap from '@/components/GPSMap';
import EmergencyPanel from '@/components/EmergencyPanel';
import DrivingBehaviorPanel from '@/components/DrivingBehaviorPanel';
import SurroundingsRadar from '@/components/SurroundingsRadar';
import SafeLocationCard from '@/components/SafeLocationCard';
import DriverMonitor, { CriticalEvent } from '@/components/DriverMonitor';
import SafetyResponseOverlay from '@/components/SafetyResponseOverlay';
import DashboardBackground from '@/components/DashboardBackground';
import BootSequence from '@/components/BootSequence';
import { useAuth } from '@/hooks/useAuth';
import { useEmergencySms } from '@/hooks/useEmergencySms';
import { VehicleData, VehicleHistory, Alert, DrivingBehavior, NearbyObject, SafeLocation } from '@/hooks/useVehicleData';

interface DashboardPageProps {
  data: VehicleData;
  history: VehicleHistory;
  alerts: Alert[];
  drivingBehavior: DrivingBehavior;
  nearbyObjects: NearbyObject[];
  nearestSafe: SafeLocation;
}

const sectionVariants = {
  hidden: { opacity: 0, y: 25 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.08, ease: 'easeOut' as const },
  }),
};

const DashboardPage = ({ data, alerts, drivingBehavior, nearbyObjects, nearestSafe }: DashboardPageProps) => {
  const { user } = useAuth();
  const { sendEmergencySms, smsSending, smsSent, resetSmsState } = useEmergencySms(user?.id);
  const [safetyResponseActive, setSafetyResponseActive] = useState(false);
  const [safetyReason, setSafetyReason] = useState('');
  const [booting, setBooting] = useState(true);

  const handleCriticalEvent = useCallback((event: CriticalEvent) => {
    setSafetyReason(event.description);
    setSafetyResponseActive(true);
    sendEmergencySms(event.description, data.latitude, data.longitude);
  }, [sendEmergencySms, data.latitude, data.longitude]);

  const handleDismissSafety = useCallback(() => {
    setSafetyResponseActive(false);
    setSafetyReason('');
    resetSmsState();
  }, [resetSmsState]);

  return (
    <div className="min-h-screen pb-24 px-4 pt-6 relative">
      <AnimatePresence>
        {booting && <BootSequence onComplete={() => setBooting(false)} />}
      </AnimatePresence>
      <DashboardBackground />
      <EmergencyPanel alerts={alerts} />

      <SafetyResponseOverlay
        active={safetyResponseActive}
        reason={safetyReason}
        safeLocationName={nearestSafe.name}
        safeLocationDistance={nearestSafe.distance}
        smsSent={smsSent}
        smsSending={smsSending}
        onDismiss={handleDismissSafety}
        onCallEmergency={() => {}}
      />

      {/* Header with status indicators */}
      <motion.div
        custom={0}
        initial="hidden"
        animate="visible"
        variants={sectionVariants}
        className="mb-6 flex items-start justify-between relative z-10"
      >
        <div>
          <h1 className="font-display text-lg font-bold text-foreground tracking-wider">DASHBOARD</h1>
          <p className="text-xs text-muted-foreground mt-1 font-display tracking-wider">Real-time vehicle monitoring</p>
        </div>
        <div className="flex items-center gap-2">
          <motion.div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full"
            style={{ background: 'hsl(var(--accent) / 0.1)', border: '1px solid hsl(var(--accent) / 0.2)' }}
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <motion.span
              className="w-1.5 h-1.5 rounded-full bg-accent"
              animate={{ scale: [1, 1.5, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
            <span className="text-[9px] text-accent font-display tracking-widest">LIVE</span>
          </motion.div>
        </div>
      </motion.div>

      {/* Speed Dial */}
      <motion.div
        custom={1}
        initial="hidden"
        animate="visible"
        variants={sectionVariants}
        className="glass-card p-6 mb-6 relative z-10"
      >
        <SpeedDial speed={data.speed} />
        <div className="flex justify-center gap-8 mt-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <span className="font-display tracking-wider">RPM</span>
            <motion.span
              key={data.rpm}
              initial={{ scale: 1.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-primary font-display font-bold"
            >
              {data.rpm}
            </motion.span>
          </div>
          <div className="w-px h-4 bg-border" />
          <div className="flex items-center gap-1.5">
            <span className="font-display tracking-wider">ACCEL</span>
            <motion.span
              key={data.acceleration}
              initial={{ scale: 1.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-accent font-display font-bold"
            >
              {data.acceleration} m/s²
            </motion.span>
          </div>
        </div>
      </motion.div>

      {/* AI Driver Monitor */}
      <motion.div custom={2} initial="hidden" animate="visible" variants={sectionVariants} className="mb-6 relative z-10">
        <DriverMonitor userId={user?.id} onCriticalEvent={handleCriticalEvent} />
      </motion.div>

      {/* AI Driving Behavior */}
      <motion.div custom={3} initial="hidden" animate="visible" variants={sectionVariants} className="mb-6 relative z-10">
        <DrivingBehaviorPanel behavior={drivingBehavior} />
      </motion.div>

      {/* Safe Location */}
      {(drivingBehavior.interventionActive || alerts.some(a => a.severity === 'critical') || safetyResponseActive) && (
        <motion.div custom={4} initial="hidden" animate="visible" variants={sectionVariants} className="mb-6 relative z-10">
          <SafeLocationCard location={nearestSafe} isNavigating={drivingBehavior.interventionActive || safetyResponseActive} />
        </motion.div>
      )}

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6 relative z-10">
        <MetricCard title="Temp" value={data.temperature} unit="°C" icon={Thermometer}
          route="/metric/temperature" color="warning" isCritical={data.temperature > 90} delay={0.1} />
        <MetricCard title="Battery" value={data.battery} unit="%" icon={Battery}
          route="/metric/battery" color="accent" isCritical={data.battery < 20} delay={0.15} />
        <MetricCard title="Speed" value={data.speed} unit="km/h" icon={Gauge}
          route="/metric/speed" color="primary" isCritical={data.speed > 140} delay={0.2} />
        <MetricCard title="Fuel" value={Math.round(data.fuel)} unit="%" icon={Fuel}
          route="/metric/fuel" color="primary" delay={0.25} />
      </div>

      {/* Surroundings Radar */}
      <motion.div custom={6} initial="hidden" animate="visible" variants={sectionVariants} className="mb-6 relative z-10">
        <SurroundingsRadar nearbyObjects={nearbyObjects} />
      </motion.div>

      {/* GPS Map */}
      <motion.div custom={7} initial="hidden" animate="visible" variants={sectionVariants} className="relative z-10">
        <GPSMap data={data} safeRoute={drivingBehavior.safeRoute} interventionActive={drivingBehavior.interventionActive || safetyResponseActive} />
      </motion.div>
    </div>
  );
};

export default DashboardPage;
