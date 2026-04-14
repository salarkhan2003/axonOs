import React, { useState } from 'react';
import { 
  Plus, 
  CheckSquare, 
  FolderOpen, 
  BookOpen, 
  Zap,
  Sparkles,
  X,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface QuickActionProps {
  isOpen: boolean;
  onClose: () => void;
  setActiveTab: (tab: string) => void;
}

export function QuickAction({ isOpen, onClose, setActiveTab }: QuickActionProps) {
  const actions = [
    { id: 'tasks', icon: CheckSquare, label: 'New Task', description: 'Add a task to your current sprint.', color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { id: 'vault', icon: FolderOpen, label: 'Upload File', description: 'Securely store a new document.', color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { id: 'kb', icon: BookOpen, label: 'Write Note', description: 'Capture a new piece of knowledge.', color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { id: 'dashboard', icon: Zap, label: 'System Check', description: 'Run a diagnostic on your ecosystem.', color: 'text-amber-500', bg: 'bg-amber-500/10' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-md z-[100]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl z-[101] p-6"
          >
            <div className="clay p-10 rounded-[3.5rem] space-y-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={onClose}
                  className="rounded-2xl w-10 h-10 hover:bg-red-500/10 hover:text-red-500"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-emerald-500" />
                  </div>
                  <h2 className="text-3xl font-bold tracking-tight">Quick Action</h2>
                </div>
                <p className="text-slate-500 font-medium ml-1">What would you like to initialize today?</p>
              </div>

              <div className="relative group">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                <input 
                  type="text" 
                  placeholder="Search actions or commands..." 
                  className="clay-input pl-14 h-16 text-lg"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {actions.map((action) => (
                  <motion.div
                    key={action.id}
                    whileHover={{ scale: 1.02, y: -5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setActiveTab(action.id);
                      onClose();
                    }}
                    className="clay p-6 rounded-[2rem] flex items-center gap-5 cursor-pointer group"
                  >
                    <div className={cn("w-14 h-14 rounded-[1.25rem] flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform", action.bg)}>
                      <action.icon className={cn("w-7 h-7", action.color)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-base truncate">{action.label}</h4>
                      <p className="text-xs text-slate-400 font-medium line-clamp-1">{action.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="pt-4 text-center">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em]">
                  Press <kbd className="bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg text-slate-600">⌘</kbd> + <kbd className="bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg text-slate-600">K</kbd> to trigger from anywhere
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
