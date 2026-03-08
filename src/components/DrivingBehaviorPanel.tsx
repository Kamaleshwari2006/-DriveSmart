import { motion, AnimatePresence } from 'framer-motion';
import { Brain, ShieldCheck, AlertTriangle, Navigation, Eye, Coffee } from 'lucide-react';
import { DrivingBehavior } from '@/hooks/useVehicleData';

interface DrivingBehaviorPanelProps {
  behavior: DrivingBehavior;
}

const statusConfig = {
  normal: { icon: ShieldCheck, label: 'Normal Driving', colorClass: 'text-accent', bgClass: 'bg-accent/10', glowClass: '', barColor: '--accent' },
  drowsy: { icon: Coffee, label: 'Drowsiness Detected', colorClass: 'text-warning', bgClass: 'bg-warning/10', glowClass: 'glow-warning', barColor: '--warning' },
  distracted: { icon: Eye, label: 'Distraction Detected', colorClass: 'text-warning', bgClass: 'bg-warning/10', glowClass: 'glow-warning', barColor: '--warning' },
  erratic: { icon: AlertTriangle, label: 'Erratic Driving!', colorClass: 'text-destructive', bgClass: 'bg-destructive/10', glowClass: 'glow-destructive', barColor: '--destructive' },
};

const DrivingBehaviorPanel = ({ behavior }: DrivingBehaviorPanelProps) => {
  const config = statusConfig[behavior.status];
  const Icon = config.icon;
  const scoreColor = behavior.score > 70 ? 'text-accent' : behavior.score > 40 ? 'text-warning' : 'text-destructive';
  const scoreArcColor = behavior.score > 70 ? 'hsl(var(--accent))' : behavior.score > 40 ? 'hsl(var(--warning))' : 'hsl(var(--destructive))';

  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const scoreOffset = circumference - (behavior.score / 100) * circumference;

  const isAlert = behavior.status !== 'normal';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`glass-card p-5 relative overflow-hidden ${config.glowClass}`}
    >
      {/* Alert background pulse */}
      {isAlert && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ background: `hsl(var(${config.barColor}) / 0.03)` }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}

      <div className="flex items-center gap-2 mb-4 relative z-10">
        <motion.div
          animate={isAlert ? { rotate: [0, -5, 5, 0] } : {}}
          transition={{ duration: 0.5, repeat: isAlert ? Infinity : 0, repeatDelay: 2 }}
        >
          <Brain className="w-4 h-4 text-primary" />
        </motion.div>
        <h3 className="font-display text-sm text-muted-foreground">AI DRIVING ANALYSIS</h3>
        <div className="ml-auto flex items-center gap-1.5">
          <motion.span
            animate={{ scale: [1, 1.4, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-2 h-2 rounded-full bg-primary inline-block"
            style={{ boxShadow: '0 0 6px hsl(var(--primary) / 0.5)' }}
          />
          <span className="text-[10px] text-primary font-display tracking-wider">LIVE</span>
        </div>
      </div>

      <div className="flex items-center gap-6 relative z-10">
        {/* Score Ring with glow */}
        <div className="relative w-24 h-24 shrink-0">
          <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
            <circle cx="50" cy="50" r={radius} fill="none" stroke="hsl(var(--border))" strokeWidth="5" />
            <motion.circle
              cx="50" cy="50" r={radius}
              fill="none"
              stroke={scoreArcColor}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: scoreOffset }}
              transition={{ duration: 1, ease: 'easeOut' }}
              style={{ filter: `drop-shadow(0 0 6px ${scoreArcColor})` }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.span
              key={behavior.score}
              initial={{ scale: 1.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', damping: 12 }}
              className={`text-2xl font-display font-bold ${scoreColor}`}
            >
              {behavior.score}
            </motion.span>
            <span className="text-[9px] text-muted-foreground font-display tracking-widest">SCORE</span>
          </div>
        </div>

        {/* Status Info */}
        <div className="flex-1 min-w-0">
          <motion.div
            className="flex items-center gap-2 mb-2"
            key={behavior.status}
            initial={{ x: 10, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
          >
            <motion.div
              className={`p-1.5 rounded-md ${config.bgClass}`}
              animate={isAlert ? { scale: [1, 1.1, 1] } : {}}
              transition={{ duration: 1, repeat: isAlert ? Infinity : 0 }}
            >
              <Icon className={`w-4 h-4 ${config.colorClass}`} />
            </motion.div>
            <span className={`font-display text-xs font-bold ${config.colorClass}`}>
              {config.label}
            </span>
          </motion.div>

          {/* Confidence bar */}
          <div className="mb-2">
            <div className="text-[10px] text-muted-foreground mb-1 font-display tracking-wider">
              Confidence: {Math.round(behavior.confidence * 100)}%
            </div>
            <div className="h-1 rounded-full bg-border/50 overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ background: scoreArcColor }}
                initial={{ width: '0%' }}
                animate={{ width: `${behavior.confidence * 100}%` }}
                transition={{ duration: 0.8 }}
              />
            </div>
          </div>

          <AnimatePresence mode="popLayout">
            {behavior.warnings.slice(0, 2).map((w, i) => (
              <motion.p
                key={w}
                initial={{ opacity: 0, x: -10, height: 0 }}
                animate={{ opacity: 1, x: 0, height: 'auto' }}
                exit={{ opacity: 0, x: 10, height: 0 }}
                transition={{ delay: i * 0.1 }}
                className="text-xs text-warning truncate mb-0.5"
              >
                ⚠ {w}
              </motion.p>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Intervention Banner */}
      <AnimatePresence>
        {behavior.interventionActive && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <motion.div
              className="mt-4 p-3 rounded-lg bg-destructive/10 border border-destructive/30 relative overflow-hidden"
            >
              {/* Scanning effect */}
              <motion.div
                className="absolute inset-0"
                style={{ background: 'linear-gradient(90deg, transparent, hsl(var(--destructive) / 0.05), transparent)' }}
                animate={{ x: ['-100%', '100%'] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              />
              <div className="flex items-center gap-2 mb-1 relative z-10">
                <motion.div
                  animate={{ x: [0, 3, 0] }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  <Navigation className="w-4 h-4 text-destructive" />
                </motion.div>
                <motion.span
                  animate={{ opacity: [0.7, 1, 0.7] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="font-display text-xs font-bold text-destructive tracking-wider"
                >
                  AUTONOMOUS INTERVENTION
                </motion.span>
              </div>
              <p className="text-xs text-muted-foreground relative z-10">
                Navigating to nearest safe location. Vehicle control partially automated.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default DrivingBehaviorPanel;
