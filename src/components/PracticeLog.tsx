import { useState, useEffect } from 'react';
import { ArrowLeft, Save, Clock, Star, CheckCircle } from 'lucide-react';
import { supabase, PracticeSession } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

type Props = {
  onBack: () => void;
};

const COMMON_SKILLS = [
  'Parallel Parking',
  'Highway Merging',
  'Lane Changes',
  'Defensive Driving',
  'Night Driving',
  'Weather Conditions',
  'Backing Up',
  'Three-Point Turn',
  'Hill Starts',
  'Roundabouts',
];

export function PracticeLog({ onBack }: Props) {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<PracticeSession[]>([]);
  const [isLogging, setIsLogging] = useState(false);
  const [duration, setDuration] = useState(30);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [customSkill, setCustomSkill] = useState('');
  const [feedback, setFeedback] = useState('');
  const [rating, setRating] = useState(3);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('practice_sessions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10);

    if (data) setSessions(data);
  };

  const toggleSkill = (skill: string) => {
    setSelectedSkills(prev =>
      prev.includes(skill)
        ? prev.filter(s => s !== skill)
        : [...prev, skill]
    );
  };

  const addCustomSkill = () => {
    if (customSkill.trim() && !selectedSkills.includes(customSkill.trim())) {
      setSelectedSkills(prev => [...prev, customSkill.trim()]);
      setCustomSkill('');
    }
  };

  const handleSaveSession = async () => {
    if (!user || selectedSkills.length === 0) return;

    try {
      const { data } = await supabase
        .from('practice_sessions')
        .insert({
          user_id: user.id,
          duration_minutes: duration,
          skills_practiced: selectedSkills,
          feedback: getAIFeedback(selectedSkills, rating),
          rating: rating,
        })
        .select()
        .single();

      if (data) {
        setSessions(prev => [data, ...prev]);
        setSaved(true);
        setTimeout(() => {
          setIsLogging(false);
          setSaved(false);
          setSelectedSkills([]);
          setDuration(30);
          setRating(3);
        }, 2000);
      }
    } catch (error) {
      console.error('Error saving session:', error);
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
          <span className="font-medium">Back to Dashboard</span>
        </button>

        <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200 mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Practice Sessions</h1>
          <p className="text-gray-600">Track your progress and get personalized feedback</p>
        </div>

        {!isLogging ? (
          <>
            <button
              onClick={() => setIsLogging(true)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-xl transition mb-8 text-lg"
            >
              + Log New Practice Session
            </button>

            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900">Recent Sessions</h2>
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <Clock className="text-blue-600" size={20} />
                        <span className="font-semibold text-gray-900">
                          {session.duration_minutes} minutes
                        </span>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              size={16}
                              className={i < session.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-gray-500">
                        {new Date(session.created_at).toLocaleDateString('en-US', {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="mb-3">
                    <p className="text-sm font-medium text-gray-700 mb-2">Skills Practiced:</p>
                    <div className="flex flex-wrap gap-2">
                      {session.skills_practiced.map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {session.feedback && (
                    <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                      <p className="text-sm font-medium text-blue-900 mb-1">Coach Feedback:</p>
                      <p className="text-blue-700 text-sm leading-relaxed">{session.feedback}</p>
                    </div>
                  )}
                </div>
              ))}

              {sessions.length === 0 && (
                <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-200">
                  <p className="text-gray-500">No practice sessions logged yet. Start tracking your progress!</p>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200">
            {saved ? (
              <div className="text-center py-12">
                <CheckCircle className="text-green-600 mx-auto mb-4" size={64} />
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Session Saved!</h3>
                <p className="text-gray-600">Great work! Keep up the momentum.</p>
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Log Practice Session</h2>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Duration: {duration} minutes
                    </label>
                    <input
                      type="range"
                      min="15"
                      max="120"
                      step="15"
                      value={duration}
                      onChange={(e) => setDuration(Number(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Skills Practiced
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
                      {COMMON_SKILLS.map((skill) => (
                        <button
                          key={skill}
                          onClick={() => toggleSkill(skill)}
                          className={`px-4 py-2 rounded-lg border-2 transition font-medium text-sm ${
                            selectedSkills.includes(skill)
                              ? 'border-blue-600 bg-blue-50 text-blue-700'
                              : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                          }`}
                        >
                          {skill}
                        </button>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={customSkill}
                        onChange={(e) => setCustomSkill(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && addCustomSkill()}
                        placeholder="Add custom skill..."
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <button
                        onClick={addCustomSkill}
                        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      How did it go?
                    </label>
                    <div className="flex items-center gap-2">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setRating(i + 1)}
                          className="transition hover:scale-110"
                        >
                          <Star
                            size={32}
                            className={i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setIsLogging(false)}
                      className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveSession}
                      disabled={selectedSkills.length === 0}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Save size={20} />
                      Save Session
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function getAIFeedback(skills: string[], rating: number): string {
  const encouragement = [
    "You're building great habits! Keep practicing these skills regularly.",
    "Excellent work! Consistency is key to becoming a confident driver.",
    "Nice progress! Every practice session makes you a safer driver.",
    "Keep it up! You're developing the muscle memory needed for confident driving.",
  ];

  const tips = [
    "Remember to check your mirrors frequently and maintain proper following distance.",
    "Focus on smooth, predictable movements. Other drivers appreciate consistency.",
    "Practice in different conditions when you can - variety builds adaptability.",
    "Don't forget to review the fundamentals regularly, even as you advance.",
  ];

  let feedback = encouragement[Math.floor(Math.random() * encouragement.length)];

  if (rating >= 4) {
    feedback += " You're doing fantastic! Your confidence is growing.";
  } else if (rating === 3) {
    feedback += " You're making steady progress. Some skills take more time than others.";
  } else {
    feedback += " Don't be discouraged - challenging sessions help you learn the most.";
  }

  feedback += ` ${tips[Math.floor(Math.random() * tips.length)]}`;

  return feedback;
}
