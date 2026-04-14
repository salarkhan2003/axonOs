import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { supabase, Note } from '@/lib/supabase';
import { useWorkspaces } from '@/context/WorkspaceContext';
import { 
  Book, 
  Plus, 
  Search, 
  Edit3, 
  Eye, 
  Trash2, 
  MoreVertical,
  ChevronRight,
  FileText,
  Clock,
  Tag
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export function KnowledgeBase() {
  const { activeWorkspace } = useWorkspaces();
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeNote, setActiveNote] = useState<Note | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');

  const handleSave = async () => {
    if (!activeWorkspace) return;

    try {
      if (activeNote) {
        const { data, error } = await supabase
          .from('notes')
          .update({ title: editTitle, content: editContent, updated_at: new Date().toISOString() })
          .eq('id', activeNote.id)
          .select()
          .single();

        if (error) throw error;
        setNotes(prev => prev.map(n => n.id === data.id ? data : n));
        setActiveNote(data);
        toast.success('Note saved');
      } else {
        const { data, error } = await supabase
          .from('notes')
          .insert({
            title: editTitle,
            content: editContent,
            workspace_id: activeWorkspace.id,
            user_id: (await supabase.auth.getUser()).data.user?.id
          })
          .select()
          .single();

        if (error) throw error;
        setNotes(prev => [data, ...prev]);
        setActiveNote(data);
        toast.success('Note created');
      }
      setIsEditing(false);
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Failed to save note');
    }
  };

  const createNewNote = () => {
    setActiveNote(null);
    setEditTitle('Untitled Note');
    setEditContent('');
    setIsEditing(true);
  };

  return (
    <div className="h-full flex overflow-hidden">
      {/* Sidebar */}
      <div className="w-96 border-r border-slate-200 dark:border-slate-800 flex flex-col bg-slate-50/30 dark:bg-slate-900/30 backdrop-blur-xl">
        <div className="p-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight">Knowledge</h2>
            <Button onClick={createNewNote} size="icon" className="clay-btn h-10 w-10">
              <Plus className="w-5 h-5" />
            </Button>
          </div>
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
            <input 
              placeholder="Search notes..." 
              className="w-full bg-white dark:bg-slate-800 border-none rounded-2xl py-3 pl-12 pr-4 text-sm shadow-sm focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none"
            />
          </div>
        </div>

        <ScrollArea className="flex-1 px-6">
          <div className="space-y-4 pb-8">
            {notes.map((note) => (
              <button
                key={note.id}
                onClick={() => {
                  setActiveNote(note);
                  setIsEditing(false);
                  setEditTitle(note.title);
                  setEditContent(note.content || '');
                }}
                className={cn(
                  "w-full text-left p-5 rounded-[2rem] transition-all duration-300 group relative",
                  activeNote?.id === note.id 
                    ? "clay bg-white dark:bg-slate-800 scale-[1.02]" 
                    : "hover:bg-white/50 dark:hover:bg-slate-800/50"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <h4 className="font-bold text-base truncate flex-1 tracking-tight">{note.title}</h4>
                  <ChevronRight className={cn("w-4 h-4 transition-transform duration-300", activeNote?.id === note.id ? "rotate-90 text-emerald-500" : "text-slate-300")} />
                </div>
                <p className="text-xs text-slate-500 line-clamp-1 mt-1.5 font-medium leading-relaxed">
                  {note.content || 'No content...'}
                </p>
                <div className="flex items-center gap-2 mt-4 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                  <Clock className="w-3 h-3" />
                  {new Date(note.updated_at).toLocaleDateString()}
                </div>
              </button>
            ))}

            {notes.length === 0 && (
              <div className="text-center py-20">
                <div className="w-16 h-16 rounded-[1.5rem] bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4 shadow-inner">
                  <Book className="w-8 h-8 text-slate-300" />
                </div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No notes found</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Content Area */}
      <div className="flex-1 flex flex-col bg-white dark:bg-slate-950">
        <AnimatePresence mode="wait">
          {activeNote || isEditing ? (
            <motion.div 
              key={activeNote?.id || 'new'}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex-1 flex flex-col h-full"
            >
              <div className="px-12 py-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-6 flex-1">
                  {isEditing ? (
                    <input 
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="text-3xl font-bold border-none bg-transparent focus:ring-0 p-0 h-auto w-full tracking-tight outline-none"
                      placeholder="Note Title"
                    />
                  ) : (
                    <h2 className="text-3xl font-bold tracking-tight">{activeNote?.title}</h2>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  {isEditing ? (
                    <>
                      <Button variant="ghost" onClick={() => setIsEditing(false)} className="rounded-2xl h-12 px-6 font-bold">Cancel</Button>
                      <Button onClick={handleSave} className="clay-btn h-12 px-8">Save Note</Button>
                    </>
                  ) : (
                    <>
                      <Button variant="ghost" size="icon" onClick={() => setIsEditing(true)} className="rounded-2xl w-12 h-12 glass hover:text-emerald-500">
                        <Edit3 className="w-5 h-5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="rounded-2xl w-12 h-12 glass text-red-500 hover:bg-red-500/10">
                        <Trash2 className="w-5 h-5" />
                      </Button>
                    </>
                  )}
                </div>
              </div>

              <div className="flex-1 flex overflow-hidden">
                <div className={cn("flex-1 p-12", isEditing ? "w-1/2" : "w-full max-w-4xl mx-auto")}>
                  {isEditing ? (
                    <textarea 
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="w-full h-full resize-none border-none focus:ring-0 p-0 text-slate-700 dark:text-slate-300 leading-relaxed font-mono text-base bg-transparent outline-none"
                      placeholder="Write in Markdown..."
                    />
                  ) : (
                    <ScrollArea className="h-full">
                      <div className="prose prose-slate dark:prose-invert max-w-none prose-headings:tracking-tight prose-headings:font-bold prose-p:leading-relaxed prose-p:text-slate-600 dark:prose-p:text-slate-400">
                        <ReactMarkdown>{activeNote?.content || ''}</ReactMarkdown>
                      </div>
                    </ScrollArea>
                  )}
                </div>
                
                {isEditing && (
                  <div className="w-1/2 border-l border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20 p-12">
                    <div className="flex items-center gap-2 mb-8 text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em]">
                      <Eye className="w-4 h-4" />
                      Live Preview
                    </div>
                    <ScrollArea className="h-full">
                      <div className="prose prose-slate dark:prose-invert max-w-none prose-headings:tracking-tight prose-headings:font-bold prose-p:leading-relaxed">
                        <ReactMarkdown>{editContent}</ReactMarkdown>
                      </div>
                    </ScrollArea>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="clay p-16 rounded-[4rem] max-w-lg space-y-8"
              >
                <div className="w-28 h-28 rounded-[2.5rem] bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto shadow-inner">
                  <Book className="w-14 h-14 text-slate-300" />
                </div>
                <div className="space-y-3">
                  <h3 className="text-3xl font-bold tracking-tight">Your Knowledge Base</h3>
                  <p className="text-slate-500 font-medium leading-relaxed">
                    Create technical documentation, meeting notes, or personal thoughts using Markdown.
                  </p>
                </div>
                <Button onClick={createNewNote} className="clay-btn h-14 px-10 text-lg">
                  <Plus className="w-6 h-6 mr-2" />
                  Create First Note
                </Button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
