import React from 'react';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  CheckSquare, 
  FolderOpen, 
  BookOpen, 
  UserCircle,
  Settings,
  Shield,
  Zap,
  Sparkles,
  Search,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SectionsProps {
  setActiveTab: (tab: string) => void;
}

export function Sections({ setActiveTab }: SectionsProps) {
  const sections = [
    { 
      id: 'dashboard', 
      icon: LayoutDashboard, 
      label: 'Dashboard', 
      description: 'Overview of your productivity metrics and recent activities.',
      color: 'bg-blue-500',
      gradient: 'from-blue-400 to-blue-600'
    },
    { 
      id: 'tasks', 
      icon: CheckSquare, 
      label: 'Command Center', 
      description: 'Manage your tasks, sprints, and project timelines.',
      color: 'bg-emerald-500',
      gradient: 'from-emerald-400 to-emerald-600'
    },
    { 
      id: 'vault', 
      icon: FolderOpen, 
      label: 'Document Vault', 
      description: 'Secure storage for all your project assets and documents.',
      color: 'bg-amber-500',
      gradient: 'from-amber-400 to-amber-600'
    },
    { 
      id: 'kb', 
      icon: BookOpen, 
      label: 'Knowledge Base', 
      description: 'Technical documentation and personal notes in Markdown.',
      color: 'bg-purple-500',
      gradient: 'from-purple-400 to-purple-600'
    },
    { 
      id: 'profile', 
      icon: UserCircle, 
      label: 'Profile', 
      description: 'Manage your identity, role, and system preferences.',
      color: 'bg-slate-500',
      gradient: 'from-slate-400 to-slate-600'
    },
  ];

  const systemTools = [
    { icon: Settings, label: 'System Settings' },
    { icon: Shield, label: 'Security & Privacy' },
    { icon: Zap, label: 'Integrations' },
    { icon: Sparkles, label: 'AI Configuration' },
  ];

  return (
    <div className="p-12 max-w-7xl mx-auto space-y-16">
      <header className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-emerald-500" />
          </div>
          <h2 className="text-4xl font-bold tracking-tight">System Sections</h2>
        </div>
        <p className="text-slate-500 font-medium text-lg max-w-2xl">
          Navigate through the core modules of AxonOS. Each section is designed for high-performance productivity.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {sections.map((section, i) => (
          <motion.div
            key={section.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            onClick={() => setActiveTab(section.id)}
            className="clay p-8 rounded-[3rem] group cursor-pointer hover:scale-[1.02] transition-all relative overflow-hidden"
          >
            <div className={cn(
              "absolute top-0 right-0 w-32 h-32 bg-gradient-to-br opacity-[0.03] rounded-bl-[5rem] transition-all group-hover:scale-110",
              section.gradient
            )} />
            
            <div className="space-y-6 relative z-10">
              <div className={cn(
                "w-16 h-16 rounded-[1.5rem] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform",
                section.color
              )}>
                <section.icon className="w-8 h-8 text-white" />
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold tracking-tight">{section.label}</h3>
                  <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" />
                </div>
                <p className="text-slate-500 text-sm font-medium leading-relaxed">
                  {section.description}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="space-y-8">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.3em] px-2">System Utilities</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {systemTools.map((tool) => (
            <div key={tool.label} className="clay p-6 rounded-[2rem] flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer group">
              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center group-hover:text-emerald-500 transition-colors">
                <tool.icon className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold tracking-tight">{tool.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
