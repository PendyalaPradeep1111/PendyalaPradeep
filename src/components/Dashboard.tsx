import { useState, useEffect } from 'react';
import { Trophy, Target, Clock, TrendingUp, LogOut, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, LessonCategory, Lesson, UserLessonProgress } from '../lib/supabase';
import { LessonList } from './LessonList';
import { LessonDetail } from './LessonDetail';
import { PracticeLog } from './PracticeLog';

type View = 'dashboard' | 'lessons' | 'practice' | 'profile';

export function Dashboard() {
  const { user, profile, signOut } = useAuth();
  const [view, setView] = useState<View>('dashboard');
  const [categories, setCategories] = useState<LessonCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<LessonCategory | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [progress, setProgress] = useState<UserLessonProgress[]>([]);
  const [stats, setStats] = useState({
    completedLessons: 0,
    totalHours: 0,
    currentStreak: 7,
  });

  useEffect(() => {
    loadCategories();
    loadProgress();
  }, []);

  const loadCategories = async () => {
    const { data } = await supabase
      .from('lesson_categories')
      .select('*')
      .order('order_index');

    if (data) setCategories(data);
  };

  const loadProgress = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('user_lesson_progress')
      .select('*')
      .eq('user_id', user.id);

    if (data) {
      setProgress(data);
      const completed = data.filter(p => p.status === 'completed').length;
      setStats(prev => ({ ...prev, completedLessons: completed }));
    }
  };

  const handleCategorySelect = (category: LessonCategory) => {
    setSelectedCategory(category);
    setView('lessons');
  };

  const handleLessonSelect = (lesson: Lesson) => {
    setSelectedLesson(lesson);
  };

  const handleBackToCategories = () => {
    setSelectedCategory(null);
    setSelectedLesson(null);
    setView('dashboard');
  };

  const handleBackToLessons = () => {
    setSelectedLesson(null);
  };

  if (selectedLesson) {
    return (
      <LessonDetail
        lesson={selectedLesson}
        onBack={handleBackToLessons}
        onComplete={loadProgress}
      />
    );
  }

  if (view === 'lessons' && selectedCategory) {
    return (
      <LessonList
        category={selectedCategory}
        onBack={handleBackToCategories}
        onSelectLesson={handleLessonSelect}
        progress={progress}
      />
    );
  }

  if (view === 'practice') {
    return <PracticeLog onBack={() => setView('dashboard')} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🚗</span>
              <h1 className="text-xl font-bold text-gray-900">Bolt AI</h1>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 rounded-lg">
                <Trophy className="text-blue-600" size={20} />
                <span className="font-semibold text-blue-900">{profile?.total_points || 0} pts</span>
              </div>

              <button
                onClick={() => signOut()}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                <LogOut size={18} />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {profile?.full_name || 'Driver'}! 👋
          </h2>
          <p className="text-gray-600 text-lg">Ready to boost your driving skills today?</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <Target className="text-green-600" size={24} />
              <span className="text-sm font-medium text-gray-500">Completed</span>
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.completedLessons}</p>
            <p className="text-sm text-gray-600 mt-1">Lessons finished</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <Clock className="text-blue-600" size={24} />
              <span className="text-sm font-medium text-gray-500">Practice Time</span>
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.totalHours}h</p>
            <p className="text-sm text-gray-600 mt-1">Total hours logged</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="text-orange-600" size={24} />
              <span className="text-sm font-medium text-gray-500">Streak</span>
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.currentStreak}</p>
            <p className="text-sm text-gray-600 mt-1">Day streak</p>
          </div>
        </div>

        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-2xl font-bold text-gray-900">Learning Paths</h3>
          <button
            onClick={() => setView('practice')}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
          >
            Log Practice Session
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => {
            const categoryProgress = progress.filter(p =>
              categories.find(c => c.id === category.id)
            );
            const completed = categoryProgress.filter(p => p.status === 'completed').length;

            return (
              <button
                key={category.id}
                onClick={() => handleCategorySelect(category)}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md hover:border-blue-300 transition text-left group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition">
                    <span className="text-2xl">{getCategoryEmoji(category.icon)}</span>
                  </div>
                  {completed > 0 && (
                    <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                      {completed} completed
                    </span>
                  )}
                </div>

                <h4 className="text-lg font-bold text-gray-900 mb-2">{category.name}</h4>
                <p className="text-gray-600 text-sm leading-relaxed">{category.description}</p>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
}

function getCategoryEmoji(icon: string): string {
  const emojiMap: Record<string, string> = {
    'parking': '🅿️',
    'highway': '🛣️',
    'city': '🏙️',
    'weather': '🌧️',
    'emergency': '🚨',
    'basics': '📚',
  };
  return emojiMap[icon] || '🚗';
}
