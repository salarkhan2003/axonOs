import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : new Proxy({} as any, {
      get: () => {
        throw new Error(
          'Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment variables.'
        );
      },
    });

export type Profile = {
  id: string;
  full_name: string | null;
  email: string;
  qualification: string | null;
  occupation: string | null;
  current_role: string | null;
  gender: string | null;
  avatar_url: string | null;
  updated_at: string;
};

export type Workspace = {
  id: string;
  name: string;
  icon: string | null;
  color: string;
  user_id: string;
  created_at: string;
};

export type Task = {
  id: string;
  title: string;
  description: string | null;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  workspace_id: string;
  user_id: string;
  due_date: string | null;
  created_at: string;
};

export type Document = {
  id: string;
  name: string;
  file_path: string;
  file_type: string | null;
  size: number | null;
  workspace_id: string;
  user_id: string;
  task_id: string | null;
  created_at: string;
};

export type Note = {
  id: string;
  title: string;
  content: string | null;
  workspace_id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
};
