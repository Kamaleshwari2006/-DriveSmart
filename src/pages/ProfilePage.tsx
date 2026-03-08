import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Phone, Car, Shield, ArrowLeft, Save, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { z } from 'zod';

const profileSchema = z.object({
  display_name: z.string().trim().min(1, 'Display name is required').max(100),
  vehicle_name: z.string().trim().max(100).optional().or(z.literal('')),
  vehicle_plate: z.string().trim().max(20).optional().or(z.literal('')),
  emergency_contact_name: z.string().trim().max(100).optional().or(z.literal('')),
  emergency_contact_phone: z.string().trim().max(20).optional().or(z.literal(''))
    .refine(val => !val || /^\+?[0-9\s\-()]{7,20}$/.test(val), {
      message: 'Enter a valid phone number with country code (e.g. +1234567890)',
    }),
});

type ProfileForm = z.infer<typeof profileSchema>;

const ProfilePage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof ProfileForm, string>>>({});
  const [form, setForm] = useState<ProfileForm>({
    display_name: '',
    vehicle_name: '',
    vehicle_plate: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
  });

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from('profiles')
        .select('display_name, vehicle_name, vehicle_plate, emergency_contact_name, emergency_contact_phone')
        .eq('user_id', user.id)
        .single();
      if (data) {
        setForm({
          display_name: data.display_name || '',
          vehicle_name: data.vehicle_name || '',
          vehicle_plate: data.vehicle_plate || '',
          emergency_contact_name: data.emergency_contact_name || '',
          emergency_contact_phone: data.emergency_contact_phone || '',
        });
      }
      setLoading(false);
    })();
  }, [user]);

  const handleChange = (field: keyof ProfileForm, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const handleSave = async () => {
    const result = profileSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Partial<Record<keyof ProfileForm, string>> = {};
      result.error.errors.forEach(e => {
        const field = e.path[0] as keyof ProfileForm;
        fieldErrors[field] = e.message;
      });
      setErrors(fieldErrors);
      return;
    }

    if (!user) return;
    setSaving(true);

    const { error } = await supabase
      .from('profiles')
      .update({
        display_name: result.data.display_name || null,
        vehicle_name: result.data.vehicle_name || null,
        vehicle_plate: result.data.vehicle_plate || null,
        emergency_contact_name: result.data.emergency_contact_name || null,
        emergency_contact_phone: result.data.emergency_contact_phone || null,
      })
      .eq('user_id', user.id);

    setSaving(false);

    if (error) {
      toast({ title: 'Save failed', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: '✓ Profile saved', description: 'Your settings have been updated.' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  const fields: { key: keyof ProfileForm; label: string; placeholder: string; icon: typeof User; section: string }[] = [
    { key: 'display_name', label: 'Display Name', placeholder: 'Your name', icon: User, section: 'profile' },
    { key: 'vehicle_name', label: 'Vehicle Name', placeholder: 'e.g. My Tesla', icon: Car, section: 'vehicle' },
    { key: 'vehicle_plate', label: 'License Plate', placeholder: 'e.g. ABC 1234', icon: Car, section: 'vehicle' },
    { key: 'emergency_contact_name', label: 'Contact Name', placeholder: 'e.g. John Doe', icon: Shield, section: 'emergency' },
    { key: 'emergency_contact_phone', label: 'Contact Phone', placeholder: '+1234567890', icon: Phone, section: 'emergency' },
  ];

  const sections = [
    { id: 'profile', title: 'PROFILE', icon: User },
    { id: 'vehicle', title: 'VEHICLE', icon: Car },
    { id: 'emergency', title: 'EMERGENCY CONTACT', icon: Shield },
  ];

  return (
    <div className="min-h-screen pb-24 px-4 pt-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/dashboard')} className="p-2 rounded-lg bg-secondary text-foreground hover:bg-secondary/80 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="font-display text-lg font-bold text-foreground">SETTINGS</h1>
          <p className="text-xs text-muted-foreground">Manage your profile & emergency contact</p>
        </div>
      </motion.div>

      <div className="space-y-6">
        {sections.map((section, si) => {
          const SectionIcon = section.icon;
          const sectionFields = fields.filter(f => f.section === section.id);
          return (
            <motion.div
              key={section.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: si * 0.1 }}
              className="glass-card p-4"
            >
              <div className="flex items-center gap-2 mb-4">
                <SectionIcon className="w-4 h-4 text-primary" />
                <h2 className="font-display text-xs font-semibold text-muted-foreground">{section.title}</h2>
              </div>

              {section.id === 'emergency' && (
                <p className="text-xs text-muted-foreground mb-4 p-3 rounded-lg bg-primary/5 border border-primary/10">
                  This contact will receive an SMS alert with your GPS location when the driver safety system detects a critical event.
                </p>
              )}

              <div className="space-y-4">
                {sectionFields.map(field => {
                  const FieldIcon = field.icon;
                  const error = errors[field.key];
                  return (
                    <div key={field.key}>
                      <label className="text-xs font-medium text-foreground mb-1.5 block">{field.label}</label>
                      <div className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 transition-colors ${
                        error ? 'border-destructive bg-destructive/5' : 'border-border bg-secondary/50 focus-within:border-primary'
                      }`}>
                        <FieldIcon className={`w-4 h-4 shrink-0 ${error ? 'text-destructive' : 'text-muted-foreground'}`} />
                        <input
                          type={field.key === 'emergency_contact_phone' ? 'tel' : 'text'}
                          value={form[field.key] || ''}
                          onChange={e => handleChange(field.key, e.target.value)}
                          placeholder={field.placeholder}
                          className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
                        />
                      </div>
                      {error && <p className="text-xs text-destructive mt-1">{error}</p>}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Save button */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-6">
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground font-display font-bold text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </motion.div>
    </div>
  );
};

export default ProfilePage;
