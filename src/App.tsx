import React, { useState, useEffect } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { WorkspaceProvider } from '@/context/WorkspaceContext';
import { ThemeProvider, useTheme } from '@/context/ThemeContext';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { Toaster } from '@/components/ui/sonner';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, Plus, Sparkles, LayoutDashboard, TrendingUp, Users, Zap, Moon, Sun, LogOut, AlertTriangle, ExternalLink, Grid } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CommandCenter } from '@/components/CommandCenter';
import { DocumentVault } from '@/components/DocumentVault';
import { KnowledgeBase } from '@/components/KnowledgeBase';
import { Profile } from '@/components/Profile';
import { Sections } from '@/components/Sections';
import { QuickAction } from '@/components/QuickAction';
import { AuthScreen } from '@/components/AuthScreen';
import { Card } from '@/components/ui/card';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

const ConfigRequired = () => (
  <div className="h-screen w-full flex items-center justify-center bg-[#f8f9fa] p-6">
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-md w-full clay p-10 rounded-[3rem] text-center space-y-6"
    >
      <div className="w-20 h-20 rounded-3xl bg-amber-100 flex items-center justify-center mx-auto">
        <AlertTriangle className="w-10 h-10 text-amber-500" />
      </div>
      <div className="space-y-2">
        <h2 className="text-2xl font-bold tracking-tight">Configuration Required</h2>
        <p className="text-slate-500 text-sm leading-relaxed">
          Aura OS requires a Supabase connection to function. Please set up your environment variables in the Secrets panel.
        </p>
      </div>
      <div className="bg-white/50 rounded-2xl p-4 text-left space-y-3 border border-white/40">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Required Secrets:</p>
        <div className="space-y-2">
          <code className="block text-xs bg-slate-100 p-2 rounded-lg text-slate-600">VITE_SUPABASE_URL</code>
          <code className="block text-xs bg-slate-100 p-2 rounded-lg text-slate-600">VITE_SUPABASE_ANON_KEY</code>
        </div>
      </div>
      <Button 
        variant="outline" 
        className="w-full rounded-2xl h-12 border-slate-200"
        onClick={() => window.open('https://supabase.com', '_blank')}
      >
        <ExternalLink className="w-4 h-4 mr-2" />
        Get Supabase Keys
      </Button>
    </motion.div>
  </div>
);

const Dashboard = ({ onQuickAction }: { onQuickAction: () => void }) => {
  const { profile } = useAuth();
  const [stats, setStats] = useState([
    { label: 'Active Tasks', value: '0', icon: Zap, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Documents', value: '0', icon: TrendingUp, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Knowledge Base', value: '0', icon: Users, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { label: 'Workspaces', value: '0', icon: LayoutDashboard, color: 'text-amber-500', bg: 'bg-amber-500/10' },
  ]);
  const [recentWorkspaces, setRecentWorkspaces] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [tasks, docs, notes, workspaces] = await Promise.all([
          supabase.from('tasks').select('*', { count: 'exact', head: true }),
          supabase.from('documents').select('*', { count: 'exact', head: true }),
          supabase.from('notes').select('*', { count: 'exact', head: true }),
          supabase.from('workspaces').select('*').order('created_at', { ascending: false }).limit(4)
        ]);

        setStats([
          { label: 'Active Tasks', value: String(tasks.count || 0), icon: Zap, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
          { label: 'Documents', value: String(docs.count || 0), icon: TrendingUp, color: 'text-blue-500', bg: 'bg-blue-500/10' },
          { label: 'Knowledge Base', value: String(notes.count || 0), icon: Users, color: 'text-purple-500', bg: 'bg-purple-500/10' },
          { label: 'Workspaces', value: String(workspaces.data?.length || 0), icon: LayoutDashboard, color: 'text-amber-500', bg: 'bg-amber-500/10' },
        ]);

        setRecentWorkspaces(workspaces.data || []);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="p-12 space-y-16 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl font-bold tracking-tight"
          >
            Welcome, {profile?.full_name?.split(' ')[0] || 'Explorer'}
          </motion.h2>
          <p className="text-slate-500 font-medium text-lg">
            {profile?.current_role ? `${profile.current_role} @ AxonOS` : 'Your productivity ecosystem at a glance.'}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" className="rounded-2xl glass h-14 px-8 font-bold hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5 mr-3 text-emerald-500" />
            AI Insights
          </Button>
          <Button 
            onClick={onQuickAction}
            className="clay-btn h-14 px-8 text-lg"
          >
            <Plus className="w-5 h-5 mr-2" />
            Quick Action
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', damping: 20, stiffness: 100, delay: i * 0.1 }}
            className="clay p-8 rounded-[2.5rem] flex flex-col justify-between h-48 hover:scale-[1.02] transition-transform cursor-default"
          >
            <div className="flex items-center justify-between">
              <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner", stat.bg)}>
                <stat.icon className={cn("w-6 h-6", stat.color)} />
              </div>
              <Badge variant="outline" className="border-emerald-500/20 text-emerald-500 font-bold text-[10px] uppercase tracking-widest px-3 py-1 rounded-full">Live</Badge>
            </div>
            <div>
              <p className="text-4xl font-bold tracking-tight mb-1">{stat.value}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{stat.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-2xl font-bold tracking-tight">Recent Workspaces</h3>
            <Button variant="link" className="text-emerald-500 font-bold text-sm">View All</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {recentWorkspaces.map((ws) => (
              <motion.div 
                key={ws.id} 
                whileHover={{ y: -5 }}
                className="clay p-6 rounded-[2rem] flex items-center gap-5 cursor-pointer group"
              >
                <div 
                  className="w-16 h-16 rounded-[1.5rem] flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner"
                  style={{ backgroundColor: `${ws.color}20` }}
                >
                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: ws.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-base truncate">{ws.name}</h4>
                  <p className="text-xs text-slate-400 font-medium">Created {new Date(ws.created_at).toLocaleDateString()}</p>
                </div>
              </motion.div>
            ))}
            {recentWorkspaces.length === 0 && !loading && (
              <div className="col-span-full py-12 text-center clay rounded-[2rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No workspaces yet</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-8">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-2xl font-bold tracking-tight">System Status</h3>
            <Badge className="bg-emerald-500 text-white border-none rounded-full px-4">Online</Badge>
          </div>
          <div className="clay p-8 rounded-[2.5rem] space-y-10">
            {[
              { label: 'Storage Usage', value: 12, color: 'bg-emerald-500' },
              { label: 'Network Load', value: 24, color: 'bg-blue-500' },
              { label: 'AI Processing', value: 8, color: 'bg-purple-500' },
            ].map((item) => (
              <div key={item.label} className="space-y-4">
                <div className="flex justify-between items-end">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{item.label}</span>
                  <span className="text-lg font-bold">{item.value}%</span>
                </div>
                <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner p-1">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${item.value}%` }}
                    transition={{ type: 'spring', damping: 15, stiffness: 50 }}
                    className={cn("h-full rounded-full shadow-lg", item.color)}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

function MainApp() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isQuickActionOpen, setIsQuickActionOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { user, signOut, loading: authLoading, profile } = useAuth();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsQuickActionOpen(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!isSupabaseConfigured) {
    return <ConfigRequired />;
  }

  if (authLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[var(--bg-app)]">
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Zap className="w-12 h-12 text-emerald-500" />
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard onQuickAction={() => setIsQuickActionOpen(true)} />;
      case 'sections': return <Sections setActiveTab={setActiveTab} />;
      case 'tasks': return <CommandCenter />;
      case 'vault': return <DocumentVault />;
      case 'kb': return <KnowledgeBase />;
      case 'profile': return <Profile />;
      default: return <Dashboard onQuickAction={() => setIsQuickActionOpen(true)} />;
    }
  };

  return (
    <WorkspaceProvider>
      <div className="flex h-screen overflow-hidden bg-[var(--bg-app)]">
        <Sidebar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          isOpen={isSidebarOpen} 
          setIsOpen={setIsSidebarOpen} 
        />
        
        <main className={cn(
          "flex-1 overflow-y-auto relative transition-all duration-500 ease-in-out",
          isSidebarOpen ? "pl-80" : "pl-0"
        )}>
          {/* Top Bar */}
          <div className="sticky top-0 z-40 glass h-20 px-12 flex items-center justify-between">
            <div className="flex items-center gap-6">
              {!isSidebarOpen && (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => setIsSidebarOpen(true)}
                  className="rounded-2xl w-10 h-10 hover:bg-emerald-500/10 hover:text-emerald-500"
                >
                  <Grid className="w-5 h-5" />
                </Button>
              )}
              <div className="h-10 w-[1px] bg-slate-200 dark:bg-slate-800" />
              <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.3em]">
                {activeTab.replace('-', ' ')}
              </p>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => setIsQuickActionOpen(true)}
                  className="rounded-2xl w-10 h-10 hover:bg-emerald-500/10 hover:text-emerald-500"
                >
                  <Plus className="w-5 h-5" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={toggleTheme}
                  className="rounded-2xl w-10 h-10 hover:bg-emerald-500/10 hover:text-emerald-500"
                >
                  {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5 text-amber-400" />}
                </Button>
                <Button variant="ghost" size="icon" className="rounded-2xl w-10 h-10 relative hover:bg-emerald-500/10 hover:text-emerald-500">
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900" />
                </Button>
              </div>
              
              <div className="h-10 w-[1px] bg-slate-200 dark:bg-slate-800" />
              
              <div className="flex items-center gap-4 pl-2">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold tracking-tight">{profile?.full_name || 'User'}</p>
                  <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest">{profile?.current_role || 'Member'}</p>
                </div>
                <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 border-2 border-white dark:border-slate-700 shadow-sm overflow-hidden">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-full h-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                      {profile?.full_name?.charAt(0) || 'U'}
                    </div>
                  )}
                </div>
              </div>
              
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={signOut}
                className="rounded-2xl w-10 h-10 text-red-500 hover:bg-red-500/10"
              >
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.02, y: -10 }}
              transition={{ type: 'spring', damping: 25, stiffness: 120 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </main>
        
        <QuickAction 
          isOpen={isQuickActionOpen} 
          onClose={() => setIsQuickActionOpen(false)} 
          setActiveTab={setActiveTab}
        />
        <Toaster position="top-right" />
      </div>
    </WorkspaceProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </ThemeProvider>
  );
}
