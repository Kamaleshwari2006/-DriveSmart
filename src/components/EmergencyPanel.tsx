import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Phone, X, Brain, Shield, Car, Radar, Camera } from 'lucide-react';
import { useState } from 'react';
import { Alert, AlertType } from '@/hooks/useVehicleData';

interface EmergencyPanelProps {
  alerts: Alert[];
}

const alertIcons: Record<AlertType, typeof AlertTriangle> = {
  speed: Car,
  temperature: AlertTriangle,
  battery: AlertTriangle,
  accident: Shield,
  driving_behavior: Brain,
  proximity: Radar,
  camera: Camera,
};

const EmergencyPanel = ({ alerts }: EmergencyPanelProps) => {
  const [dismissed, setDismissed] = useState(false);

  if (alerts.length === 0 || dismissed) return null;

  const hasCritical = alerts.some(a => a.severity === 'critical');
  const hasAccident = alerts.some(a => a.type === 'accident');

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: -100, opacity: 0, scale: 0.9 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: -100, opacity: 0, scale: 0.9 }}
        transition={{ type: 'spring', damping: 15, stiffness: 100 }}
        className="fixed top-4 left-4 right-4 z-50 rounded-xl overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, hsl(0 72% 12%), hsl(0 72% 8%))',
          boxShadow: '0 0 30px hsl(var(--destructive) / 0.4), 0 0 60px hsl(var(--destructive) / 0.15)',
        }}
      >
        {/* Animated border with gradient */}
        <motion.div
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: hasCritical ? 0.4 : 0.8, repeat: Infinity }}
          className="absolute inset-0 rounded-xl"
          style={{
            border: '2px solid hsl(var(--destructive) / 0.7)',
            boxShadow: 'inset 0 0 20px hsl(var(--destructive) / 0.1)',
          }}
        />

        {/* Top warning strip */}
        <motion.div
          className="absolute top-0 left-0 right-0 h-0.5"
          style={{ background: 'hsl(var(--destructive))' }}
          animate={{ scaleX: [0, 1, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />

        {/* Full-screen flash for accidents */}
        {hasAccident && (
          <motion.div
            className="fixed inset-0 z-40 pointer-events-none"
            animate={{ opacity: [0, 0.12, 0] }}
            transition={{ duration: 0.6, repeat: Infinity }}
            style={{ background: 'hsl(var(--destructive))' }}
          />
        )}

        <div className="relative p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <motion.div
                animate={{
                  rotate: [0, -15, 15, -10, 10, 0],
                  scale: [1, 1.1, 1],
                }}
                transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 0.5 }}
              >
                <AlertTriangle className="w-6 h-6 text-destructive" style={{ filter: 'drop-shadow(0 0 8px hsl(var(--destructive) / 0.5))' }} />
              </motion.div>
              <div>
                <motion.h3
                  className="font-display text-base font-bold text-destructive tracking-wider"
                  animate={hasCritical ? { opacity: [0.7, 1, 0.7] } : {}}
                  transition={{ duration: 0.8, repeat: Infinity }}
                >
                  {hasAccident ? 'ACCIDENT DETECTED' : 'EMERGENCY ALERT'}
                </motion.h3>
                <span className="text-[10px] text-muted-foreground font-display tracking-wider">
                  {alerts.length} ACTIVE ALERT{alerts.length > 1 ? 'S' : ''}
                </span>
              </div>
            </div>
            <motion.button
              onClick={() => setDismissed(true)}
              className="text-muted-foreground hover:text-foreground p-1"
              whileTap={{ scale: 0.8 }}
            >
              <X className="w-5 h-5" />
            </motion.button>
          </div>

          {alerts.map((alert, i) => {
            const Icon = alertIcons[alert.type];
            return (
              <motion.div
                key={alert.id}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: i * 0.08, type: 'spring', damping: 15 }}
                className="flex items-center gap-2 mb-1.5 py-0.5"
              >
                <motion.div
                  animate={alert.severity === 'critical' ? { scale: [1, 1.2, 1] } : {}}
                  transition={{ duration: 0.8, repeat: alert.severity === 'critical' ? Infinity : 0 }}
                >
                  <Icon className="w-4 h-4 text-destructive shrink-0" />
                </motion.div>
                <p className={`text-sm ${alert.severity === 'critical' ? 'text-destructive-foreground font-semibold' : 'text-muted-foreground'}`}>
                  {alert.message}
                </p>
              </motion.div>
            );
          })}

          <div className="flex gap-3 mt-4">
            <motion.a
              href="tel:911"
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg font-display font-semibold text-xs tracking-wider transition-all"
              style={{
                background: 'hsl(var(--destructive))',
                color: 'hsl(var(--destructive-foreground))',
                boxShadow: '0 0 15px hsl(var(--destructive) / 0.4)',
              }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Phone className="w-4 h-4" /> CALL 911
            </motion.a>
            <motion.a
              href="sms:911"
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-secondary text-secondary-foreground font-display font-semibold text-xs tracking-wider"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              SEND SOS
            </motion.a>
          </div>

          {hasAccident && (
            <motion.p
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-[10px] text-muted-foreground mt-3 font-display tracking-wider"
            >
              📍 Location shared with emergency contacts automatically
            </motion.p>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default EmergencyPanel;
