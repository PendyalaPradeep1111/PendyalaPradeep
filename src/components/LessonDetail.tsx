import { useState, useEffect } from 'react';
import { ArrowLeft, CheckCircle, Star, BookOpen } from 'lucide-react';
import { supabase, Lesson, UserLessonProgress } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

type Props = {
  lesson: Lesson;
  onBack: () => void;
  onComplete: () => void;
};

export function LessonDetail({ lesson, onBack, onComplete }: Props) {
  const { user, profile, updateProfile } = useAuth();
  const [progress, setProgress] = useState<UserLessonProgress | null>(null);
  const [notes, setNotes] = useState('');
  const [selfScore, setSelfScore] = useState(80);
  const [isCompleting, setIsCompleting] = useState(false);

  useEffect(() => {
    loadProgress();
  }, [lesson]);

  const loadProgress = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('user_lesson_progress')
      .select('*')
      .eq('user_id', user.id)
      .eq('lesson_id', lesson.id)
      .maybeSingle();

    if (data) {
      setProgress(data);
      setNotes(data.notes || '');
      if (data.score) setSelfScore(data.score);
    }
  };

  const handleStartLesson = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('user_lesson_progress')
      .upsert({
        user_id: user.id,
        lesson_id: lesson.id,
        status: 'in_progress',
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (data) setProgress(data);
  };

  const handleCompleteLesson = async () => {
    if (!user || !profile) return;

    setIsCompleting(true);

    try {
      const { data } = await supabase
        .from('user_lesson_progress')
        .upsert({
          user_id: user.id,
          lesson_id: lesson.id,
          status: 'completed',
          score: selfScore,
          notes: notes,
          completed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (data) {
        setProgress(data);

        const newPoints = (profile.total_points || 0) + lesson.points;
        await updateProfile({ total_points: newPoints });

        onComplete();
      }
    } catch (error) {
      console.error('Error completing lesson:', error);
    } finally {
      setIsCompleting(false);
    }
  };

  const isCompleted = progress?.status === 'completed';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-700 hover:text-gray-900 mb-6 transition"
        >
          <ArrowLeft size={20} />
          <span className="font-medium">Back to Lessons</span>
        </button>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-12 text-white">
            <div className="flex items-center gap-3 mb-4">
              <BookOpen size={32} />
              <span className="px-3 py-1 bg-white/20 rounded-full text-sm font-medium">
                {lesson.difficulty}
              </span>
            </div>
            <h1 className="text-4xl font-bold mb-3">{lesson.title}</h1>
            <p className="text-blue-100 text-lg">{lesson.description}</p>
            <div className="flex items-center gap-6 mt-6 text-sm">
              <span className="flex items-center gap-2">
                <span>⏱️</span>
                {lesson.estimated_minutes} minutes
              </span>
              <span className="flex items-center gap-2">
                <Star size={16} />
                {lesson.points} points
              </span>
            </div>
          </div>

          <div className="p-8">
            <div className="prose max-w-none mb-8">
              <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
                {lesson.content || getDefaultContent(lesson.title)}
              </div>
            </div>

            {isCompleted ? (
              <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6">
                <div className="flex items-start gap-4">
                  <CheckCircle className="text-green-600 flex-shrink-0" size={32} />
                  <div>
                    <h3 className="text-xl font-bold text-green-900 mb-2">Lesson Completed!</h3>
                    <p className="text-green-700 mb-4">
                      Great job! You've earned {lesson.points} points. Your score: {progress?.score}%
                    </p>
                    {progress?.notes && (
                      <div className="bg-white rounded-lg p-4 border border-green-200">
                        <p className="text-sm font-medium text-gray-700 mb-1">Your Notes:</p>
                        <p className="text-gray-600">{progress.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {progress?.status === 'in_progress' && (
                  <>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        How would you rate your understanding? ({selfScore}%)
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={selfScore}
                        onChange={(e) => setSelfScore(Number(e.target.value))}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                      <div className="flex justify-between text-xs text-gray-500 mt-2">
                        <span>Needs work</span>
                        <span>Confident</span>
                        <span>Mastered</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Personal Notes (optional)
                      </label>
                      <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Jot down key takeaways, questions, or things to practice..."
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                        rows={4}
                      />
                    </div>

                    <button
                      onClick={handleCompleteLesson}
                      disabled={isCompleting}
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-4 px-6 rounded-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <CheckCircle size={20} />
                      {isCompleting ? 'Saving...' : 'Mark as Complete'}
                    </button>
                  </>
                )}

                {!progress && (
                  <button
                    onClick={handleStartLesson}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-lg transition"
                  >
                    Start This Lesson
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function getDefaultContent(title: string): string {
  return `Welcome to "${title}"!

This lesson will help you master essential driving skills with clear, step-by-step guidance.

Key Learning Objectives:
• Understand the fundamental techniques
• Practice safe and confident execution
• Build muscle memory through repetition
• Apply knowledge in real-world scenarios

Remember: Learning to drive is a journey. Take your time, practice regularly, and don't hesitate to review lessons as needed. Every expert driver started exactly where you are now.

Let's get started! 🚗`;
}
