import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Car, Eye, EyeOff, Zap, UserPlus, Shield, Fingerprint } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { lovable } from '@/integrations/lovable/index';

const LoginForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [activating, setActivating] = useState(false);
  const { signIn, signUp } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      toast({ title: 'Invalid email', description: 'Please enter a valid email address.', variant: 'destructive' });
      return;
    }
    if (password.length < 6) {
      toast({ title: 'Password too short', description: 'Password must be at least 6 characters.', variant: 'destructive' });
      return;
    }

    setLoading(true);
    setActivating(true);

    // Activation animation delay
    await new Promise(r => setTimeout(r, 600));

    if (isSignUp) {
      const { error } = await signUp(trimmedEmail, password, displayName.trim());
      if (error) {
        toast({ title: 'Sign up failed', description: error.message, variant: 'destructive' });
      } else {
        toast({ title: 'Account created!', description: 'Check your email to confirm your account.' });
      }
    } else {
      const { error } = await signIn(trimmedEmail, password);
      if (error) {
        toast({ title: 'Login failed', description: error.message || 'Login failed. Please try again.', variant: 'destructive' });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
    setLoading(false);
    setActivating(false);
  };

  const inputVariants = {
    idle: { scale: 1, borderColor: 'hsl(var(--border))' },
    focused: { scale: 1.02, borderColor: 'hsl(var(--primary))' },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.3 }}
      className="w-full max-w-sm relative z-10 mx-auto"
    >
      {/* Logo with scanner effect */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', damping: 12, delay: 0.5 }}
        className="flex flex-col items-center mb-8"
      >
        <div className="relative">
          <motion.div
            className="w-20 h-20 rounded-2xl flex items-center justify-center relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, hsl(var(--primary) / 0.15), hsl(var(--accent) / 0.1))',
              border: '1px solid hsl(var(--primary) / 0.3)',
            }}
          >
            <Car className="w-10 h-10 text-primary relative z-10" />
            {/* Scanner line */}
            <motion.div
              className="absolute left-0 right-0 h-px"
              style={{ background: 'linear-gradient(90deg, transparent, hsl(var(--primary)), transparent)' }}
              animate={{ top: ['0%', '100%', '0%'] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
            />
          </motion.div>
          {/* Pulsing ring */}
          <motion.div
            className="absolute inset-0 rounded-2xl"
            style={{ border: '1px solid hsl(var(--primary) / 0.3)' }}
            animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </div>
        <motion.h1
          className="font-display text-2xl font-bold text-foreground mt-4 tracking-wider"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <span className="text-glow">AUTO</span>
          <span className="text-primary">SENSE</span>
        </motion.h1>
        <motion.p
          className="text-xs text-muted-foreground mt-1 font-display tracking-widest uppercase"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          {isSignUp ? 'Driver Registration' : 'Vehicle Access Terminal'}
        </motion.p>
      </motion.div>

      {/* Glass form container */}
      <motion.div
        className="glass-card p-6 relative overflow-hidden"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.6 }}
      >
        {/* Activation overlay */}
        <AnimatePresence>
          {activating && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 flex items-center justify-center"
              style={{ background: 'hsl(var(--background) / 0.8)', backdropFilter: 'blur(4px)' }}
            >
              <div className="flex flex-col items-center gap-3">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                >
                  <Fingerprint className="w-10 h-10 text-primary" />
                </motion.div>
                <motion.p
                  className="font-display text-xs text-primary tracking-widest"
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  {isSignUp ? 'REGISTERING DRIVER...' : 'AUTHENTICATING...'}
                </motion.p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Status bar */}
        <div className="flex items-center gap-2 mb-5">
          <motion.div
            className="w-2 h-2 rounded-full bg-accent"
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <span className="font-display text-[10px] text-muted-foreground tracking-widest uppercase">
            {isSignUp ? 'New Driver Setup' : 'Secure Connection Established'}
          </span>
          <Shield className="w-3 h-3 text-accent ml-auto" />
        </div>

        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
          {/* Display Name - Sign Up only */}
          <AnimatePresence>
            {isSignUp && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <label className="font-display text-[10px] text-muted-foreground mb-1.5 block tracking-widest uppercase">
                  Driver ID
                </label>
                <motion.div
                  variants={inputVariants}
                  animate={focusedField === 'name' ? 'focused' : 'idle'}
                  className="relative"
                >
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    onFocus={() => setFocusedField('name')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Driver Name"
                    className="w-full h-12 px-4 rounded-lg bg-secondary/50 border border-border text-foreground placeholder:text-muted-foreground/50 focus:outline-none transition-all font-sans text-sm"
                    style={focusedField === 'name' ? {
                      boxShadow: '0 0 20px hsl(var(--primary) / 0.15), inset 0 0 20px hsl(var(--primary) / 0.05)',
                      borderColor: 'hsl(var(--primary) / 0.5)',
                    } : {}}
                  />
                  {focusedField === 'name' && (
                    <motion.div
                      className="absolute bottom-0 left-0 right-0 h-px"
                      style={{ background: 'linear-gradient(90deg, transparent, hsl(var(--primary)), transparent)' }}
                      layoutId="inputHighlight"
                    />
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Email */}
          <motion.div
            initial={{ x: -30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <label className="font-display text-[10px] text-muted-foreground mb-1.5 block tracking-widest uppercase">
              Email Address
            </label>
            <motion.div
              variants={inputVariants}
              animate={focusedField === 'email' ? 'focused' : 'idle'}
              className="relative"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
                placeholder="driver@autosense.io"
                className="w-full h-12 px-4 rounded-lg bg-secondary/50 border border-border text-foreground placeholder:text-muted-foreground/50 focus:outline-none transition-all font-sans text-sm"
                style={focusedField === 'email' ? {
                  boxShadow: '0 0 20px hsl(var(--primary) / 0.15), inset 0 0 20px hsl(var(--primary) / 0.05)',
                  borderColor: 'hsl(var(--primary) / 0.5)',
                } : {}}
                required
              />
              {focusedField === 'email' && (
                <motion.div
                  className="absolute bottom-0 left-0 right-0 h-px"
                  style={{ background: 'linear-gradient(90deg, transparent, hsl(var(--primary)), transparent)' }}
                  layoutId="inputHighlight"
                />
              )}
            </motion.div>
          </motion.div>

          {/* Password */}
          <motion.div
            initial={{ x: -30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.9 }}
          >
            <label className="font-display text-[10px] text-muted-foreground mb-1.5 block tracking-widest uppercase">
              Access Code
            </label>
            <motion.div
              variants={inputVariants}
              animate={focusedField === 'password' ? 'focused' : 'idle'}
              className="relative"
            >
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                placeholder="••••••••"
                className="w-full h-12 px-4 pr-12 rounded-lg bg-secondary/50 border border-border text-foreground placeholder:text-muted-foreground/50 focus:outline-none transition-all font-sans text-sm"
                style={focusedField === 'password' ? {
                  boxShadow: '0 0 20px hsl(var(--primary) / 0.15), inset 0 0 20px hsl(var(--primary) / 0.05)',
                  borderColor: 'hsl(var(--primary) / 0.5)',
                } : {}}
                required
                minLength={6}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              {focusedField === 'password' && (
                <motion.div
                  className="absolute bottom-0 left-0 right-0 h-px"
                  style={{ background: 'linear-gradient(90deg, transparent, hsl(var(--primary)), transparent)' }}
                  layoutId="inputHighlight"
                />
              )}
            </motion.div>
          </motion.div>

          {!isSignUp && (
            <motion.a
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              href="/forgot-password"
              className="font-display text-[10px] text-muted-foreground hover:text-primary transition-colors inline-block tracking-wider"
            >
              FORGOT ACCESS CODE?
            </motion.a>
          )}

          {/* Submit button */}
          <motion.button
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 1.1 }}
            whileHover={{ scale: 1.02, boxShadow: '0 0 30px hsl(var(--primary) / 0.4)' }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-lg font-display font-semibold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-70 relative overflow-hidden group"
            style={{
              background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--primary) / 0.8))',
              color: 'hsl(var(--primary-foreground))',
              boxShadow: '0 0 20px hsl(var(--primary) / 0.3)',
            }}
          >
            {/* Button sweep effect */}
            <motion.div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{
                background: 'linear-gradient(90deg, transparent, hsl(0 0% 100% / 0.1), transparent)',
              }}
              animate={{ x: ['-100%', '100%'] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
            />
            {loading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              >
                <Zap className="w-5 h-5" />
              </motion.div>
            ) : isSignUp ? (
              <>
                <UserPlus className="w-4 h-4" />
                <span className="tracking-widest">REGISTER DRIVER</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                <span className="tracking-widest">INITIALIZE ACCESS</span>
              </>
            )}
          </motion.button>
        </form>

        {/* Divider */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="flex items-center gap-3 my-5"
        >
          <div className="flex-1 h-px" style={{ background: 'linear-gradient(90deg, transparent, hsl(var(--border)), transparent)' }} />
          <span className="font-display text-[10px] text-muted-foreground tracking-widest">OR</span>
          <div className="flex-1 h-px" style={{ background: 'linear-gradient(90deg, transparent, hsl(var(--border)), transparent)' }} />
        </motion.div>

        {/* Google Sign In */}
        <motion.button
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.3 }}
          whileHover={{ scale: 1.02, borderColor: 'hsl(var(--primary) / 0.5)' }}
          whileTap={{ scale: 0.97 }}
          type="button"
          disabled={loading}
          onClick={async () => {
            setLoading(true);
            const { error } = await lovable.auth.signInWithOAuth("google", {
              redirect_uri: window.location.origin,
            });
            if (error) {
              toast({ title: 'Google sign-in failed', description: String(error), variant: 'destructive' });
            }
            setLoading(false);
          }}
          className="w-full h-12 rounded-lg bg-secondary/50 border border-border text-foreground font-display font-semibold text-sm flex items-center justify-center gap-3 transition-all hover:bg-secondary/80 disabled:opacity-70 tracking-wider"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
            <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 01-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
            <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" fill="#34A853"/>
            <path d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
            <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
          </svg>
          CONTINUE WITH GOOGLE
        </motion.button>
      </motion.div>

      {/* Toggle sign up / sign in */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        onClick={() => setIsSignUp(!isSignUp)}
        className="w-full text-center font-display text-[10px] text-muted-foreground mt-5 hover:text-primary transition-colors tracking-widest uppercase"
      >
        {isSignUp ? '← Return to Access Terminal' : 'Register New Driver →'}
      </motion.button>
    </motion.div>
  );
};

export default LoginForm;
