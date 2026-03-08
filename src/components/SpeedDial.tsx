import { motion, useSpring, useTransform } from 'framer-motion';
import { useEffect, useState } from 'react';

interface SpeedDialProps {
  speed: number;
  maxSpeed?: number;
}

const SpeedDial = ({ speed, maxSpeed = 200 }: SpeedDialProps) => {
  const percentage = Math.min(speed / maxSpeed, 1);
  const angle = percentage * 270 - 135;
  const circumference = 2 * Math.PI * 90;
  const strokeDashoffset = circumference - (percentage * 0.75 * circumference);
  const isWarning = speed > 140;
  const isCritical = speed > 170;

  // Smooth speed spring
  const springSpeed = useSpring(speed, { stiffness: 80, damping: 20 });
  const [displaySpeed, setDisplaySpeed] = useState(speed);
  useEffect(() => {
    const unsubscribe = springSpeed.on('change', (v) => setDisplaySpeed(Math.round(v)));
    springSpeed.set(speed);
    return unsubscribe;
  }, [speed, springSpeed]);

  // Dynamic color
  const arcColor = isCritical
    ? 'hsl(var(--destructive))'
    : isWarning
    ? 'hsl(var(--warning))'
    : 'hsl(var(--primary))';

  const glowFilter = isCritical
    ? 'drop-shadow(0 0 15px hsl(var(--destructive) / 0.6))'
    : isWarning
    ? 'drop-shadow(0 0 12px hsl(var(--warning) / 0.5))'
    : 'drop-shadow(0 0 10px hsl(var(--primary) / 0.4))';

  return (
    <div className="relative w-64 h-64 mx-auto">
      <svg viewBox="0 0 200 200" className="w-full h-full">
        {/* Outer subtle ring */}
        <circle
          cx="100" cy="100" r="96"
          fill="none"
          stroke="hsl(var(--border) / 0.3)"
          strokeWidth="1"
        />

        {/* Background arc */}
        <circle
          cx="100" cy="100" r="90"
          fill="none"
          stroke="hsl(var(--border))"
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * 0.25}
          strokeLinecap="round"
          transform="rotate(135 100 100)"
        />

        {/* Speed zone arcs (subtle color zones) */}
        <circle
          cx="100" cy="100" r="85"
          fill="none"
          stroke="hsl(var(--accent) / 0.08)"
          strokeWidth="3"
          strokeDasharray={circumference * 0.525}
          strokeDashoffset={0}
          transform="rotate(135 100 100)"
        />
        <circle
          cx="100" cy="100" r="85"
          fill="none"
          stroke="hsl(var(--warning) / 0.08)"
          strokeWidth="3"
          strokeDasharray={`${circumference * 0.15} ${circumference}`}
          strokeDashoffset={-circumference * 0.525}
          transform="rotate(135 100 100)"
        />
        <circle
          cx="100" cy="100" r="85"
          fill="none"
          stroke="hsl(var(--destructive) / 0.08)"
          strokeWidth="3"
          strokeDasharray={`${circumference * 0.075} ${circumference}`}
          strokeDashoffset={-circumference * 0.675}
          transform="rotate(135 100 100)"
        />

        {/* Active arc with glow */}
        <motion.circle
          cx="100" cy="100" r="90"
          fill="none"
          stroke={arcColor}
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeLinecap="round"
          transform="rotate(135 100 100)"
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          style={{ filter: glowFilter }}
        />

        {/* Tick marks with numbers */}
        {Array.from({ length: 11 }, (_, i) => {
          const tickAngle = (i / 10) * 270 - 135;
          const rad = (tickAngle * Math.PI) / 180;
          const x1 = 100 + 75 * Math.cos(rad);
          const y1 = 100 + 75 * Math.sin(rad);
          const x2 = 100 + 82 * Math.cos(rad);
          const y2 = 100 + 82 * Math.sin(rad);
          const labelX = 100 + 68 * Math.cos(rad);
          const labelY = 100 + 68 * Math.sin(rad);
          const speedVal = Math.round((i / 10) * maxSpeed);
          return (
            <g key={i}>
              <line x1={x1} y1={y1} x2={x2} y2={y2}
                stroke={speedVal <= speed ? arcColor : 'hsl(var(--muted-foreground))'}
                strokeWidth={i % 2 === 0 ? '2.5' : '1.5'}
                opacity={speedVal <= speed ? 1 : 0.4}
              />
              {i % 2 === 0 && (
                <text
                  x={labelX} y={labelY}
                  textAnchor="middle" dominantBaseline="middle"
                  fill="hsl(var(--muted-foreground))"
                  fontSize="7"
                  fontFamily="Orbitron, sans-serif"
                  opacity="0.5"
                >
                  {speedVal}
                </text>
              )}
            </g>
          );
        })}

        {/* Minor tick marks */}
        {Array.from({ length: 55 }, (_, i) => {
          if (i % 5 === 0) return null;
          const tickAngle = (i / 50) * 270 - 135;
          const rad = (tickAngle * Math.PI) / 180;
          const x1 = 100 + 78 * Math.cos(rad);
          const y1 = 100 + 78 * Math.sin(rad);
          const x2 = 100 + 82 * Math.cos(rad);
          const y2 = 100 + 82 * Math.sin(rad);
          return (
            <line key={`minor-${i}`} x1={x1} y1={y1} x2={x2} y2={y2}
              stroke="hsl(var(--muted-foreground))" strokeWidth="0.5" opacity="0.3"
            />
          );
        })}

        {/* Needle with shadow */}
        <motion.g
          animate={{ rotate: angle }}
          transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
          style={{ transformOrigin: '100px 100px' }}
        >
          {/* Needle shadow */}
          <line x1="100" y1="100" x2="100" y2="28"
            stroke="hsl(var(--background))" strokeWidth="5" strokeLinecap="round" opacity="0.3"
          />
          {/* Needle body */}
          <line x1="100" y1="100" x2="100" y2="30"
            stroke={arcColor} strokeWidth="3" strokeLinecap="round"
            style={{ filter: glowFilter }}
          />
          {/* Needle tail */}
          <line x1="100" y1="100" x2="100" y2="112"
            stroke={arcColor} strokeWidth="2" strokeLinecap="round" opacity="0.5"
          />
        </motion.g>

        {/* Center hub */}
        <circle cx="100" cy="100" r="8" fill="hsl(var(--card))" stroke={arcColor} strokeWidth="2" />
        <circle cx="100" cy="100" r="3" fill={arcColor} />
      </svg>

      {/* Speed text with animated counter */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-8">
        <motion.span
          className={`text-5xl font-display font-bold ${
            isCritical ? 'text-destructive' : isWarning ? 'text-warning' : 'text-primary'
          } text-glow`}
          animate={isCritical ? { scale: [1, 1.05, 1] } : {}}
          transition={{ duration: 0.5, repeat: isCritical ? Infinity : 0 }}
        >
          {displaySpeed}
        </motion.span>
        <span className="text-sm text-muted-foreground mt-1 font-display tracking-wider">km/h</span>
      </div>

      {/* Critical speed warning ring */}
      {isCritical && (
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-destructive"
          animate={{ scale: [1, 1.05, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 0.8, repeat: Infinity }}
        />
      )}
    </div>
  );
};

export default SpeedDial;
