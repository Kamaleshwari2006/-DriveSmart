import { motion } from 'framer-motion';
import { LayoutDashboard, BarChart3, MapPin, LogOut, Settings } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';

interface NavbarProps {
  onLogout: () => void;
}

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: MapPin, label: 'Tracking', path: '/tracking' },
  { icon: BarChart3, label: 'Analytics', path: '/analytics' },
  { icon: Settings, label: 'Settings', path: '/profile' },
];

const Navbar = ({ onLogout }: NavbarProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [ripple, setRipple] = useState<string | null>(null);

  const handleClick = (path: string) => {
    setRipple(path);
    setTimeout(() => setRipple(null), 400);
    navigate(path);
  };

  return (
    <motion.nav
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', damping: 20, stiffness: 100 }}
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-border/30 px-4 py-2"
      style={{
        background: 'linear-gradient(180deg, hsl(var(--card) / 0.85), hsl(var(--card) / 0.95))',
        backdropFilter: 'blur(20px) saturate(1.5)',
      }}
    >
      {/* Top edge glow line */}
      <motion.div
        className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent 0%, hsl(var(--primary) / 0.3) 30%, hsl(var(--primary) / 0.5) 50%, hsl(var(--primary) / 0.3) 70%, transparent 100%)' }}
      />

      <div className="flex items-center justify-around max-w-md mx-auto">
        {navItems.map(({ icon: Icon, label, path }) => {
          const active = location.pathname === path;
          return (
            <motion.button
              key={path}
              onClick={() => handleClick(path)}
              whileTap={{ scale: 0.85 }}
              className="flex flex-col items-center gap-1 p-2 relative"
            >
              {/* Active indicator */}
              {active && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute -top-2 w-8 h-1 rounded-full"
                  style={{
                    background: 'hsl(var(--primary))',
                    boxShadow: '0 0 10px hsl(var(--primary) / 0.5), 0 2px 15px hsl(var(--primary) / 0.3)',
                  }}
                  transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                />
              )}

              {/* Ripple effect */}
              {ripple === path && (
                <motion.div
                  className="absolute inset-0 rounded-lg"
                  style={{ background: 'hsl(var(--primary) / 0.15)' }}
                  initial={{ scale: 0, opacity: 1 }}
                  animate={{ scale: 1.5, opacity: 0 }}
                  transition={{ duration: 0.4 }}
                />
              )}

              {/* Icon with glow when active */}
              <motion.div
                animate={active ? { y: -2 } : { y: 0 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                <Icon
                  className={`w-5 h-5 transition-all duration-300 ${
                    active ? 'text-primary' : 'text-muted-foreground'
                  }`}
                  style={active ? { filter: 'drop-shadow(0 0 6px hsl(var(--primary) / 0.5))' } : {}}
                />
              </motion.div>
              <span className={`text-[10px] font-display tracking-wider transition-colors duration-300 ${
                active ? 'text-primary' : 'text-muted-foreground'
              }`}>
                {label}
              </span>
            </motion.button>
          );
        })}
        <motion.button
          onClick={onLogout}
          whileTap={{ scale: 0.85 }}
          className="flex flex-col items-center gap-1 p-2 relative"
        >
          <LogOut className="w-5 h-5 text-muted-foreground hover:text-destructive transition-colors duration-300" />
          <span className="text-[10px] font-display tracking-wider text-muted-foreground">Logout</span>
        </motion.button>
      </div>
    </motion.nav>
  );
};

export default Navbar;
