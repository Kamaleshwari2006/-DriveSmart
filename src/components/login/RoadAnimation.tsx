import { motion } from 'framer-motion';

const RoadAnimation = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Perspective road */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-[60%]"
        style={{ perspective: '400px' }}>
        <div className="absolute inset-0"
          style={{
            background: 'linear-gradient(180deg, transparent 0%, hsl(var(--background)) 30%, hsl(220 18% 12%) 100%)',
            transform: 'rotateX(60deg)',
            transformOrigin: 'bottom center',
          }}>
          {/* Road center lines */}
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute left-1/2 -translate-x-1/2 w-1 rounded-full"
              style={{
                background: 'hsl(var(--primary) / 0.6)',
                boxShadow: '0 0 8px hsl(var(--primary) / 0.4)',
              }}
              initial={{ top: '0%', height: '6%', opacity: 0 }}
              animate={{
                top: ['0%', '100%'],
                height: ['2%', '8%'],
                opacity: [0, 0.8, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.25,
                ease: 'linear',
              }}
            />
          ))}
          {/* Road edges */}
          <motion.div
            className="absolute left-[20%] top-0 bottom-0 w-px"
            style={{ background: 'linear-gradient(180deg, transparent, hsl(var(--primary) / 0.3), transparent)' }}
          />
          <motion.div
            className="absolute right-[20%] top-0 bottom-0 w-px"
            style={{ background: 'linear-gradient(180deg, transparent, hsl(var(--primary) / 0.3), transparent)' }}
          />
        </div>
      </div>

      {/* Horizon glow */}
      <motion.div
        className="absolute top-[35%] left-1/2 -translate-x-1/2 w-[600px] h-[200px] rounded-full"
        style={{
          background: 'radial-gradient(ellipse, hsl(var(--primary) / 0.08), transparent 70%)',
        }}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 4, repeat: Infinity }}
      />

      {/* Floating particles */}
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={`p-${i}`}
          className="absolute w-1 h-1 rounded-full"
          style={{
            background: i % 3 === 0 ? 'hsl(var(--primary))' : 'hsl(var(--accent) / 0.5)',
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0, 0.8, 0],
            scale: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 3 + Math.random() * 4,
            repeat: Infinity,
            delay: Math.random() * 3,
          }}
        />
      ))}
    </div>
  );
};

export default RoadAnimation;
