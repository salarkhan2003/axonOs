import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mail, 
  Lock, 
  User, 
  Briefcase, 
  GraduationCap, 
  UserCircle, 
  ArrowRight, 
  Loader2, 
  ChevronLeft,
  Eye,
  EyeOff,
  Cpu,
  Apple,
  Chrome,
  Github
} from 'lucide-react';
import { toast } from 'sonner';

export function AuthScreen() {
  const { refreshProfile } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  
  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [qualification, setQualification] = useState('');
  const [occupation, setOccupation] = useState('');
  const [currentRole, setCurrentRole] = useState('');
  const [gender, setGender] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isLogin && step === 1) {
      setStep(2);
      return;
    }
    
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await refreshProfile();
        toast.success('Access Granted. Welcome to AxonOS.');
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        
        if (data.user) {
          const { error: profileError } = await supabase.from('profiles').insert({
            id: data.user.id,
            full_name: fullName,
            email: email,
            qualification,
            occupation,
            current_role: currentRole,
            gender
          });
          if (profileError) {
            console.error('Profile sync failed:', profileError);
          }
          await refreshProfile();
        }
        toast.success('Identity Created. Welcome to the network.');
      }
    } catch (error: any) {
      console.error('Auth error:', error);
      if (error.message === 'Email logins are disabled') {
        toast.error('Email login is restricted. Please use Social Auth or contact admin.');
      } else {
        toast.error(error.message || 'Authentication failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSocialAuth = (provider: string) => {
    toast.info(`${provider} authentication is being initialized...`);
    // In a real app, you'd call supabase.auth.signInWithOAuth({ provider })
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-[#020617] relative overflow-hidden">
      {/* Animated Mesh Gradient Background */}
      <div className="absolute inset-0 z-0">
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            x: [-100, 100, -100],
            y: [-50, 50, -50],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-blue-900/20 rounded-full blur-[120px]" 
        />
        <motion.div 
          animate={{ 
            scale: [1.2, 1, 1.2],
            x: [100, -100, 100],
            y: [50, -50, 50],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-purple-900/20 rounded-full blur-[120px]" 
        />
        <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]" />
      </div>

      <motion.div 
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-[460px] w-full relative z-10"
      >
        <div className="clay-card overflow-hidden">
          {/* Brand Header */}
          <div className="text-center mb-10">
            <motion.div 
              layoutId="logo"
              className="w-20 h-20 rounded-[2rem] bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto shadow-2xl shadow-indigo-500/20 mb-6"
            >
              <Cpu className="w-10 h-10 text-white" />
            </motion.div>
            <motion.h1 
              layoutId="title"
              className="text-4xl font-bold tracking-tight text-white mb-2"
            >
              {isLogin ? 'AxonOS' : 'Create Identity'}
            </motion.h1>
            <motion.p 
              layoutId="subtitle"
              className="text-slate-400 font-medium"
            >
              {isLogin ? 'Initialize secure session.' : 'Step into the next-gen ecosystem.'}
            </motion.p>
          </div>

          <form onSubmit={handleAuth} className="space-y-6">
            <AnimatePresence mode="wait">
              {isLogin || step === 1 ? (
                <motion.div
                  key="basics"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-4"
                >
                  {!isLogin && (
                    <div className="relative group">
                      <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
                        <User className="w-5 h-5" />
                      </div>
                      <input 
                        type="text" 
                        placeholder="Full Name" 
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="clay-input pl-14"
                        required={!isLogin}
                      />
                    </div>
                  )}
                  
                  <div className="relative group">
                    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
                      <Mail className="w-5 h-5" />
                    </div>
                    <input 
                      type="email" 
                      placeholder="Email Address" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="clay-input pl-14"
                      required
                    />
                  </div>

                  <div className="relative group">
                    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
                      <Lock className="w-5 h-5" />
                    </div>
                    <input 
                      type={showPassword ? "text" : "password"} 
                      placeholder="Password" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="clay-input pl-14 pr-14"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-indigo-400 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>

                  {isLogin && (
                    <div className="flex justify-end">
                      <button 
                        type="button"
                        className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                      >
                        Forgot Password?
                      </button>
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="details"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <button 
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex items-center gap-2 text-xs font-bold text-indigo-400 mb-2 hover:opacity-70 transition-opacity"
                  >
                    <ChevronLeft className="w-4 h-4" /> Back to basics
                  </button>
                  
                  <div className="relative group">
                    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <input 
                      type="text" 
                      placeholder="Qualification" 
                      value={qualification}
                      onChange={(e) => setQualification(e.target.value)}
                      className="clay-input pl-14"
                    />
                  </div>

                  <div className="relative group">
                    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <input 
                      type="text" 
                      placeholder="Occupation" 
                      value={occupation}
                      onChange={(e) => setOccupation(e.target.value)}
                      className="clay-input pl-14"
                    />
                  </div>

                  <div className="relative group">
                    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
                      <UserCircle className="w-5 h-5" />
                    </div>
                    <input 
                      type="text" 
                      placeholder="Current Role" 
                      value={currentRole}
                      onChange={(e) => setCurrentRole(e.target.value)}
                      className="clay-input pl-14"
                    />
                  </div>

                  <div className="relative group">
                    <select 
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="clay-input pl-5 appearance-none cursor-pointer"
                    >
                      <option value="" disabled className="bg-[#0f172a]">Select Gender</option>
                      <option value="male" className="bg-[#0f172a]">Male</option>
                      <option value="female" className="bg-[#0f172a]">Female</option>
                      <option value="other" className="bg-[#0f172a]">Other</option>
                    </select>
                    <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                      <ArrowRight className="w-4 h-4 rotate-90" />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button 
              type="submit" 
              disabled={loading}
              className="clay-btn w-full h-16 text-lg"
            >
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                <span className="flex items-center gap-2">
                  {isLogin ? 'Initialize' : (step === 1 ? 'Next' : 'Create Identity')}
                  <ArrowRight className="w-5 h-5" />
                </span>
              )}
            </button>
          </form>

          {/* Social Auth Section */}
          <div className="mt-8 space-y-6">
            <div className="relative flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10"></div>
              </div>
              <span className="relative px-4 bg-transparent text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
                Secure Connect
              </span>
            </div>

            <div className="flex justify-center gap-4">
              {[
                { icon: Apple, label: 'Apple' },
                { icon: Chrome, label: 'Google' },
                { icon: Github, label: 'GitHub' }
              ].map((social) => (
                <button
                  key={social.label}
                  onClick={() => handleSocialAuth(social.label)}
                  className="w-14 h-14 rounded-2xl glass flex items-center justify-center text-white hover:bg-white/10 transition-all duration-300 active:scale-95"
                >
                  <social.icon className="w-6 h-6" />
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 text-center">
            <button 
              onClick={() => {
                setIsLogin(!isLogin);
                setStep(1);
              }}
              className="text-xs font-bold text-slate-400 hover:text-white transition-colors uppercase tracking-widest"
            >
              {isLogin ? "New to the network? Create Identity" : "Already registered? Initialize Session"}
            </button>
          </div>
        </div>

        <p className="text-center mt-8 text-[10px] font-bold text-slate-600 uppercase tracking-[0.4em]">
          AxonOS • Neural Interface • v1.0
        </p>
      </motion.div>
    </div>
  );
}
