import { motion } from 'framer-motion';

const HUDElements = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Top-left radar sweep */}
      <div className="absolute top-6 left-6 w-24 h-24 opacity-20">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="45" fill="none" stroke="hsl(var(--primary))" strokeWidth="0.5" opacity="0.4" />
          <circle cx="50" cy="50" r="30" fill="none" stroke="hsl(var(--primary))" strokeWidth="0.5" opacity="0.3" />
          <circle cx="50" cy="50" r="15" fill="none" stroke="hsl(var(--primary))" strokeWidth="0.5" opacity="0.2" />
          <motion.line
            x1="50" y1="50" x2="50" y2="5"
            stroke="hsl(var(--primary))"
            strokeWidth="1"
            opacity="0.6"
            style={{ transformOrigin: '50px 50px' }}
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
          />
          {/* Sweep cone */}
          <motion.path
            d="M 50 50 L 50 5 A 45 45 0 0 1 82 15 Z"
            fill="hsl(var(--primary))"
            opacity="0.1"
            style={{ transformOrigin: '50px 50px' }}
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
          />
          {/* Blips */}
          <motion.circle cx="35" cy="25" r="2" fill="hsl(var(--accent))"
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
          />
          <motion.circle cx="68" cy="38" r="1.5" fill="hsl(var(--primary))"
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 2, repeat: Infinity, delay: 1.2 }}
          />
        </svg>
      </div>

      {/* Top-right speedometer mini */}
      <div className="absolute top-6 right-6 w-20 h-20 opacity-20">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <path d="M 15 75 A 42 42 0 1 1 85 75" fill="none" stroke="hsl(var(--primary))" strokeWidth="2" opacity="0.4" />
          {/* Speed ticks */}
          {[...Array(9)].map((_, i) => {
            const angle = -210 + i * 30;
            const rad = (angle * Math.PI) / 180;
            const x1 = 50 + 38 * Math.cos(rad);
            const y1 = 50 + 38 * Math.sin(rad);
            const x2 = 50 + 42 * Math.cos(rad);
            const y2 = 50 + 42 * Math.sin(rad);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="hsl(var(--primary))" strokeWidth="1" opacity="0.5" />;
          })}
          {/* Animated needle */}
          <motion.line
            x1="50" y1="50" x2="50" y2="15"
            stroke="hsl(var(--primary))"
            strokeWidth="1.5"
            strokeLinecap="round"
            style={{ transformOrigin: '50px 50px' }}
            animate={{ rotate: [-30, 30, 10, 40, -10, -30] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          />
          <circle cx="50" cy="50" r="3" fill="hsl(var(--primary))" />
        </svg>
      </div>

      {/* Bottom-left telemetry data */}
      <div className="absolute bottom-20 left-6 opacity-15">
        <motion.div className="font-display text-[8px] text-primary space-y-1"
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 3, repeat: Infinity }}>
          <div>SYS: ONLINE</div>
          <div>LAT: 28.6139° N</div>
          <div>LON: 77.2090° E</div>
          <motion.div animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity }}>
            ● AWAITING AUTH
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom-right waveform */}
      <div className="absolute bottom-20 right-6 w-24 h-8 opacity-15">
        <svg viewBox="0 0 120 40" className="w-full h-full">
          <motion.path
            d="M 0 20 Q 10 5, 20 20 Q 30 35, 40 20 Q 50 5, 60 20 Q 70 35, 80 20 Q 90 5, 100 20 Q 110 35, 120 20"
            fill="none"
            stroke="hsl(var(--accent))"
            strokeWidth="1"
            animate={{
              d: [
                "M 0 20 Q 10 5, 20 20 Q 30 35, 40 20 Q 50 5, 60 20 Q 70 35, 80 20 Q 90 5, 100 20 Q 110 35, 120 20",
                "M 0 20 Q 10 30, 20 20 Q 30 10, 40 20 Q 50 30, 60 20 Q 70 10, 80 20 Q 90 30, 100 20 Q 110 10, 120 20",
                "M 0 20 Q 10 5, 20 20 Q 30 35, 40 20 Q 50 5, 60 20 Q 70 35, 80 20 Q 90 5, 100 20 Q 110 35, 120 20",
              ],
            }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </svg>
      </div>

      {/* Corner brackets */}
      <svg className="absolute top-0 left-0 w-16 h-16 opacity-10" viewBox="0 0 60 60">
        <path d="M 5 20 L 5 5 L 20 5" fill="none" stroke="hsl(var(--primary))" strokeWidth="1" />
      </svg>
      <svg className="absolute top-0 right-0 w-16 h-16 opacity-10" viewBox="0 0 60 60">
        <path d="M 40 5 L 55 5 L 55 20" fill="none" stroke="hsl(var(--primary))" strokeWidth="1" />
      </svg>
      <svg className="absolute bottom-16 left-0 w-16 h-16 opacity-10" viewBox="0 0 60 60">
        <path d="M 5 40 L 5 55 L 20 55" fill="none" stroke="hsl(var(--primary))" strokeWidth="1" />
      </svg>
      <svg className="absolute bottom-16 right-0 w-16 h-16 opacity-10" viewBox="0 0 60 60">
        <path d="M 40 55 L 55 55 L 55 40" fill="none" stroke="hsl(var(--primary))" strokeWidth="1" />
      </svg>
    </div>
  );
};

export default HUDElements;
