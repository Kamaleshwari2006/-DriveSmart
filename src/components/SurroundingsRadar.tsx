import { motion, AnimatePresence } from 'framer-motion';
import { Radar, Car, User, AlertTriangle } from 'lucide-react';
import { NearbyObject } from '@/hooks/useVehicleData';

interface SurroundingsRadarProps {
  nearbyObjects: NearbyObject[];
}

const typeIcons = {
  vehicle: Car,
  pedestrian: User,
  obstacle: AlertTriangle,
};

const threatColors = {
  low: 'text-accent',
  medium: 'text-warning',
  high: 'text-destructive',
};

const threatBg = {
  low: 'bg-accent/20 border-accent/50',
  medium: 'bg-warning/20 border-warning/50',
  high: 'bg-destructive/20 border-destructive/50',
};

const directionPositions = {
  front: { top: '8%', left: '50%', transform: 'translate(-50%, 0)' },
  rear: { bottom: '8%', left: '50%', transform: 'translate(-50%, 0)' },
  left: { top: '50%', left: '8%', transform: 'translate(0, -50%)' },
  right: { top: '50%', right: '8%', transform: 'translate(0, -50%)' },
};

const SurroundingsRadar = ({ nearbyObjects }: SurroundingsRadarProps) => {
  const highThreats = nearbyObjects.filter(o => o.threat === 'high').length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass-card p-5 relative overflow-hidden ${highThreats > 0 ? 'glow-destructive' : ''}`}
    >
      {/* Alert flash for high threats */}
      {highThreats > 0 && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'hsl(var(--destructive) / 0.03)' }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}

      <div className="flex items-center gap-2 mb-4 relative z-10">
        <motion.div
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        >
          <Radar className="w-4 h-4 text-primary" />
        </motion.div>
        <h3 className="font-display text-sm text-muted-foreground">SURROUNDINGS RADAR</h3>
        <span className="ml-auto flex items-center gap-1.5">
          <motion.span
            className="w-1.5 h-1.5 rounded-full bg-primary"
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          />
          <span className="text-xs text-muted-foreground font-display">{nearbyObjects.length}</span>
        </span>
      </div>

      {/* Radar visualization */}
      <div className="relative w-full aspect-square max-w-[220px] mx-auto mb-4">
        {/* Radar rings with pulse */}
        <motion.div
          className="absolute inset-0 rounded-full border border-primary/15"
          animate={{ scale: [1, 1.02, 1] }}
          transition={{ duration: 3, repeat: Infinity }}
        />
        <div className="absolute inset-[15%] rounded-full border border-primary/10" />
        <div className="absolute inset-[30%] rounded-full border border-primary/8" />

        {/* Cross-hairs */}
        <div className="absolute top-0 bottom-0 left-1/2 w-px -translate-x-px"
          style={{ background: 'linear-gradient(180deg, transparent, hsl(var(--primary) / 0.1), transparent)' }}
        />
        <div className="absolute left-0 right-0 top-1/2 h-px -translate-y-px"
          style={{ background: 'linear-gradient(90deg, transparent, hsl(var(--primary) / 0.1), transparent)' }}
        />

        {/* Radar sweep with trail */}
        <motion.div
          className="absolute inset-0"
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        >
          <div
            className="absolute top-1/2 left-1/2 w-1/2 h-[2px] origin-left"
            style={{
              background: 'linear-gradient(90deg, hsl(var(--primary) / 0.8), transparent)',
              boxShadow: '0 0 6px hsl(var(--primary) / 0.4)',
            }}
          />
          {/* Sweep cone */}
          <div
            className="absolute top-1/2 left-1/2 w-1/2 h-1/2 origin-top-left"
            style={{
              background: 'conic-gradient(from -15deg, hsl(var(--primary) / 0.08), transparent 30deg)',
              transform: 'rotate(-15deg)',
            }}
          />
        </motion.div>

        {/* Pulse ring */}
        <motion.div
          className="absolute inset-[20%] rounded-full border border-primary/20"
          animate={{ scale: [0.5, 1.5], opacity: [0.4, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        />

        {/* Center car with pulse */}
        <div className="absolute inset-[42%] flex items-center justify-center">
          <motion.div
            className="w-7 h-7 rounded-full flex items-center justify-center relative"
            style={{
              background: 'hsl(var(--primary) / 0.15)',
              border: '1.5px solid hsl(var(--primary) / 0.6)',
              boxShadow: '0 0 12px hsl(var(--primary) / 0.3)',
            }}
          >
            <Car className="w-3.5 h-3.5 text-primary" />
          </motion.div>
        </div>

        {/* Nearby objects with enhanced animations */}
        <AnimatePresence>
          {nearbyObjects.map((obj) => {
            const Icon = typeIcons[obj.type];
            const pos = directionPositions[obj.direction];
            return (
              <motion.div
                key={obj.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', damping: 15 }}
                className="absolute"
                style={pos as any}
              >
                <motion.div
                  animate={
                    obj.threat === 'high'
                      ? { scale: [1, 1.4, 1], boxShadow: ['0 0 0px transparent', '0 0 15px hsl(var(--destructive) / 0.5)', '0 0 0px transparent'] }
                      : obj.threat === 'medium'
                      ? { scale: [1, 1.15, 1] }
                      : {}
                  }
                  transition={{ duration: obj.threat === 'high' ? 0.5 : 1, repeat: Infinity }}
                  className={`w-7 h-7 rounded-full flex items-center justify-center border ${threatBg[obj.threat]}`}
                >
                  <Icon className={`w-3.5 h-3.5 ${threatColors[obj.threat]}`} />
                </motion.div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Object list with animated entries */}
      {nearbyObjects.length > 0 && (
        <div className="space-y-2">
          {nearbyObjects.slice(0, 3).map((obj, idx) => {
            const Icon = typeIcons[obj.type];
            return (
              <motion.div
                key={obj.id}
                initial={{ x: -15, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: idx * 0.05 }}
                className={`flex items-center gap-2 text-xs p-1.5 rounded-md ${
                  obj.threat === 'high' ? 'bg-destructive/5' : ''
                }`}
              >
                <motion.div
                  animate={obj.threat === 'high' ? { rotate: [0, -10, 10, 0] } : {}}
                  transition={{ duration: 0.5, repeat: obj.threat === 'high' ? Infinity : 0, repeatDelay: 1 }}
                >
                  <Icon className={`w-3.5 h-3.5 ${threatColors[obj.threat]}`} />
                </motion.div>
                <span className="text-muted-foreground capitalize">{obj.type}</span>
                <span className="text-foreground font-display font-semibold">{obj.distance}m</span>
                <span className="text-muted-foreground">{obj.direction}</span>
                {obj.threat === 'high' && (
                  <motion.span
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 0.6, repeat: Infinity }}
                    className="text-destructive font-display font-bold ml-auto text-[10px] tracking-widest"
                    style={{ textShadow: '0 0 8px hsl(var(--destructive) / 0.5)' }}
                  >
                    ⚠ HIGH RISK
                  </motion.span>
                )}
                {obj.threat === 'medium' && (
                  <span className="text-warning font-display ml-auto text-[10px]">CAUTION</span>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {nearbyObjects.length === 0 && (
        <div className="text-center">
          <motion.p
            animate={{ opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-xs text-muted-foreground font-display"
          >
            SCANNING ENVIRONMENT...
          </motion.p>
        </div>
      )}
    </motion.div>
  );
};

export default SurroundingsRadar;
