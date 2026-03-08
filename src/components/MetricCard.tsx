import { motion, useSpring } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

interface MetricCardProps {
  title: string;
  value: number;
  unit: string;
  icon: LucideIcon;
  route: string;
  isCritical?: boolean;
  color?: 'primary' | 'accent' | 'warning' | 'destructive';
  delay?: number;
}

const colorMap = {
  primary: { border: 'border-primary/40', glow: 'glow-primary', text: 'text-primary', bg: 'bg-primary/10', bar: '--primary' },
  accent: { border: 'border-accent/40', glow: 'glow-accent', text: 'text-accent', bg: 'bg-accent/10', bar: '--accent' },
  warning: { border: 'border-warning/40', glow: 'glow-warning', text: 'text-warning', bg: 'bg-warning/10', bar: '--warning' },
  destructive: { border: 'border-destructive/40', glow: 'glow-destructive', text: 'text-destructive', bg: 'bg-destructive/10', bar: '--destructive' },
};

const MetricCard = ({ title, value, unit, icon: Icon, route, isCritical, color = 'primary', delay = 0 }: MetricCardProps) => {
  const navigate = useNavigate();
  const colors = colorMap[isCritical ? 'destructive' : color];

  // Smooth value animation
  const spring = useSpring(0, { stiffness: 80, damping: 20 });
  const [displayVal, setDisplayVal] = useState(0);
  useEffect(() => {
    const unsub = spring.on('change', (v) => setDisplayVal(Math.round(v)));
    spring.set(value);
    return unsub;
  }, [value, spring]);

  // Percentage for mini bar (normalized)
  const maxMap: Record<string, number> = { '°C': 120, '%': 100, 'km/h': 200 };
  const pct = Math.min((value / (maxMap[unit] || 100)) * 100, 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ scale: 1.04, y: -6 }}
      whileTap={{ scale: 0.96 }}
      onClick={() => navigate(route)}
      className={`metric-card ${colors.border} ${isCritical ? colors.glow + ' animate-pulse-glow' : ''} relative overflow-hidden`}
    >
      {/* Animated background gradient on hover */}
      <motion.div
        className="absolute inset-0 opacity-0 transition-opacity"
        style={{
          background: `radial-gradient(circle at 50% 0%, hsl(var(${colors.bar}) / 0.08), transparent 70%)`,
        }}
        whileHover={{ opacity: 1 }}
      />

      {/* Scanner line for critical */}
      {isCritical && (
        <motion.div
          className="absolute left-0 right-0 h-px"
          style={{ background: 'linear-gradient(90deg, transparent, hsl(var(--destructive) / 0.3), transparent)' }}
          animate={{ top: ['0%', '100%'] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        />
      )}

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-3">
          <motion.div
            className={`p-2.5 rounded-lg ${colors.bg}`}
            animate={isCritical ? { scale: [1, 1.15, 1] } : {}}
            transition={{ duration: 0.8, repeat: isCritical ? Infinity : 0 }}
          >
            <Icon className={`w-5 h-5 ${colors.text}`} />
          </motion.div>
          {isCritical && (
            <motion.div
              animate={{ scale: [1, 1.4, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 0.6, repeat: Infinity }}
              className="w-2.5 h-2.5 rounded-full bg-destructive"
              style={{ boxShadow: '0 0 8px hsl(var(--destructive) / 0.6)' }}
            />
          )}
        </div>

        <p className="text-xs text-muted-foreground mb-1 font-display tracking-wider uppercase">{title}</p>
        <div className="flex items-baseline gap-1">
          <span className={`text-3xl font-display font-bold ${colors.text}`}>
            {displayVal}
          </span>
          <span className="text-xs text-muted-foreground">{unit}</span>
        </div>

        {/* Mini progress bar */}
        <div className="mt-3 h-1 rounded-full bg-border/50 overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: `hsl(var(${colors.bar}))` }}
            initial={{ width: '0%' }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 1, delay: delay + 0.3, ease: 'easeOut' }}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default MetricCard;
