import React, { useState, useEffect } from 'react';
import { supabase, Task } from '@/lib/supabase';
import { useWorkspaces } from '@/context/WorkspaceContext';
import { motion, Reorder } from 'motion/react';
import { 
  Plus, 
  MoreVertical, 
  Calendar, 
  AlertCircle, 
  CheckCircle2, 
  Clock,
  Filter,
  ArrowUpDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const COLUMNS = [
  { id: 'todo', label: 'To Do', icon: Clock, color: 'text-slate-400' },
  { id: 'in_progress', label: 'In Progress', icon: AlertCircle, color: 'text-blue-500' },
  { id: 'done', label: 'Completed', icon: CheckCircle2, color: 'text-emerald-500' },
];

export function CommandCenter() {
  const { activeWorkspace } = useWorkspaces();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (activeWorkspace) {
      fetchTasks();

      // Subscribe to real-time changes
      const subscription = supabase
        .channel(`tasks-${activeWorkspace.id}`)
        .on('postgres_changes', { 
          event: '*', 
          schema: 'public', 
          table: 'tasks',
          filter: `workspace_id=eq.${activeWorkspace.id}`
        }, () => {
          fetchTasks();
        })
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [activeWorkspace]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('workspace_id', activeWorkspace?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTasks(data || []);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const updateTaskStatus = async (taskId: string, newStatus: Task['status']) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ status: newStatus })
        .eq('id', taskId);

      if (error) throw error;
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
      toast.success('Task updated');
    } catch (error) {
      console.error('Error updating task:', error);
      toast.error('Failed to update task');
    }
  };

  const getPriorityColor = (priority: Task['priority']) => {
    switch (priority) {
      case 'urgent': return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'high': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'medium': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'low': return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
    }
  };

  if (!activeWorkspace) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-12 text-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="clay p-12 rounded-[3rem] max-w-sm space-y-6"
        >
          <div className="w-24 h-24 rounded-[2rem] bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto shadow-inner">
            <LayoutDashboard className="w-12 h-12 text-slate-300" />
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-bold tracking-tight">No Workspace</h3>
            <p className="text-slate-500 text-sm font-medium">Select or create a workspace from the sidebar to initialize your command center.</p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="px-12 py-8 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded-full shadow-lg" style={{ backgroundColor: activeWorkspace.color }} />
            <h2 className="text-2xl font-bold tracking-tight">{activeWorkspace.name}</h2>
          </div>
          <div className="flex items-center glass rounded-2xl p-1.5">
            <Button variant="ghost" size="sm" className="rounded-xl h-10 px-6 bg-white dark:bg-slate-800 shadow-sm text-xs font-bold">Kanban</Button>
            <Button variant="ghost" size="sm" className="rounded-xl h-10 px-6 text-xs font-bold text-slate-500 hover:text-emerald-500">List</Button>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" className="rounded-2xl h-12 px-6 glass font-bold hover:scale-105 transition-transform">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
          <Button className="clay-btn h-12 px-6">
            <Plus className="w-4 h-4 mr-2" />
            Add Task
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto px-12 pb-12">
        <div className="flex gap-10 h-full min-w-max">
          {COLUMNS.map((column) => (
            <div key={column.id} className="w-96 flex flex-col gap-6">
              <div className="flex items-center justify-between px-4">
                <div className="flex items-center gap-3">
                  <div className={cn("w-2 h-2 rounded-full", column.color.replace('text-', 'bg-'))} />
                  <h3 className="font-bold text-xs uppercase tracking-[0.2em] text-slate-400">{column.label}</h3>
                  <Badge variant="outline" className="rounded-full h-6 px-2.5 text-[10px] font-bold border-slate-200 dark:border-slate-800">
                    {tasks.filter(t => t.status === column.id).length}
                  </Badge>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl hover:bg-emerald-500/10 hover:text-emerald-500">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </div>

              <ScrollArea className="flex-1 pr-6">
                <div className="space-y-6 pb-6">
                  {tasks
                    .filter(t => t.status === column.id)
                    .map((task) => (
                      <motion.div
                        key={task.id}
                        layoutId={task.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ y: -5 }}
                        className="group"
                      >
                        <div className="clay p-6 rounded-[2rem] space-y-4 cursor-grab active:cursor-grabbing hover:scale-[1.02] transition-all">
                          <div className="flex items-start justify-between">
                            <Badge variant="outline" className={cn("rounded-full text-[10px] font-bold uppercase tracking-widest px-3 py-1", getPriorityColor(task.priority))}>
                              {task.priority}
                            </Badge>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity hover:bg-emerald-500/10 hover:text-emerald-500">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </div>
                          
                          <h4 className="font-bold text-lg leading-tight tracking-tight">{task.title}</h4>
                          
                          {task.description && (
                            <p className="text-sm text-slate-500 line-clamp-2 font-medium leading-relaxed">{task.description}</p>
                          )}

                          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                            <div className="flex items-center gap-2 text-slate-400 font-bold">
                              <Calendar className="w-4 h-4" />
                              <span className="text-[10px] uppercase tracking-widest">
                                {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No date'}
                              </span>
                            </div>
                            <div className="flex -space-x-3">
                              <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-white dark:border-slate-700 shadow-sm" />
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  
                  <button 
                    className="w-full h-16 rounded-[2rem] border-2 border-dashed border-slate-200 dark:border-slate-800 text-slate-400 hover:text-emerald-500 hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all flex items-center justify-center gap-3 group"
                  >
                    <Plus className="w-5 h-5 transition-transform group-hover:rotate-90" />
                    <span className="text-sm font-bold uppercase tracking-widest">Add Task</span>
                  </button>
                </div>
              </ScrollArea>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { LayoutDashboard } from 'lucide-react';
