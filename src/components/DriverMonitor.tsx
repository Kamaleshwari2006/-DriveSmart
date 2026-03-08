import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, CameraOff, Eye, AlertTriangle, ShieldAlert, ShieldCheck, Volume2, VolumeX, FlaskConical } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface DriverAnalysis {
  status: 'normal' | 'warning' | 'critical';
  event_type: string;
  description: string;
  confidence: number;
  rate_limited?: boolean;
  retry_after?: number;
}

export interface CriticalEvent {
  type: 'eyes_closed' | 'drowsiness' | 'distraction' | 'phone_usage' | 'asleep';
  description: string;
  confidence: number;
}

interface DriverMonitorProps {
  userId?: string;
  onCriticalEvent?: (event: CriticalEvent) => void;
}

const ANALYSIS_INTERVAL = 15000;
const EYES_CLOSED_MIN_CONFIDENCE = 60;

// Generate alarm beep using Web Audio API
function playAlarm(type: 'warning' | 'critical') {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const duration = type === 'critical' ? 1.2 : 0.5;
    const beeps = type === 'critical' ? 3 : 1;
    
    for (let i = 0; i < beeps; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.frequency.value = type === 'critical' ? 880 : 660;
      osc.type = 'square';
      gain.gain.value = 0.3;
      
      const start = ctx.currentTime + i * 0.4;
      osc.start(start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration / beeps);
      osc.stop(start + duration / beeps);
    }
    
    setTimeout(() => ctx.close(), (duration + 0.5) * 1000);
  } catch (e) {
    console.warn('Audio alarm failed:', e);
  }
}

const DriverMonitor = ({ userId, onCriticalEvent }: DriverMonitorProps) => {
  const [isActive, setIsActive] = useState(false);
  const [analysis, setAnalysis] = useState<DriverAnalysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [eyesClosedSeconds, setEyesClosedSeconds] = useState(0);
  const [demoMode, setDemoMode] = useState(false);
  const [demoEyesClosed, setDemoEyesClosed] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const analyzingRef = useRef(false);
  const cooldownUntilRef = useRef(0);
  const soundEnabledRef = useRef(true);
  const eyesClosedCountRef = useRef(0);
  const eyesClosedSinceRef = useRef<number | null>(null);
  const eyesClosedTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onCriticalEventRef = useRef(onCriticalEvent);
  const { toast } = useToast();

  useEffect(() => { onCriticalEventRef.current = onCriticalEvent; }, [onCriticalEvent]);
  useEffect(() => { soundEnabledRef.current = soundEnabled; }, [soundEnabled]);

  const stopCamera = useCallback(() => {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    if (streamRef.current) { streamRef.current.getTracks().forEach(t => t.stop()); streamRef.current = null; }
    if (videoRef.current) { videoRef.current.srcObject = null; }
    analyzingRef.current = false;
    cooldownUntilRef.current = 0;
    eyesClosedCountRef.current = 0;
    eyesClosedSinceRef.current = null;
    if (eyesClosedTimerRef.current) { clearInterval(eyesClosedTimerRef.current); eyesClosedTimerRef.current = null; }
    setEyesClosedSeconds(0);
    setIsActive(false);
    setDemoMode(false);
    setDemoEyesClosed(false);
    setAnalysis(null);
    setAnalyzing(false);
  }, []);

  const captureFrame = useCallback((): string | null => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return null;
    canvas.width = 320;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, 320, 240);
    return canvas.toDataURL('image/jpeg', 0.6);
  }, []);

  const analyzeFrame = useCallback(async () => {
    if (analyzingRef.current) return;
    if (Date.now() < cooldownUntilRef.current) return;

    const image = captureFrame();
    if (!image) return;

    analyzingRef.current = true;
    setAnalyzing(true);

    try {
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/driver-monitor`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ image }),
        }
      );

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Analysis failed' }));
        if (res.status === 429) {
          const retryAfterSeconds = Number(err?.retry_after) || 30;
          cooldownUntilRef.current = Date.now() + retryAfterSeconds * 1000;
          toast({ title: 'Rate limited', description: `Driver monitoring paused for ${retryAfterSeconds}s.`, variant: 'destructive' });
          return;
        }
        if (res.status === 402) {
          toast({ title: 'Credits needed', description: 'AI usage limit reached.', variant: 'destructive' });
          stopCamera();
          return;
        }
        console.error('Analysis error:', err);
        return;
      }

      const result: DriverAnalysis = await res.json();

      if (result.rate_limited) {
        const retryAfterSeconds = Number(result.retry_after) || 30;
        cooldownUntilRef.current = Date.now() + retryAfterSeconds * 1000;
        setAnalysis({ status: 'normal', event_type: 'normal', description: result.description, confidence: 0 });
        toast({ title: 'Rate limited', description: `Monitoring paused for ${retryAfterSeconds}s.`, variant: 'destructive' });
        return;
      }

      setAnalysis(result);

      // Track eyes-closed
      const isEyesClosedSignal =
        (result.event_type === 'asleep' || result.event_type === 'drowsiness') &&
        result.status !== 'normal' &&
        Number(result.confidence) >= EYES_CLOSED_MIN_CONFIDENCE;

      if (isEyesClosedSignal) {
        eyesClosedCountRef.current += 1;

        // IMMEDIATE alarm on first detection — sound plays right away
        if (eyesClosedCountRef.current === 1) {
          if (soundEnabledRef.current) playAlarm('warning');
          toast({
            title: '⚠️ Eyes Closed Detected',
            description: 'Keep your eyes on the road!',
            variant: 'destructive',
          });
        }

        if (!eyesClosedSinceRef.current) {
          eyesClosedSinceRef.current = Date.now();
          // 1s tick timer — escalate at 5s, repeat every 10s
          eyesClosedTimerRef.current = setInterval(() => {
            if (!eyesClosedSinceRef.current) return;
            const elapsed = Math.floor((Date.now() - eyesClosedSinceRef.current) / 1000);
            setEyesClosedSeconds(elapsed);

            // Escalate to critical at 5s — trigger SMS + overlay
            if (elapsed === 5) {
              if (soundEnabledRef.current) playAlarm('critical');
              toast({
                title: '🚨 Eyes Closed — WAKE UP!',
                description: 'Driver eyes closed for 5+ seconds — high risk!',
                variant: 'destructive',
              });
              onCriticalEventRef.current?.({
                type: 'eyes_closed',
                description: 'Driver eyes closed for 5+ seconds — high risk!',
                confidence: 90,
              });
            }
            // Repeat critical alarm every 10s
            if (elapsed > 5 && elapsed % 10 === 0) {
              if (soundEnabledRef.current) playAlarm('critical');
            }
          }, 1000);
        }
      } else {
        eyesClosedCountRef.current = 0;
        eyesClosedSinceRef.current = null;
        if (eyesClosedTimerRef.current) { clearInterval(eyesClosedTimerRef.current); eyesClosedTimerRef.current = null; }
        setEyesClosedSeconds(0);
      }

      const eyesClosedElapsed = eyesClosedSinceRef.current
        ? (Date.now() - eyesClosedSinceRef.current) / 1000
        : 0;
      const sustainedEyesClosed = eyesClosedElapsed >= 5;

      // Override status: driver is NOT safe while eyes are closed
      if (isEyesClosedSignal && result.status === 'normal') {
        result.status = 'warning';
      }
      if (sustainedEyesClosed && result.status !== 'critical') {
        result.status = 'critical';
      }

      // Log non-normal events
      if (result.status !== 'normal' && userId) {
        await supabase.from('driver_events').insert({
          user_id: userId,
          event_type: result.event_type,
          severity: result.status,
          description: result.description,
          confidence: result.confidence,
        });
      }

      // Non-eye critical events (phone, distraction, etc.) — immediate alarm + SMS
      const isEyeEvent = result.event_type === 'asleep' || result.event_type === 'drowsiness';
      if (result.status === 'critical' && !isEyeEvent) {
        if (soundEnabledRef.current) playAlarm('critical');
        toast({
          title: '🚨 Critical Driver Alert',
          description: result.description,
          variant: 'destructive',
        });
        onCriticalEventRef.current?.({
          type: (result.event_type as CriticalEvent['type']) || 'distraction',
          description: result.description,
          confidence: result.confidence,
        });
      } else if (result.status === 'warning' && !isEyeEvent) {
        if (soundEnabledRef.current) playAlarm('warning');
        toast({
          title: '⚡ Driver Warning',
          description: result.description,
        });
      }
    } catch (err) {
      console.error('Frame analysis failed:', err);
    } finally {
      analyzingRef.current = false;
      setAnalyzing(false);
    }
  }, [captureFrame, userId, toast, stopCamera]);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 320, height: 240 },
      });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; }
      setIsActive(true);
    } catch {
      toast({ title: 'Camera access denied', description: 'Please allow camera access for driver monitoring.', variant: 'destructive' });
    }
  }, [toast]);

  // Demo mode: start without camera
  const startDemo = useCallback(() => {
    setDemoMode(true);
    setIsActive(true);
    setAnalysis({ status: 'normal', event_type: 'normal', description: 'Demo mode — driver alert', confidence: 100 });
  }, []);

  // Demo: simulate toggling eyes open/closed
  const toggleDemoEyes = useCallback(() => {
    setDemoEyesClosed(prev => {
      const closing = !prev;
      if (closing) {
        // Simulate eyes-closed detection — same logic as real detection
        eyesClosedCountRef.current += 1;

        // Immediate warning alarm
        if (eyesClosedCountRef.current === 1) {
          if (soundEnabledRef.current) playAlarm('warning');
          toast({ title: '⚠️ Eyes Closed Detected', description: 'Keep your eyes on the road!', variant: 'destructive' });
        }

        setAnalysis({ status: 'warning', event_type: 'drowsiness', description: 'Demo: Eyes closed detected', confidence: 92 });

        if (!eyesClosedSinceRef.current) {
          eyesClosedSinceRef.current = Date.now();
          eyesClosedTimerRef.current = setInterval(() => {
            if (!eyesClosedSinceRef.current) return;
            const elapsed = Math.floor((Date.now() - eyesClosedSinceRef.current) / 1000);
            setEyesClosedSeconds(elapsed);

            // Escalate at 5s
            if (elapsed === 5) {
              if (soundEnabledRef.current) playAlarm('critical');
              setAnalysis({ status: 'critical', event_type: 'asleep', description: 'Demo: Eyes closed 5s+ — DANGER!', confidence: 95 });
              toast({ title: '🚨 Eyes Closed — WAKE UP!', description: 'Driver eyes closed for 5+ seconds!', variant: 'destructive' });
              onCriticalEventRef.current?.({
                type: 'eyes_closed',
                description: 'Demo: Driver eyes closed for 5+ seconds — high risk!',
                confidence: 95,
              });
            }
            // Repeat every 10s
            if (elapsed > 5 && elapsed % 10 === 0) {
              if (soundEnabledRef.current) playAlarm('critical');
            }
          }, 1000);
        }
      } else {
        // Eyes opened — reset
        eyesClosedCountRef.current = 0;
        eyesClosedSinceRef.current = null;
        if (eyesClosedTimerRef.current) { clearInterval(eyesClosedTimerRef.current); eyesClosedTimerRef.current = null; }
        setEyesClosedSeconds(0);
        setAnalysis({ status: 'normal', event_type: 'normal', description: 'Demo: Driver alert — eyes open', confidence: 100 });
      }
      return closing;
    });
  }, [toast]);

  useEffect(() => {
    if (isActive && !demoMode) {
      const timeout = setTimeout(analyzeFrame, 1500);
      intervalRef.current = setInterval(analyzeFrame, ANALYSIS_INTERVAL);
      return () => { clearTimeout(timeout); if (intervalRef.current) clearInterval(intervalRef.current); };
    }
  }, [isActive, demoMode, analyzeFrame]);

  useEffect(() => { return () => stopCamera(); }, [stopCamera]);

  const statusConfig = {
    normal: { icon: ShieldCheck, color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/30', label: 'Driver OK' },
    warning: { icon: AlertTriangle, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', label: 'Warning' },
    critical: { icon: ShieldAlert, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30', label: 'ALERT' },
  };

  const currentStatus = analysis ? statusConfig[analysis.status] : null;
  const StatusIcon = currentStatus?.icon;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-primary" />
          <h3 className="font-display text-sm font-semibold text-foreground">DRIVER MONITOR</h3>
        </div>
        <div className="flex items-center gap-2">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-1.5 rounded-lg text-xs transition-all ${soundEnabled ? 'text-primary bg-primary/10' : 'text-muted-foreground bg-muted/50'}`}
            title={soundEnabled ? 'Mute alerts' : 'Unmute alerts'}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={isActive ? stopCamera : startCamera}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              isActive ? 'bg-destructive/10 text-destructive border border-destructive/30' : 'bg-primary/10 text-primary border border-primary/30'
            }`}
          >
            {isActive ? <CameraOff className="w-3.5 h-3.5" /> : <Camera className="w-3.5 h-3.5" />}
            {isActive ? 'Stop' : 'Start'}
          </motion.button>
          {!isActive && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={startDemo}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all bg-warning/10 text-warning border border-warning/30"
              title="Start demo mode without camera"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              Demo
            </motion.button>
          )}
        </div>
      </div>

      <video ref={videoRef} autoPlay playsInline muted className="hidden" />
      <canvas ref={canvasRef} className="hidden" />

      <AnimatePresence mode="wait">
        {isActive ? (
          <motion.div key="active" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-3">
            {/* Camera preview or Demo panel */}
            {demoMode ? (
              <div className="relative rounded-lg overflow-hidden bg-secondary aspect-video max-h-40 flex flex-col items-center justify-center gap-3 p-4">
                <div className="flex items-center gap-2">
                  <FlaskConical className="w-5 h-5 text-warning" />
                  <span className="text-xs font-display font-bold text-warning">DEMO MODE</span>
                </div>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={toggleDemoEyes}
                  className={`px-5 py-2.5 rounded-xl text-sm font-bold font-display transition-all ${
                    demoEyesClosed
                      ? 'bg-destructive text-destructive-foreground glow-destructive'
                      : 'bg-accent text-accent-foreground glow-accent'
                  }`}
                >
                  {demoEyesClosed ? '😴 Eyes Closed — Tap to Open' : '👁️ Eyes Open — Tap to Close'}
                </motion.button>
                <p className="text-[10px] text-muted-foreground text-center">
                  {demoEyesClosed ? 'Timer counting... alarm escalates at 5s' : 'Tap to simulate eye closure detection'}
                </p>
              </div>
            ) : (
              <div className="relative rounded-lg overflow-hidden bg-secondary aspect-video max-h-40">
                <video
                  ref={(el) => { if (el && streamRef.current) el.srcObject = streamRef.current; }}
                  autoPlay playsInline muted className="w-full h-full object-cover"
                />
                {analyzing && (
                  <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-full bg-background/80 text-xs text-primary">
                    <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1, repeat: Infinity }} className="w-2 h-2 rounded-full bg-primary" />
                    Analyzing...
                  </div>
                )}
              </div>
            )}

            {/* Eyes closed timer */}
            <AnimatePresence>
              {eyesClosedSeconds > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    eyesClosedSeconds >= 5 ? 'bg-destructive/15 border-destructive/40' : 'bg-yellow-500/10 border-yellow-500/30'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Eye className={`w-4 h-4 ${eyesClosedSeconds >= 5 ? 'text-destructive' : 'text-yellow-400'}`} />
                    <span className={`text-xs font-semibold ${eyesClosedSeconds >= 5 ? 'text-destructive' : 'text-yellow-400'}`}>
                      Eyes Closed
                    </span>
                  </div>
                  <motion.span
                    key={eyesClosedSeconds}
                    initial={{ scale: 1.3 }}
                    animate={{ scale: 1 }}
                    className={`text-sm font-mono font-bold ${eyesClosedSeconds >= 5 ? 'text-destructive' : 'text-yellow-400'}`}
                  >
                    {eyesClosedSeconds}s
                  </motion.span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Status display */}
            {currentStatus && StatusIcon && (
              <motion.div
                key={analysis?.status}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`flex items-center gap-3 p-3 rounded-lg border ${currentStatus.bg} ${currentStatus.border}`}
              >
                <StatusIcon className={`w-5 h-5 ${currentStatus.color}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-display font-bold ${currentStatus.color}`}>{currentStatus.label}</span>
                    <span className="text-[10px] text-muted-foreground">{analysis?.confidence}% confidence</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">{analysis?.description}</p>
                </div>
              </motion.div>
            )}

            {!analysis && !analyzing && (
              <div className="text-xs text-muted-foreground text-center py-2">Waiting for first analysis...</div>
            )}
          </motion.div>
        ) : (
          <motion.div key="inactive" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-muted-foreground text-center py-3">
            Tap Start to enable AI driver monitoring
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default DriverMonitor;
