import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  driving_level: 'beginner' | 'intermediate' | 'advanced';
  total_points: number;
  created_at: string;
  updated_at: string;
};

export type LessonCategory = {
  id: string;
  name: string;
  description: string;
  icon: string;
  order_index: number;
  created_at: string;
};

export type Lesson = {
  id: string;
  category_id: string;
  title: string;
  description: string;
  content: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimated_minutes: number;
  points: number;
  order_index: number;
  created_at: string;
};

export type UserLessonProgress = {
  id: string;
  user_id: string;
  lesson_id: string;
  status: 'not_started' | 'in_progress' | 'completed';
  score: number;
  completed_at: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
};

export type PracticeSession = {
  id: string;
  user_id: string;
  lesson_id: string | null;
  duration_minutes: number;
  skills_practiced: string[];
  feedback: string;
  rating: number;
  created_at: string;
};
