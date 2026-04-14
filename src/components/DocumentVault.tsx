import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { supabase, Document } from '@/lib/supabase';
import { useWorkspaces } from '@/context/WorkspaceContext';
import { 
  File, 
  Upload, 
  MoreVertical, 
  Download, 
  Trash2, 
  Link as LinkIcon,
  Search,
  Grid,
  List as ListIcon,
  FileText,
  Image as ImageIcon,
  FileCode,
  Archive
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export function DocumentVault() {
  const { activeWorkspace } = useWorkspaces();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [uploading, setUploading] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (!activeWorkspace) return;

    setUploading(true);
    for (const file of acceptedFiles) {
      try {
        const filePath = `${activeWorkspace.id}/${Date.now()}-${file.name}`;
        
        const { error: uploadError } = await supabase.storage
          .from('vault')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data, error: dbError } = await supabase
          .from('documents')
          .insert({
            name: file.name,
            file_path: filePath,
            file_type: file.type,
            size: file.size,
            workspace_id: activeWorkspace.id,
            user_id: (await supabase.auth.getUser()).data.user?.id
          })
          .select()
          .single();

        if (dbError) throw dbError;

        setDocuments(prev => [data, ...prev]);
        toast.success(`Uploaded ${file.name}`);
      } catch (error) {
        console.error('Upload error:', error);
        toast.error(`Failed to upload ${file.name}`);
      }
    }
    setUploading(false);
  }, [activeWorkspace]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  const getFileIcon = (type: string | null) => {
    if (!type) return File;
    if (type.includes('image')) return ImageIcon;
    if (type.includes('pdf')) return FileText;
    if (type.includes('zip') || type.includes('archive')) return Archive;
    if (type.includes('javascript') || type.includes('typescript') || type.includes('json')) return FileCode;
    return File;
  };

  const formatSize = (bytes: number | null) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="h-full flex flex-col">
      <div className="px-12 py-8 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <h2 className="text-2xl font-bold tracking-tight">Document Vault</h2>
          <div className="relative group w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
            <input 
              placeholder="Search files..." 
              className="w-full bg-slate-200/30 dark:bg-slate-800/30 border-none rounded-2xl py-3 pl-12 pr-4 text-sm focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none"
            />
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center glass rounded-2xl p-1.5">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setViewMode('grid')}
              className={cn("rounded-xl h-10 w-10 p-0", viewMode === 'grid' && "bg-white dark:bg-slate-800 shadow-sm")}
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setViewMode('list')}
              className={cn("rounded-xl h-10 w-10 p-0", viewMode === 'list' && "bg-white dark:bg-slate-800 shadow-sm")}
            >
              <ListIcon className="w-4 h-4" />
            </Button>
          </div>
          <Button className="clay-btn h-12 px-6">
            <Upload className="w-4 h-4 mr-2" />
            Upload
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1 px-12 pb-12">
        <div className="space-y-12">
          {/* Dropzone */}
          <div 
            {...getRootProps()} 
            className={cn(
              "border-2 border-dashed rounded-[3rem] p-16 flex flex-col items-center justify-center transition-all duration-500 cursor-pointer",
              isDragActive ? "border-emerald-500 bg-emerald-500/5 scale-[0.99]" : "border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/20"
            )}
          >
            <input {...getInputProps()} />
            <motion.div 
              whileHover={{ scale: 1.02 }}
              className="flex flex-col items-center justify-center"
            >
              <div className="w-20 h-20 rounded-[2rem] clay flex items-center justify-center mb-6 shadow-inner">
                <Upload className={cn("w-10 h-10 transition-colors duration-500", isDragActive ? "text-emerald-500" : "text-slate-300")} />
              </div>
              <h3 className="text-xl font-bold tracking-tight">Drop files to secure vault</h3>
              <p className="text-sm text-slate-500 mt-2 font-medium">Drag and drop or click to browse files</p>
            </motion.div>
          </div>

          {/* Files Grid */}
          <div className={cn(
            "grid gap-8",
            viewMode === 'grid' ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"
          )}>
            <AnimatePresence>
              {documents.map((doc) => {
                const Icon = getFileIcon(doc.file_type);
                return (
                  <motion.div
                    key={doc.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    whileHover={{ y: -5 }}
                  >
                    <div className="clay p-6 rounded-[2.5rem] space-y-5 group hover:scale-[1.02] transition-all">
                      <div className="flex items-start justify-between">
                        <div className="w-16 h-16 rounded-[1.5rem] bg-slate-100 dark:bg-slate-800 flex items-center justify-center group-hover:bg-emerald-500/10 transition-colors shadow-inner">
                          <Icon className="w-8 h-8 text-slate-400 group-hover:text-emerald-500 transition-colors" />
                        </div>
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity hover:bg-emerald-500/10 hover:text-emerald-500">
                          <MoreVertical className="w-5 h-5" />
                        </Button>
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-bold text-base truncate tracking-tight">{doc.name}</h4>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">
                          {formatSize(doc.size)} • {doc.file_type?.split('/')[1] || 'FILE'}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 pt-2">
                        <Button variant="ghost" className="flex-1 h-12 rounded-2xl glass font-bold text-xs hover:scale-105 transition-transform">
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </Button>
                        <Button variant="ghost" className="h-12 w-12 rounded-2xl glass hover:scale-105 transition-transform flex items-center justify-center">
                          <LinkIcon className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {documents.length === 0 && !uploading && (
            <div className="text-center py-20">
              <div className="w-24 h-24 rounded-[2rem] bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-6 shadow-inner">
                <File className="w-12 h-12 text-slate-300" />
              </div>
              <h4 className="text-xl font-bold tracking-tight">No documents yet</h4>
              <p className="text-sm text-slate-500 font-medium mt-2">Upload files to link them to your projects.</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
