import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

interface AuthContextType {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string, displayName?: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const normalizeEmail = (value: string) => value.trim().toLowerCase();
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const maskEmailForLogs = (email: string) => {
  const [local, domain] = email.split('@');
  if (!local || !domain) return '[invalid-email]';
  const maskedLocal = local.length <= 2 ? `${local[0] ?? '*'}*` : `${local.slice(0, 2)}***`;
  return `${maskedLocal}@${domain}`;
};

const getOAuthOnlyProvider = async (email: string) => {
  const { data, error } = await supabase.functions.invoke<{ oauth_provider: 'google' | 'apple' | null }>('auth-login-hint', {
    body: { email },
  });

  if (error) {
    console.warn('[auth] provider hint failed', error.message);
    return null;
  }

  return data?.oauth_provider ?? null;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, displayName?: string) => {
    const normalizedEmail = normalizeEmail(email);
    const { error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: { display_name: displayName?.trim() },
        emailRedirectTo: window.location.origin,
      },
    });
    return { error: error as Error | null };
  };

  const signIn = async (email: string, password: string) => {
    const normalizedEmail = normalizeEmail(email);

    if (!emailRegex.test(normalizedEmail)) {
      return { error: new Error('Please enter a valid email address.') };
    }

    console.info('[auth] password login attempt', { email: maskEmailForLogs(normalizedEmail) });

    const { error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

    if (!error) {
      return { error: null };
    }

    if (error.message?.includes('Email not confirmed')) {
      return { error: new Error('Please confirm your email address before signing in. Check your inbox for a confirmation link.') };
    }

    if (error.message?.includes('Invalid login credentials')) {
      const provider = await getOAuthOnlyProvider(normalizedEmail);

      if (provider === 'google') {
        return { error: new Error('This account was created using Google. Please use Continue with Google.') };
      }

      if (provider === 'apple') {
        return { error: new Error('This account was created using Apple. Please use Continue with Apple.') };
      }

      return { error: new Error('Invalid email or password.') };
    }

    return { error: error as Error | null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ session, user, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
