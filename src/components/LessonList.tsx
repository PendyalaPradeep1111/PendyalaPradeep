import { useState, useEffect } from 'react';
import { ArrowLeft, Clock, Award, CheckCircle2, Circle } from 'lucide-react';
import { supabase, LessonCategory, Lesson, UserLessonProgress } from '../lib/supabase';

type Props = {
  category: LessonCategory;
  onBack: () => void;
  onSelectLesson: (lesson: Lesson) => void;
  progress: UserLessonProgress[];
};

export function LessonList({ category, onBack, onSelectLesson, progress }: Props) {
  const [lessons, setLessons] = useState<Lesson[]>([]);

  useEffect(() => {
    loadLessons();
  }, [category]);

  const loadLessons = async () => {
    const { data } = await supabase
      .from('lessons')
      .select('*')
      .eq('category_id', category.id)
      .order('order_index');

    if (data) setLessons(data);
  };

  const getLessonProgress = (lessonId: string) => {
    return progress.find(p => p.lesson_id === lessonId);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return 'bg-green-100 text-green-700';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-700';
      case 'advanced':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-700 hover:text-gray-900 mb-6 transition"
        >
          <ArrowLeft size={20} />
          <span className="font-medium">Back to Categories</span>
        </button>

        <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200 mb-8">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <span className="text-3xl">{getCategoryEmoji(category.icon)}</span>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{category.name}</h1>
              <p className="text-gray-600 text-lg leading-relaxed">{category.description}</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {lessons.map((lesson) => {
            const lessonProgress = getLessonProgress(lesson.id);
            const isCompleted = lessonProgress?.status === 'completed';
            const isInProgress = lessonProgress?.status === 'in_progress';

            return (
              <button
                key={lesson.id}
                onClick={() => onSelectLesson(lesson)}
                className="w-full bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md hover:border-blue-300 transition text-left group"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 mt-1">
                    {isCompleted ? (
                      <CheckCircle2 className="text-green-600" size={24} />
                    ) : isInProgress ? (
                      <Circle className="text-blue-600 fill-blue-200" size={24} />
                    ) : (
                      <Circle className="text-gray-300" size={24} />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition">
                        {lesson.title}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium flex-shrink-0 ${getDifficultyColor(lesson.difficulty)}`}>
                        {lesson.difficulty}
                      </span>
                    </div>

                    <p className="text-gray-600 mb-4 leading-relaxed">{lesson.description}</p>

                    <div className="flex items-center gap-6 text-sm text-gray-500">
                      <div className="flex items-center gap-2">
                        <Clock size={16} />
                        <span>{lesson.estimated_minutes} min</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Award size={16} />
                        <span>{lesson.points} points</span>
                      </div>
                      {isCompleted && lessonProgress?.score && (
                        <div className="flex items-center gap-2 text-green-600 font-medium">
                          <span>Score: {lessonProgress.score}%</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}

          {lessons.length === 0 && (
            <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-200">
              <p className="text-gray-500 text-lg">No lessons available yet. Check back soon!</p>
            </div>
          )}
        </div>
      </div>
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
