import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { motion } from 'motion/react';
import { 
  User, 
  Mail, 
  Briefcase, 
  GraduationCap, 
  UserCircle, 
  Camera,
  Save,
  Shield,
  Bell,
  Palette,
  LogOut
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export function Profile() {
  const { profile, refreshProfile, signOut } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    occupation: '',
    qualification: '',
    current_role: '',
    gender: ''
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        full_name: profile.full_name || '',
        occupation: profile.occupation || '',
        qualification: profile.qualification || '',
        current_role: profile.current_role || '',
        gender: profile.gender || ''
      });
    }
  }, [profile]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .update(formData)
        .eq('id', profile?.id);

      if (error) throw error;
      
      toast.success('Profile updated successfully');
      refreshProfile();
    } catch (error) {
      console.error('Update error:', error);
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-12 max-w-5xl mx-auto space-y-12">
      <header className="flex items-center justify-between">
        <div className="space-y-2">
          <h2 className="text-4xl font-bold tracking-tight">Profile Settings</h2>
          <p className="text-slate-500 font-medium">Manage your identity and preferences across AxonOS.</p>
        </div>
        <Button 
          variant="ghost" 
          onClick={signOut}
          className="rounded-2xl h-12 px-6 text-red-500 hover:bg-red-500/10 font-bold"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </Button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Column: Avatar & Quick Info */}
        <div className="space-y-8">
          <div className="clay p-10 rounded-[3rem] text-center space-y-6">
            <div className="relative inline-block">
              <div className="w-32 h-32 rounded-[2.5rem] bg-slate-100 dark:bg-slate-800 border-4 border-white dark:border-slate-700 shadow-xl overflow-hidden mx-auto">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-full h-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-bold text-4xl">
                    {profile?.full_name?.charAt(0) || 'U'}
                  </div>
                )}
              </div>
              <button className="absolute bottom-0 right-0 w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
                <Camera className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-1">
              <h3 className="text-2xl font-bold tracking-tight">{profile?.full_name || 'User'}</h3>
              <p className="text-sm text-slate-500 font-medium">{profile?.email}</p>
            </div>

            <div className="pt-4 flex justify-center gap-3">
              <div className="px-4 py-2 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold uppercase tracking-widest">
                Pro Member
              </div>
              <div className="px-4 py-2 rounded-full bg-blue-500/10 text-blue-500 text-[10px] font-bold uppercase tracking-widest">
                Verified
              </div>
            </div>
          </div>

          <div className="clay p-8 rounded-[2.5rem] space-y-6">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] px-2">Security Status</h4>
            <div className="space-y-4">
              {[
                { label: 'Two-Factor Auth', status: 'Enabled', icon: Shield, color: 'text-emerald-500' },
                { label: 'Email Notifications', status: 'Active', icon: Bell, color: 'text-blue-500' },
                { label: 'Interface Theme', status: 'Glassmorphic', icon: Palette, color: 'text-purple-500' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-4 p-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <div className={cn("w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center", item.color)}>
                    <item.icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold tracking-tight">{item.label}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{item.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleUpdate} className="clay p-12 rounded-[3.5rem] space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-2">Full Name</label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                  <Input 
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    className="clay-input pl-12 h-14"
                  />
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-2">Email (Read-only)</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input 
                    value={profile?.email || ''}
                    disabled
                    className="clay-input pl-12 h-14 opacity-60 cursor-not-allowed"
                  />
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-2">Occupation</label>
                <div className="relative group">
                  <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                  <Input 
                    value={formData.occupation}
                    onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                    className="clay-input pl-12 h-14"
                  />
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-2">Qualification</label>
                <div className="relative group">
                  <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                  <Input 
                    value={formData.qualification}
                    onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                    className="clay-input pl-12 h-14"
                  />
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-2">Current Role</label>
                <div className="relative group">
                  <UserCircle className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                  <Input 
                    value={formData.current_role}
                    onChange={(e) => setFormData({ ...formData, current_role: e.target.value })}
                    className="clay-input pl-12 h-14"
                  />
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-2">Gender</label>
                <select 
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="clay-input h-14 px-5 appearance-none cursor-pointer w-full"
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <Button 
                type="submit" 
                disabled={loading}
                className="clay-btn h-14 px-10 text-lg min-w-[200px]"
              >
                {loading ? 'Saving...' : (
                  <>
                    <Save className="w-5 h-5 mr-2" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
