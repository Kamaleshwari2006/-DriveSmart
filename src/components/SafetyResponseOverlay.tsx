import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, Navigation2, Phone, MessageSquare, X, MapPin, AlertTriangle, Volume2 } from 'lucide-react';

interface SafetyResponseOverlayProps {
  active: boolean;
  reason: string;
  safeLocationName?: string;
  safeLocationDistance?: number;
  smsSent: boolean;
  smsSending: boolean;
  onDismiss: () => void;
  onCallEmergency: () => void;
}

const SafetyResponseOverlay = ({
  active,
  reason,
  safeLocationName,
  safeLocationDistance,
  smsSent,
  smsSending,
  onDismiss,
  onCallEmergency,
}: SafetyResponseOverlayProps) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!active) {
      setElapsedSeconds(0);
      return;
    }
    const interval = setInterval(() => setElapsedSeconds(s => s + 1), 1000);
    return () => clearInterval(interval);
  }, [active]);

  return (
    <AnimatePresence>
      {active && (
        <>
          {/* Full screen red flash */}
          <motion.div
            className="fixed inset-0 z-[60] pointer-events-none"
            animate={{ opacity: [0, 0.12, 0] }}
            transition={{ duration: 1, repeat: Infinity }}
            style={{ background: 'hsl(var(--destructive))' }}
          />

          {/* Overlay panel */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[70] flex flex-col"
            style={{ background: 'linear-gradient(180deg, hsl(0 72% 8% / 0.97), hsl(0 72% 5% / 0.99))' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-destructive/30">
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ rotate: [0, -15, 15, -15, 0] }}
                  transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 0.8 }}
                >
                  <ShieldAlert className="w-7 h-7 text-destructive" />
                </motion.div>
                <div>
                  <h2 className="font-display text-lg font-bold text-destructive">SAFETY RESPONSE ACTIVE</h2>
                  <p className="text-xs text-destructive/70 font-mono">{elapsedSeconds}s elapsed</p>
                </div>
              </div>
              <button
                onClick={onDismiss}
                className="p-2 rounded-lg bg-destructive/20 text-destructive hover:bg-destructive/30 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Reason */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-start gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/30"
              >
                <AlertTriangle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-destructive-foreground">Detected Issue</p>
                  <p className="text-xs text-destructive/80 mt-1">{reason}</p>
                </div>
              </motion.div>

              {/* SMS Status */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className={`flex items-center gap-3 p-4 rounded-xl border ${
                  smsSent
                    ? 'bg-accent/10 border-accent/30'
                    : smsSending
                    ? 'bg-primary/10 border-primary/30'
                    : 'bg-muted/30 border-border'
                }`}
              >
                <MessageSquare className={`w-5 h-5 ${smsSent ? 'text-accent' : smsSending ? 'text-primary' : 'text-muted-foreground'}`} />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-foreground">Emergency SMS</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {smsSent
                      ? '✓ SMS sent to emergency contact'
                      : smsSending
                      ? 'Sending SMS to emergency contact...'
                      : 'No emergency contact configured'}
                  </p>
                </div>
                {smsSending && (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full"
                  />
                )}
              </motion.div>

              {/* Sound alarm status */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 }}
                className="flex items-center gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/30"
              >
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                >
                  <Volume2 className="w-5 h-5 text-destructive" />
                </motion.div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Sound Alarm Active</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Audible alert is playing</p>
                </div>
              </motion.div>

              {/* Safe location navigation */}
              {safeLocationName && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="p-4 rounded-xl bg-accent/10 border border-accent/30"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <MapPin className="w-5 h-5 text-accent" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-foreground">Navigating to Safe Location</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{safeLocationName}</p>
                    </div>
                    <motion.div
                      animate={{ x: [0, 6, 0] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      <Navigation2 className="w-5 h-5 text-accent" />
                    </motion.div>
                  </div>

                  {safeLocationDistance !== undefined && (
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 rounded-full bg-accent/20 overflow-hidden">
                        <motion.div
                          className="h-full bg-accent rounded-full"
                          initial={{ width: '0%' }}
                          animate={{ width: '30%' }}
                          transition={{ duration: 2 }}
                        />
                      </div>
                      <span className="text-xs text-accent font-mono font-bold">{safeLocationDistance} km</span>
                    </div>
                  )}

                  <motion.p
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="text-xs text-accent font-display font-semibold text-center mt-3"
                  >
                    AUTO-NAVIGATING TO SAFETY...
                  </motion.p>
                </motion.div>
              )}

              {/* Event logging status */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 }}
                className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border"
              >
                <div className="w-2 h-2 rounded-full bg-accent" />
                <p className="text-xs text-muted-foreground">Event logged for later review</p>
              </motion.div>
            </div>

            {/* Bottom actions */}
            <div className="p-4 border-t border-destructive/30 flex gap-3">
              <a
                href="tel:911"
                onClick={onCallEmergency}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-destructive text-destructive-foreground font-display font-bold text-sm hover:opacity-90 transition-opacity"
              >
                <Phone className="w-4 h-4" /> Call Emergency
              </a>
              <button
                onClick={onDismiss}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-secondary text-secondary-foreground font-display font-bold text-sm hover:opacity-90 transition-opacity"
              >
                I'm OK — Dismiss
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default SafetyResponseOverlay;
