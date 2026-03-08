import { motion } from 'framer-motion';
import { MapPin, Navigation2, ParkingCircle, Fuel, TreePine, Route } from 'lucide-react';
import { SafeLocation } from '@/hooks/useVehicleData';

interface SafeLocationCardProps {
  location: SafeLocation;
  isNavigating: boolean;
}

const typeConfig = {
  parking: { icon: ParkingCircle, label: 'Parking Area', colorClass: 'text-primary', bgColor: '--primary' },
  roadside: { icon: TreePine, label: 'Rest Area', colorClass: 'text-accent', bgColor: '--accent' },
  gas_station: { icon: Fuel, label: 'Gas Station', colorClass: 'text-warning', bgColor: '--warning' },
};

const SafeLocationCard = ({ location, isNavigating }: SafeLocationCardProps) => {
  const config = typeConfig[location.type];
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', damping: 15 }}
      className={`glass-card p-4 relative overflow-hidden ${isNavigating ? 'glow-accent border-accent/50' : ''}`}
    >
      {/* Navigation scanning effect */}
      {isNavigating && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'linear-gradient(90deg, transparent, hsl(var(--accent) / 0.05), transparent)' }}
          animate={{ x: ['-100%', '100%'] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        />
      )}

      <div className="flex items-center gap-2 mb-3 relative z-10">
        <motion.div
          animate={isNavigating ? { scale: [1, 1.2, 1] } : {}}
          transition={{ duration: 1.5, repeat: isNavigating ? Infinity : 0 }}
        >
          <MapPin className="w-4 h-4 text-primary" />
        </motion.div>
        <h3 className="font-display text-xs text-muted-foreground tracking-wider">NEAREST SAFE LOCATION</h3>
        {isNavigating && (
          <motion.div
            className="ml-auto flex items-center gap-1"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            <Route className="w-3 h-3 text-accent" />
            <span className="text-[9px] text-accent font-display tracking-widest">ROUTING</span>
          </motion.div>
        )}
      </div>

      <div className="flex items-center gap-3 relative z-10">
        <motion.div
          className="p-2.5 rounded-lg"
          style={{
            background: `hsl(var(${config.bgColor}) / 0.1)`,
            border: `1px solid hsl(var(${config.bgColor}) / 0.2)`,
          }}
          animate={isNavigating ? { scale: [1, 1.05, 1] } : {}}
          transition={{ duration: 2, repeat: isNavigating ? Infinity : 0 }}
        >
          <Icon className={`w-5 h-5 ${config.colorClass}`} />
        </motion.div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-display font-bold text-foreground truncate">{location.name}</p>
          <p className="text-xs text-muted-foreground font-display">
            {config.label} · <span className="text-accent">{location.distance} km</span>
          </p>
        </div>
        {isNavigating && (
          <motion.div
            animate={{ x: [0, 5, 0] }}
            transition={{ duration: 0.8, repeat: Infinity }}
          >
            <Navigation2 className="w-5 h-5 text-accent" style={{ filter: 'drop-shadow(0 0 6px hsl(var(--accent) / 0.5))' }} />
          </motion.div>
        )}
      </div>

      {isNavigating && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          className="mt-3 relative z-10"
        >
          {/* Progress bar */}
          <div className="h-1 rounded-full bg-border/50 overflow-hidden mb-2">
            <motion.div
              className="h-full rounded-full bg-accent"
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: 20, ease: 'linear' }}
              style={{ boxShadow: '0 0 8px hsl(var(--accent) / 0.5)' }}
            />
          </div>
          <motion.p
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-xs text-accent font-display font-semibold text-center tracking-widest"
          >
            ▶ NAVIGATING TO SAFE LOCATION...
          </motion.p>
        </motion.div>
      )}
    </motion.div>
  );
};

export default SafeLocationCard;
