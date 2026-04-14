import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  CheckSquare, 
  FolderOpen, 
  BookOpen, 
  UserCircle,
  Settings,
  Plus,
  ChevronRight,
  Search,
  Bell,
  Palette,
  Grid,
  ChevronLeft
} from 'lucide-react';
import { useWorkspaces } from '@/context/WorkspaceContext';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export function Sidebar({ activeTab, setActiveTab, isOpen, setIsOpen }: SidebarProps) {
  const { workspaces, activeWorkspace, setActiveWorkspace, refreshWorkspaces } = useWorkspaces();
  const { profile } = useAuth();
  const [newWsName, setNewWsName] = useState('');
  const [newWsColor, setNewWsColor] = useState(COLORS[0]);
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateWorkspace = async () => {
    if (!newWsName.trim()) return;

    try {
      const { error } = await supabase
        .from('workspaces')
        .insert({
          name: newWsName,
          color: newWsColor,
          user_id: (await supabase.auth.getUser()).data.user?.id
        });

      if (error) throw error;
      
      toast.success('Workspace created');
      setNewWsName('');
      setIsCreating(false);
      refreshWorkspaces();
    } catch (error) {
      console.error('Error creating workspace:', error);
      toast.error('Failed to create workspace');
    }
  };

  const navItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'sections', icon: Grid, label: 'Sections' },
    { id: 'tasks', icon: CheckSquare, label: 'Command Center' },
    { id: 'vault', icon: FolderOpen, label: 'Document Vault' },
    { id: 'kb', icon: BookOpen, label: 'Knowledge Base' },
    { id: 'profile', icon: UserCircle, label: 'Profile' },
  ];

  return (
    <motion.div 
      initial={false}
      animate={{ 
        x: isOpen ? 0 : -320,
        opacity: isOpen ? 1 : 0
      }}
      transition={{ type: 'spring', damping: 25, stiffness: 120 }}
      className="fixed left-6 top-6 bottom-6 w-72 glass rounded-[2.5rem] flex flex-col z-50 overflow-hidden"
    >
      <div className="p-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <span className="text-white font-bold text-2xl">A</span>
          </div>
          <div>
            <h1 className="font-bold text-xl tracking-tight">AxonOS</h1>
            <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest">v1.0.5 Pro</p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setIsOpen(false)}
          className="rounded-2xl w-10 h-10 hover:bg-emerald-500/10 hover:text-emerald-500"
        >
          <ChevronLeft className="w-5 h-5" />
        </Button>
      </div>

      <div className="px-6 mb-8">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
          <input 
            type="text" 
            placeholder="Search..." 
            className="w-full bg-slate-200/30 dark:bg-slate-800/30 border-none rounded-2xl py-3 pl-12 pr-4 text-sm focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none"
          />
        </div>
      </div>

      <ScrollArea className="flex-1 px-6">
        <div className="space-y-2">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] px-3 mb-4">Main Menu</p>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 group relative",
                activeTab === item.id 
                  ? "bg-emerald-500 text-white shadow-xl shadow-emerald-500/20" 
                  : "text-slate-500 hover:bg-slate-200/50 dark:hover:bg-slate-800/50"
              )}
            >
              <item.icon className={cn("w-5 h-5 transition-transform duration-300 group-hover:scale-110", activeTab === item.id ? "text-white" : "text-slate-400 group-hover:text-emerald-500")} />
              <span className="font-bold text-sm tracking-tight">{item.label}</span>
              {activeTab === item.id && (
                <motion.div layoutId="active-nav-indicator" className="ml-auto">
                  <ChevronRight className="w-4 h-4 opacity-70" />
                </motion.div>
              )}
            </button>
          ))}
        </div>

        <div className="my-10 h-[1px] bg-slate-200/50 dark:bg-slate-800/50 mx-2" />

        <div className="space-y-2">
          <div className="flex items-center justify-between px-3 mb-4">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Workspaces</p>
            <Dialog open={isCreating} onOpenChange={setIsCreating}>
              <DialogTrigger render={<Button variant="ghost" size="icon" className="h-6 w-6 rounded-full hover:bg-emerald-500/10 hover:text-emerald-500" />}>
                <Plus className="w-4 h-4" />
              </DialogTrigger>
              <DialogContent className="rounded-[3rem] glass border-none p-10 max-w-md">
                <DialogHeader>
                  <DialogTitle className="text-3xl font-bold tracking-tight">New Workspace</DialogTitle>
                </DialogHeader>
                <div className="space-y-8 py-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Workspace Name</label>
                    <Input 
                      value={newWsName} 
                      onChange={(e) => setNewWsName(e.target.value)}
                      placeholder="e.g. Design, Engineering, Marketing" 
                      className="clay-input h-14"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Accent Color</label>
                    <div className="flex flex-wrap gap-4">
                      {COLORS.map(color => (
                        <button
                          key={color}
                          onClick={() => setNewWsColor(color)}
                          className={cn(
                            "w-10 h-10 rounded-2xl transition-all duration-300 relative",
                            newWsColor === color ? "scale-110 shadow-lg" : "hover:scale-105 opacity-60"
                          )}
                          style={{ backgroundColor: color }}
                        >
                          {newWsColor === color && (
                            <motion.div 
                              layoutId="color-check"
                              className="absolute inset-0 border-4 border-white/40 rounded-2xl"
                            />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button 
                    onClick={handleCreateWorkspace}
                    className="clay-btn w-full h-14 text-lg"
                  >
                    Create Workspace
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          
          <div className="space-y-1">
            {workspaces.map((ws) => (
              <button
                key={ws.id}
                onClick={() => setActiveWorkspace(ws)}
                className={cn(
                  "w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 group",
                  activeWorkspace?.id === ws.id 
                    ? "bg-white dark:bg-slate-800 shadow-md" 
                    : "text-slate-500 hover:bg-slate-200/30 dark:hover:bg-slate-800/30"
                )}
              >
                <div 
                  className="w-3 h-3 rounded-full shadow-[0_0_10px_rgba(0,0,0,0.1)]" 
                  style={{ backgroundColor: ws.color }} 
                />
                <span className="font-bold text-sm truncate tracking-tight">{ws.name}</span>
              </button>
            ))}
          </div>

          {workspaces.length === 0 && (
            <div className="px-4 py-8 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2rem] mt-4">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">No Workspaces</p>
              <Button variant="link" size="sm" className="text-emerald-500 font-bold h-auto p-0 text-xs">Initialize First</Button>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-6 mt-auto">
        <div 
          onClick={() => setActiveTab('profile')}
          className={cn(
            "clay p-5 rounded-[2rem] flex items-center gap-4 group cursor-pointer hover:scale-[1.02] transition-transform",
            activeTab === 'profile' && "ring-2 ring-emerald-500/50"
          )}
        >
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800 border-2 border-white dark:border-slate-600 shadow-sm overflow-hidden">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-500 font-bold">
                {profile?.full_name?.charAt(0) || 'U'}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold truncate tracking-tight">{profile?.full_name || 'User'}</p>
            <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest">{profile?.current_role || 'Pro Interface'}</p>
          </div>
          <Button variant="ghost" size="icon" className="h-10 w-10 rounded-2xl hover:bg-emerald-500/10 hover:text-emerald-500">
            <Settings className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
