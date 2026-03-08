import { useCallback, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useEmergencySms = (userId?: string) => {
  const [smsSending, setSmsSending] = useState(false);
  const [smsSent, setSmsSent] = useState(false);
  const lastSmsTimeRef = useRef(0);
  const { toast } = useToast();

  const sendEmergencySms = useCallback(async (reason: string, latitude?: number, longitude?: number) => {
    // Cooldown: don't send more than once per 60s
    if (Date.now() - lastSmsTimeRef.current < 60000) return;
    if (!userId) return;

    // Fetch emergency contact from profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('emergency_contact_phone, emergency_contact_name, display_name')
      .eq('user_id', userId)
      .single();

    if (!profile?.emergency_contact_phone) {
      toast({
        title: 'No emergency contact',
        description: 'Please add an emergency contact in your profile settings.',
        variant: 'destructive',
      });
      return;
    }

    setSmsSending(true);
    lastSmsTimeRef.current = Date.now();

    const driverName = profile.display_name || 'Driver';
    const locationStr = latitude && longitude
      ? `\nLocation: https://maps.google.com/?q=${latitude},${longitude}`
      : '';

    const message = `🚨 EMERGENCY ALERT from DriveGuard\n\n${driverName} needs help!\nReason: ${reason}${locationStr}\n\nPlease check on them immediately.`;

    try {
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-sms`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({
            to: profile.emergency_contact_phone,
            message,
          }),
        }
      );

      if (res.ok) {
        setSmsSent(true);
        toast({
          title: '📱 SMS Sent',
          description: `Emergency alert sent to ${profile.emergency_contact_name || 'emergency contact'}`,
        });
      } else {
        const err = await res.json().catch(() => ({}));
        console.error('SMS send failed:', err);
        toast({
          title: 'SMS failed',
          description: err?.error || 'Could not send SMS alert.',
          variant: 'destructive',
        });
      }
    } catch (e) {
      console.error('SMS send error:', e);
      toast({
        title: 'SMS failed',
        description: 'Network error sending SMS alert.',
        variant: 'destructive',
      });
    } finally {
      setSmsSending(false);
    }
  }, [userId, toast]);

  const resetSmsState = useCallback(() => {
    setSmsSent(false);
    setSmsSending(false);
  }, []);

  return { sendEmergencySms, smsSending, smsSent, resetSmsState };
};
