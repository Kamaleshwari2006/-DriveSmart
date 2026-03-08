import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Cpu, Wifi, Eye, Car, Activity, CheckCircle2 } from 'lucide-react';

interface BootSequenceProps {
  onComplete: () => void;
}

const systemChecks = [
  { icon: Cpu, label: 'CORE SYSTEMS', status: 'Initializing AI engine...' },
  { icon: Shield, label: 'SAFETY MODULE', status: 'Loading driver protection...' },
  { icon: Eye, label: 'VISION SYSTEM', status: 'Calibrating cameras...' },
  { icon: Activity, label: 'TELEMETRY', status: 'Connecting sensors...' },
  { icon: Wifi, label: 'NETWORK', status: 'Establishing uplink...' },
  { icon: Car, label: 'VEHICLE LINK', status: 'Syncing ECU data...' },
];

const BootSequence = ({ onComplete }: BootSequenceProps) => {
  const [currentCheck, setCurrentCheck] = useState(-1);
  const [phase, setPhase] = useState<'scan' | 'checks' | 'ready' | 'done'>('scan');

  useEffect(() => {
    // Phase 1: Initial scan (1.2s)
    const t1 = setTimeout(() => setPhase('checks'), 1200);

    // Phase 2: System checks cascade
    const timers: NodeJS.Timeout[] = [t1];
    systemChecks.forEach((_, i) => {
      timers.push(setTimeout(() => setCurrentCheck(i), 1200 + i * 350));
    });

    // Phase 3: Ready
    const readyTime = 1200 + systemChecks.length * 350 + 400;
    timers.push(setTimeout(() => setPhase('ready'), readyTime));

    // Phase 4: Complete
    timers.push(setTimeout(() => setPhase('done'), readyTime + 1200));
    timers.push(setTimeout(() => onComplete(), readyTime + 1800));

    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AnimatePresence>
      {phase !== 'done' && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center"
          style={{ background: 'hsl(var(--background))' }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Grid background */}
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage: `
                linear-gradient(hsl(var(--primary)) 1px, transparent 1px),
                linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)
              `,
              backgroundSize: '40px 40px',
            }}
          />

          {/* Horizontal scan line */}
          <motion.div
            className="absolute left-0 right-0 h-[2px]"
            style={{
              background: 'linear-gradient(90deg, transparent 0%, hsl(var(--primary) / 0.4) 30%, hsl(var(--primary) / 0.8) 50%, hsl(var(--primary) / 0.4) 70%, transparent 100%)',
              boxShadow: '0 0 30px hsl(var(--primary) / 0.3), 0 0 60px hsl(var(--primary) / 0.15)',
            }}
            initial={{ top: '0%' }}
            animate={{ top: ['0%', '100%', '0%'] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}
          />

          {/* Vertical scan line */}
          <motion.div
            className="absolute top-0 bottom-0 w-[1px]"
            style={{
              background: 'linear-gradient(180deg, transparent 0%, hsl(var(--primary) / 0.2) 30%, hsl(var(--primary) / 0.4) 50%, hsl(var(--primary) / 0.2) 70%, transparent 100%)',
            }}
            initial={{ left: '0%' }}
            animate={{ left: ['0%', '100%'] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          />

          <div className="relative z-10 w-full max-w-xs px-6">
            {/* Logo */}
            <motion.div
              className="flex flex-col items-center mb-10"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', damping: 12, delay: 0.2 }}
            >
              <motion.div
                className="w-16 h-16 rounded-xl flex items-center justify-center relative overflow-hidden"
                style={{
                  background: 'hsl(var(--primary) / 0.1)',
                  border: '1px solid hsl(var(--primary) / 0.3)',
                }}
              >
                <Car className="w-8 h-8 text-primary relative z-10" />
                <motion.div
                  className="absolute left-0 right-0 h-px"
                  style={{ background: 'linear-gradient(90deg, transparent, hsl(var(--primary) / 0.6), transparent)' }}
                  animate={{ top: ['0%', '100%', '0%'] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                />
              </motion.div>
              <motion.h1
                className="font-display text-xl font-bold mt-3 tracking-widest"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <span className="text-foreground">AUTO</span>
                <span className="text-primary">SENSE</span>
              </motion.h1>
            </motion.div>

            {/* System checks */}
            <div className="space-y-2 mb-8">
              {systemChecks.map((check, i) => {
                const Icon = check.icon;
                const isActive = currentCheck >= i;
                const isCurrent = currentCheck === i && phase === 'checks';

                return (
                  <motion.div
                    key={check.label}
                    initial={{ opacity: 0, x: -20 }}
                    animate={isActive ? { opacity: 1, x: 0 } : { opacity: 0.15, x: 0 }}
                    transition={{ duration: 0.3, delay: isActive ? 0 : i * 0.05 }}
                    className="flex items-center gap-3"
                  >
                    <motion.div
                      animate={isCurrent ? { scale: [1, 1.2, 1] } : {}}
                      transition={{ duration: 0.4, repeat: isCurrent ? Infinity : 0 }}
                    >
                      {isActive ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" style={{ filter: 'drop-shadow(0 0 4px hsl(var(--accent) / 0.5))' }} />
                      ) : (
                        <Icon className="w-3.5 h-3.5 text-muted-foreground/30 shrink-0" />
                      )}
                    </motion.div>
                    <div className="flex-1 min-w-0">
                      <span className={`font-display text-[10px] tracking-widest ${isActive ? 'text-foreground' : 'text-muted-foreground/30'}`}>
                        {check.label}
                      </span>
                      {isCurrent && (
                        <motion.p
                          initial={{ opacity: 0 }}
                          animate={{ opacity: [0.4, 0.8, 0.4] }}
                          transition={{ duration: 0.8, repeat: Infinity }}
                          className="text-[9px] text-primary font-display"
                        >
                          {check.status}
                        </motion.p>
                      )}
                    </div>
                    {isActive && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-[9px] text-accent font-display tracking-wider"
                      >
                        OK
                      </motion.span>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Progress bar */}
            <div className="h-1 rounded-full bg-border/30 overflow-hidden mb-4">
              <motion.div
                className="h-full rounded-full bg-primary"
                style={{ boxShadow: '0 0 10px hsl(var(--primary) / 0.5)' }}
                initial={{ width: '0%' }}
                animate={{
                  width: phase === 'scan' ? '15%' : phase === 'checks' ? `${Math.min(((currentCheck + 1) / systemChecks.length) * 85 + 15, 95)}%` : '100%',
                }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              />
            </div>

            {/* Status text */}
            <div className="text-center">
              <AnimatePresence mode="wait">
                {phase === 'ready' ? (
                  <motion.div
                    key="ready"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.1 }}
                    className="flex flex-col items-center gap-2"
                  >
                    <motion.div
                      className="flex items-center gap-2"
                      animate={{ opacity: [0.7, 1, 0.7] }}
                      transition={{ duration: 0.8, repeat: Infinity }}
                    >
                      <motion.span
                        className="w-2 h-2 rounded-full bg-accent"
                        animate={{ scale: [1, 1.5, 1] }}
                        transition={{ duration: 0.6, repeat: Infinity }}
                        style={{ boxShadow: '0 0 8px hsl(var(--accent) / 0.6)' }}
                      />
                      <span className="font-display text-sm text-accent tracking-[0.3em] font-bold text-glow">
                        SYSTEMS ONLINE
                      </span>
                    </motion.div>
                    <span className="font-display text-[9px] text-muted-foreground tracking-widest">
                      ALL MODULES OPERATIONAL
                    </span>
                  </motion.div>
                ) : (
                  <motion.p
                    key="booting"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0.3, 0.7, 0.3] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="font-display text-[10px] text-muted-foreground tracking-[0.2em]"
                  >
                    {phase === 'scan' ? 'INITIALIZING SYSTEMS...' : 'RUNNING DIAGNOSTICS...'}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Corner brackets */}
          {[
            'top-4 left-4', 'top-4 right-4 scale-x-[-1]',
            'bottom-4 left-4 scale-y-[-1]', 'bottom-4 right-4 scale-[-1]'
          ].map((pos, i) => (
            <motion.svg
              key={i}
              className={`absolute ${pos} w-8 h-8`}
              viewBox="0 0 40 40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.15 }}
              transition={{ delay: 0.3 + i * 0.1 }}
            >
              <path d="M 2 14 L 2 2 L 14 2" fill="none" stroke="hsl(var(--primary))" strokeWidth="1" />
            </motion.svg>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default BootSequence;
