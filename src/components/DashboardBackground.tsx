import { motion } from 'framer-motion';

const DashboardBackground = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(hsl(var(--primary) / 0.3) 1px, transparent 1px),
            linear-gradient(90deg, hsl(var(--primary) / 0.3) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Scanning line */}
      <motion.div
        className="absolute left-0 right-0 h-px"
        style={{
          background: 'linear-gradient(90deg, transparent 0%, hsl(var(--primary) / 0.15) 20%, hsl(var(--primary) / 0.3) 50%, hsl(var(--primary) / 0.15) 80%, transparent 100%)',
          boxShadow: '0 0 20px hsl(var(--primary) / 0.2)',
        }}
        animate={{ top: ['-5%', '105%'] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
      />

      {/* Moving road perspective at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-32 overflow-hidden opacity-[0.06]">
        <div style={{ perspective: '200px', height: '100%' }}>
          <div
            className="w-full h-full"
            style={{
              transform: 'rotateX(70deg)',
              transformOrigin: 'bottom center',
            }}
          >
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute left-1/2 -translate-x-1/2 w-1"
                style={{ background: 'hsl(var(--primary))' }}
                initial={{ top: '0%', height: '8%', opacity: 0 }}
                animate={{ top: ['0%', '100%'], opacity: [0, 1, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.25, ease: 'linear' }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Floating particles */}
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={`particle-${i}`}
          className="absolute w-px h-px rounded-full"
          style={{
            background: i % 2 === 0 ? 'hsl(var(--primary))' : 'hsl(var(--accent))',
            left: `${10 + Math.random() * 80}%`,
            top: `${10 + Math.random() * 80}%`,
            width: i % 3 === 0 ? '2px' : '1px',
            height: i % 3 === 0 ? '2px' : '1px',
          }}
          animate={{
            y: [0, -20 - Math.random() * 30, 0],
            opacity: [0, 0.6, 0],
            scale: [0.5, 1.2, 0.5],
          }}
          transition={{
            duration: 4 + Math.random() * 4,
            repeat: Infinity,
            delay: Math.random() * 5,
          }}
        />
      ))}

      {/* Corner HUD brackets */}
      <svg className="absolute top-2 left-2 w-8 h-8 opacity-[0.08]" viewBox="0 0 40 40">
        <path d="M 2 12 L 2 2 L 12 2" fill="none" stroke="hsl(var(--primary))" strokeWidth="1" />
      </svg>
      <svg className="absolute top-2 right-2 w-8 h-8 opacity-[0.08]" viewBox="0 0 40 40">
        <path d="M 28 2 L 38 2 L 38 12" fill="none" stroke="hsl(var(--primary))" strokeWidth="1" />
      </svg>

      {/* Ambient glow */}
      <motion.div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[300px] rounded-full"
        style={{ background: 'radial-gradient(ellipse, hsl(var(--primary) / 0.03), transparent 70%)' }}
        animate={{ opacity: [0.5, 1, 0.5], scale: [0.95, 1.05, 0.95] }}
        transition={{ duration: 6, repeat: Infinity }}
      />
    </div>
  );
};

export default DashboardBackground;
