import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authService, courseService } from '../../services';
import {
  Compass, BookOpen, Brain, Award, PenSquare, LayoutDashboard,
  Lock, CheckCircle2, XCircle, Sparkles, ArrowRight, Clock, UserPlus
} from 'lucide-react';

export default function GuestExplore() {
  const { isGuest, isAuthenticated, openGuestUpgradeModal } = useAuth();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [demoMaterials, setDemoMaterials] = useState([]);
  const [demoMcqs, setDemoMcqs] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadExploreData = async () => {
      try {
        setLoading(true);
        const [coursesRes, demoRes] = await Promise.all([
          courseService.getCourses({ limit: 6 }).catch(() => ({ data: { courses: [] } })),
          authService.getGuestDemo().catch(() => ({ data: { demoMaterials: [], demoMcqs: [] } })),
        ]);

        setCourses(coursesRes.data?.courses || []);
        setDemoMaterials(demoRes.data?.demoMaterials || []);
        setDemoMcqs(demoRes.data?.demoMcqs || []);
      } finally {
        setLoading(false);
      }
    };
    loadExploreData();
  }, []);

  const handleSelectMcq = (mcqId, optionIndex) => {
    setSelectedAnswers((prev) => ({ ...prev, [mcqId]: optionIndex }));
  };

  const lockedFeatures = [
    { name: 'AI Tutor', icon: Brain, desc: '24/7 personalized AI doubt solving & saved chats' },
    { name: 'Personal Dashboard', icon: LayoutDashboard, desc: 'Track streaks, mastery & study analytics' },
    { name: 'Official Assignments', icon: PenSquare, desc: 'Submit graded coursework & get feedback' },
    { name: 'Verified Certificates', icon: Award, desc: 'Earn shareable course completion certificates' },
  ];

  return (
    <div className="space-y-8 pb-8">
      {/* Guest Banner */}
      <div className="rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-primary-600 via-indigo-600 to-purple-600 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/20 backdrop-blur-sm mb-3">
              <Compass className="w-3.5 h-3.5" />
              {isGuest ? 'Guest Explorer Mode' : 'Public Learning Hub'}
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold">Explore EduNexa Learning Studio</h1>
            <p className="text-sm sm:text-base text-indigo-100 mt-1.5 max-w-2xl">
              Browse public courses, read curated study guides, and test yourself with demo MCQs — no account required.
            </p>
          </div>
          {!isAuthenticated && (
            <div className="flex flex-wrap gap-2.5 flex-shrink-0">
              <Link
                to="/register"
                className="px-4 py-2.5 rounded-xl bg-white text-primary-700 font-semibold text-sm hover:bg-indigo-50 transition-colors inline-flex items-center gap-2 shadow-md"
              >
                <UserPlus className="w-4 h-4" />
                <span>Create Free Account</span>
              </Link>
              <Link
                to="/login"
                className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm transition-colors"
              >
                Sign In
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Public Courses */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary-600" />
              <span>Publicly Available Courses</span>
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Preview course descriptions and curriculum topics before enrolling.
            </p>
          </div>
          <Link to="/courses" className="text-sm font-semibold text-primary-600 dark:text-primary-400 hover:underline inline-flex items-center gap-1">
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card p-5 animate-pulse h-44 bg-gray-100 dark:bg-gray-800/60" />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="card p-6 text-center text-sm text-gray-500 dark:text-gray-400">
            No public courses published yet. Explore the demo study guides and MCQs below!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {courses.map((course) => (
              <div key={course._id} className="card p-5 flex flex-col justify-between border border-gray-100 dark:border-gray-800 hover:shadow-lg transition-shadow">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 mb-2">
                    {course.category || 'Course'}
                  </span>
                  <h3 className="font-bold text-gray-900 dark:text-white line-clamp-1">{course.title}</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1.5 line-clamp-2">
                    {course.description || 'Explore structured lessons, topics, and practice exercises.'}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/courses/${course._id}`)}
                    className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline"
                  >
                    View Topics
                  </button>
                  <button
                    type="button"
                    onClick={() => openGuestUpgradeModal('Course Enrollment')}
                    className="px-3 py-1.5 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 text-xs font-semibold hover:bg-purple-100 dark:hover:bg-purple-900/50 transition-colors inline-flex items-center gap-1"
                  >
                    <Lock className="w-3 h-3" />
                    <span>Enroll</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Public Demo Learning Materials */}
      <section>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-600" />
          <span>Public Demo Learning Materials</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {demoMaterials.map((item) => (
            <div key={item.id} className="card p-5 border border-gray-100 dark:border-gray-800">
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-2">
                <span className="font-semibold text-purple-600 dark:text-purple-400">{item.category}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {item.readTime}
                </span>
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white text-sm">{item.title}</h3>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-2 leading-relaxed">{item.summary}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Demo MCQs */}
      <section>
        <div className="mb-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Try Demo Practice MCQs</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Test your knowledge instantly. Create an account to save scores and unlock full AI-generated quizzes.
          </p>
        </div>
        <div className="space-y-4">
          {demoMcqs.map((mcq, qIdx) => {
            const chosen = selectedAnswers[mcq.id];
            const isAnswered = chosen !== undefined;
            const isCorrect = chosen === mcq.correctIndex;

            return (
              <div key={mcq.id} className="card p-5 border border-gray-100 dark:border-gray-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-primary-600 dark:text-primary-400">
                    Q{qIdx + 1} · {mcq.topic}
                  </span>
                </div>
                <p className="font-semibold text-gray-900 dark:text-white text-sm mb-3">{mcq.question}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {mcq.options.map((opt, idx) => {
                    let btnClass = 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-800 dark:text-gray-200';
                    if (isAnswered) {
                      if (idx === mcq.correctIndex) {
                        btnClass = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200';
                      } else if (idx === chosen) {
                        btnClass = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200';
                      }
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectMcq(mcq.id, idx)}
                        className={`text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-colors flex items-center justify-between ${btnClass}`}
                      >
                        <span>{opt}</span>
                        {isAnswered && idx === mcq.correctIndex && <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />}
                        {isAnswered && idx === chosen && idx !== mcq.correctIndex && <XCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                {isAnswered && (
                  <p className={`mt-3 text-xs p-2.5 rounded-lg ${isCorrect ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300' : 'bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300'}`}>
                    <strong>{isCorrect ? 'Correct!' : 'Explanation:'}</strong> {mcq.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Locked Member Features */}
      <section>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Unlock Full Platform Features</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {lockedFeatures.map((feat) => (
            <button
              key={feat.name}
              type="button"
              onClick={() => openGuestUpgradeModal(feat.name)}
              className="card p-5 text-left border border-dashed border-purple-300 dark:border-purple-800 hover:border-purple-500 hover:shadow-md transition-all group"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                  <feat.icon className="w-5 h-5" />
                </div>
                <Lock className="w-4 h-4 text-gray-400 group-hover:text-purple-600 transition-colors" />
              </div>
              <h3 className="font-bold text-sm text-gray-900 dark:text-white">{feat.name}</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{feat.desc}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
