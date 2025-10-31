/*
  # Driving Coach Application Schema

  ## Overview
  This migration creates the complete database structure for a driving coach application
  that helps users track their driving progress, complete lessons, and improve their skills.

  ## New Tables

  ### 1. `profiles`
  User profile information extending Supabase auth
  - `id` (uuid, primary key) - Links to auth.users
  - `email` (text) - User email
  - `full_name` (text) - User's full name
  - `driving_level` (text) - beginner, intermediate, advanced
  - `total_points` (integer) - Achievement points earned
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last profile update

  ### 2. `lesson_categories`
  Main categories for driving lessons
  - `id` (uuid, primary key)
  - `name` (text) - Category name (e.g., "Parking", "Highway Driving")
  - `description` (text) - Category description
  - `icon` (text) - Icon identifier
  - `order_index` (integer) - Display order
  - `created_at` (timestamptz)

  ### 3. `lessons`
  Individual driving lessons within categories
  - `id` (uuid, primary key)
  - `category_id` (uuid, foreign key)
  - `title` (text) - Lesson title
  - `description` (text) - Lesson overview
  - `content` (text) - Detailed lesson content
  - `difficulty` (text) - beginner, intermediate, advanced
  - `estimated_minutes` (integer) - Time to complete
  - `points` (integer) - Points awarded on completion
  - `order_index` (integer) - Order within category
  - `created_at` (timestamptz)

  ### 4. `user_lesson_progress`
  Tracks user progress through lessons
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key)
  - `lesson_id` (uuid, foreign key)
  - `status` (text) - not_started, in_progress, completed
  - `score` (integer) - User's score (0-100)
  - `completed_at` (timestamptz) - Completion timestamp
  - `notes` (text) - User's personal notes
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 5. `practice_sessions`
  Records of user practice sessions
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key)
  - `lesson_id` (uuid, foreign key, optional)
  - `duration_minutes` (integer) - Session length
  - `skills_practiced` (text array) - List of skills
  - `feedback` (text) - AI coach feedback
  - `rating` (integer) - Self-assessment (1-5)
  - `created_at` (timestamptz)

  ### 6. `achievements`
  Available achievements users can earn
  - `id` (uuid, primary key)
  - `name` (text) - Achievement name
  - `description` (text) - How to earn it
  - `icon` (text) - Icon identifier
  - `points` (integer) - Points awarded
  - `created_at` (timestamptz)

  ### 7. `user_achievements`
  Tracks which achievements users have earned
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key)
  - `achievement_id` (uuid, foreign key)
  - `earned_at` (timestamptz)

  ## Security
  - RLS enabled on all tables
  - Users can only access their own data
  - Lesson content is readable by all authenticated users
  - Achievement definitions are public

  ## Notes
  1. All timestamps use timestamptz for timezone awareness
  2. Default values prevent null-related issues
  3. Foreign keys ensure referential integrity
  4. Indexes added for performance on common queries
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text DEFAULT '',
  driving_level text DEFAULT 'beginner' CHECK (driving_level IN ('beginner', 'intermediate', 'advanced')),
  total_points integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create lesson_categories table
CREATE TABLE IF NOT EXISTS lesson_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  icon text DEFAULT 'book',
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE lesson_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view lesson categories"
  ON lesson_categories FOR SELECT
  TO authenticated
  USING (true);

-- Create lessons table
CREATE TABLE IF NOT EXISTS lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES lesson_categories(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text DEFAULT '',
  content text DEFAULT '',
  difficulty text DEFAULT 'beginner' CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  estimated_minutes integer DEFAULT 15,
  points integer DEFAULT 10,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view lessons"
  ON lessons FOR SELECT
  TO authenticated
  USING (true);

-- Create user_lesson_progress table
CREATE TABLE IF NOT EXISTS user_lesson_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  lesson_id uuid REFERENCES lessons(id) ON DELETE CASCADE NOT NULL,
  status text DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed')),
  score integer DEFAULT 0,
  completed_at timestamptz,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, lesson_id)
);

ALTER TABLE user_lesson_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own progress"
  ON user_lesson_progress FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own progress"
  ON user_lesson_progress FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own progress"
  ON user_lesson_progress FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create practice_sessions table
CREATE TABLE IF NOT EXISTS practice_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  lesson_id uuid REFERENCES lessons(id) ON DELETE SET NULL,
  duration_minutes integer DEFAULT 0,
  skills_practiced text[] DEFAULT '{}',
  feedback text DEFAULT '',
  rating integer CHECK (rating >= 1 AND rating <= 5),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE practice_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own practice sessions"
  ON practice_sessions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own practice sessions"
  ON practice_sessions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own practice sessions"
  ON practice_sessions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create achievements table
CREATE TABLE IF NOT EXISTS achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  icon text DEFAULT 'trophy',
  points integer DEFAULT 50,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view achievements"
  ON achievements FOR SELECT
  TO authenticated
  USING (true);

-- Create user_achievements table
CREATE TABLE IF NOT EXISTS user_achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  achievement_id uuid REFERENCES achievements(id) ON DELETE CASCADE NOT NULL,
  earned_at timestamptz DEFAULT now(),
  UNIQUE(user_id, achievement_id)
);

ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own achievements"
  ON user_achievements FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own achievements"
  ON user_achievements FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_lessons_category ON lessons(category_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_user ON user_lesson_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_lesson ON user_lesson_progress(lesson_id);
CREATE INDEX IF NOT EXISTS idx_practice_sessions_user ON practice_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_achievements_user ON user_achievements(user_id);