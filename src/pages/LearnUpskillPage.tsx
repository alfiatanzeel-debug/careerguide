import React, { useMemo, useState } from 'react';
import { BookOpen, Bookmark, Check, Minus, Plus, Search, X } from 'lucide-react';
import { COURSES_DATA } from '../data/sampleData';
import { useCareer } from '../context/CareerContext';
import { Course } from '../types';

const COURSE_CATEGORIES = ['All', 'Engineering', 'Design', 'Data & AI', 'Product', 'Career Prep'] as const;
const DIFFICULTIES = ['All Levels', 'Beginner', 'Intermediate', 'Advanced'] as const;

export const LearnUpskillPage: React.FC = () => {
  const {
    state,
    toggleCourseBookmark,
    enrollCourse,
    updateCourseProgress,
    toggleLessonComplete,
    saveCourseQuizScore,
  } = useCareer();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<(typeof COURSE_CATEGORIES)[number]>('All');
  const [difficulty, setDifficulty] = useState<(typeof DIFFICULTIES)[number]>('All Levels');
  const [viewFilter, setViewFilter] = useState<
    'all' | 'recommended' | 'enrolled' | 'completed' | 'bookmarked'
  >('all');

  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const enrolledList = Object.values(state.courseProgress).filter((c) => c.enrolled);
  const completedCount = enrolledList.filter((c) => c.progressPercent === 100).length;
  const bookmarkedCount = Object.values(state.courseProgress).filter((c) => c.bookmarked).length;

  const filteredCourses = useMemo(() => {
    return COURSES_DATA.filter((course) => {
      const progress = state.courseProgress[course.id];
      if (
        viewFilter === 'recommended' &&
        !course.relevantCareerIds.includes(state.profile.targetCareerId)
      ) {
        return false;
      }
      if (viewFilter === 'enrolled' && !progress?.enrolled) return false;
      if (viewFilter === 'completed' && progress?.progressPercent !== 100) return false;
      if (viewFilter === 'bookmarked' && !progress?.bookmarked) return false;
      if (category !== 'All' && course.category !== category) return false;
      if (difficulty !== 'All Levels' && course.level !== difficulty) return false;

      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        course.title.toLowerCase().includes(q) ||
        course.provider.toLowerCase().includes(q) ||
        course.skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [
    state.courseProgress,
    state.profile.targetCareerId,
    viewFilter,
    category,
    difficulty,
    search,
  ]);

  const openCourseDetails = (course: Course) => {
    setActiveCourse(course);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const handleSubmitQuiz = () => {
    if (!activeCourse) return;
    const total = activeCourse.quiz.length;
    const correct = activeCourse.quiz.filter(
      (q) => quizAnswers[q.id] === q.correctIndex
    ).length;
    const scorePct = total > 0 ? Math.round((correct / total) * 100) : 100;
    setQuizSubmitted(true);
    saveCourseQuizScore(activeCourse.id, scorePct);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#1E293B] sm:text-3xl">
          Learn & Upskill
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Browse demo courses, complete interactive lessons, and test your knowledge with quick
          quizzes.
        </p>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium text-[#64748B]">Active Enrollments</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#1E293B] tabular-nums">
            {enrolledList.length}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium text-[#64748B]">Completed Courses</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#16A34A] tabular-nums">
            {completedCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium text-[#64748B]">Bookmarked Tracks</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#1E293B] tabular-nums">
            {bookmarkedCount}
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white p-1">
          {[
            { id: 'all', label: 'All Courses' },
            { id: 'recommended', label: 'Recommended' },
            { id: 'enrolled', label: 'Enrolled' },
            { id: 'completed', label: `Completed (${completedCount})` },
            { id: 'bookmarked', label: 'Bookmarked' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setViewFilter(tab.id as typeof viewFilter)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                viewFilter === tab.id
                  ? 'bg-[#4F46E5] text-white'
                  : 'text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses or skills..."
              className="w-full rounded-lg border border-[#E2E8F0] bg-white py-2 pl-9 pr-3 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5]"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as (typeof COURSE_CATEGORIES)[number])}
            aria-label="Course category"
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#1E293B] outline-none focus:border-[#4F46E5]"
          >
            {COURSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as (typeof DIFFICULTIES)[number])}
            aria-label="Course difficulty"
            className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#1E293B] outline-none focus:border-[#4F46E5]"
          >
            {DIFFICULTIES.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Course Grid */}
      {filteredCourses.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center">
          <p className="text-sm text-[#64748B]">No courses match your current filters.</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('All');
              setDifficulty('All Levels');
              setViewFilter('all');
            }}
            className="mt-3 text-sm font-medium text-[#4F46E5] hover:text-[#4338CA]"
          >
            Show all courses
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredCourses.map((course) => {
            const prog = state.courseProgress[course.id];
            const isBookmarked = Boolean(prog?.bookmarked);
            const isEnrolled = Boolean(prog?.enrolled);
            const completedMods = prog?.completedModules || 0;
            const percent = prog?.progressPercent || 0;
            const isRecommended = course.relevantCareerIds.includes(state.profile.targetCareerId);

            return (
              <div
                key={course.id}
                className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs text-[#64748B]">
                      {course.category} · {course.level} ·{' '}
                      <span className="font-mono tabular-nums">{course.durationHours}h</span>
                      {isRecommended && (
                        <span className="ml-2 font-medium text-[#4F46E5]">· Recommended</span>
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => toggleCourseBookmark(course.id)}
                      aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark course'}
                      className={`rounded-lg p-1.5 transition-colors ${
                        isBookmarked
                          ? 'bg-[#EFF6FF] text-[#4F46E5]'
                          : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B]'
                      }`}
                    >
                      <Bookmark className="h-4 w-4" fill={isBookmarked ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <h2 className="mt-2 font-display text-lg font-bold text-[#1E293B]">
                    {course.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#64748B]">
                    {course.provider} · Demo Course
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
                    {course.description}
                  </p>

                  <p className="mt-3 text-xs text-[#64748B]">
                    <span className="font-medium text-[#1E293B]">Skills: </span>
                    {course.skills.join(' · ')}
                  </p>
                </div>

                <div className="mt-5 border-t border-[#E2E8F0] pt-4 space-y-3">
                  {isEnrolled ? (
                    <div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#1E293B]">
                          Progress:{' '}
                          <span className="font-mono tabular-nums">
                            {completedMods}/{course.lessons.length} lessons ({percent}%)
                          </span>
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateCourseProgress(course.id, completedMods - 1, course.lessons.length)
                            }
                            disabled={completedMods <= 0}
                            aria-label="Decrease completed lessons"
                            className="rounded border border-[#E2E8F0] p-1 text-[#64748B] hover:bg-[#F8FAFC] disabled:opacity-40"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateCourseProgress(course.id, completedMods + 1, course.lessons.length)
                            }
                            disabled={completedMods >= course.lessons.length}
                            aria-label="Increase completed lessons"
                            className="rounded border border-[#E2E8F0] p-1 text-[#64748B] hover:bg-[#F8FAFC] disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EFF6FF]">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            percent === 100 ? 'bg-[#16A34A]' : 'bg-[#4F46E5]'
                          }`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  ) : null}

                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => openCourseDetails(course)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E293B] hover:text-[#4F46E5]"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Lessons & Quick Quiz</span>
                    </button>

                    {!isEnrolled ? (
                      <button
                        type="button"
                        onClick={() => enrollCourse(course.id)}
                        className="rounded-lg bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4338CA] transition-colors"
                      >
                        Enroll Demo Course
                      </button>
                    ) : (
                      <span className="font-mono text-xs text-[#16A34A]">
                        {percent === 100 ? 'Completed' : 'Enrolled'}
                        {prog?.quizScore !== undefined ? ` · Quiz ${prog.quizScore}%` : ''}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Course Details, Lessons Checklist & Mini Quiz Modal */}
      {activeCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
              <div>
                <p className="text-xs font-medium text-[#4F46E5]">
                  {activeCourse.category} · {activeCourse.level} · {activeCourse.durationHours}h
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-[#1E293B]">
                  {activeCourse.title}
                </h2>
                <p className="text-xs text-[#64748B]">{activeCourse.provider}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveCourse(null)}
                aria-label="Close course details"
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F8FAFC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Lessons Checklist */}
            <div className="mt-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-[#1E293B]">
                  Lessons & Learning Resources
                </h3>
                <span className="font-mono text-xs text-[#4F46E5] tabular-nums">
                  {state.courseProgress[activeCourse.id]?.completedLessonIds.length || 0}/
                  {activeCourse.lessons.length} completed
                </span>
              </div>

              <div className="mt-3 space-y-2">
                {activeCourse.lessons.map((lesson) => {
                  const completed =
                    state.courseProgress[activeCourse.id]?.completedLessonIds.includes(lesson.id) ||
                    false;
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() =>
                        toggleLessonComplete(
                          activeCourse.id,
                          lesson.id,
                          activeCourse.lessons.length
                        )
                      }
                      className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors ${
                        completed
                          ? 'border-[#16A34A]/30 bg-emerald-50/40'
                          : 'border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                          completed
                            ? 'border-[#16A34A] bg-[#16A34A] text-white'
                            : 'border-[#CBD5E1] bg-white text-transparent'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <p
                            className={`text-sm font-medium ${
                              completed ? 'line-through text-[#64748B]' : 'text-[#1E293B]'
                            }`}
                          >
                            {lesson.title}
                          </p>
                          <span className="font-mono text-xs text-[#64748B] shrink-0">
                            {lesson.duration}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#64748B]">{lesson.resourceNote}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Short Interactive Quiz */}
            <div className="mt-6 border-t border-[#E2E8F0] pt-5">
              <h3 className="font-display text-sm font-bold text-[#1E293B]">
                Quick Knowledge Check
              </h3>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Select an answer for each question to receive instant feedback.
              </p>

              <div className="mt-4 space-y-4">
                {activeCourse.quiz.map((q, qIdx) => {
                  const chosen = quizAnswers[q.id];
                  const isCorrect = chosen === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2.5"
                    >
                      <p className="text-sm font-medium text-[#1E293B]">
                        {qIdx + 1}. {q.question}
                      </p>
                      <div className="space-y-1.5">
                        {q.options.map((opt, optIdx) => (
                          <label
                            key={opt}
                            className="flex cursor-pointer items-start gap-2.5 rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#1E293B] hover:border-[#4F46E5]/50"
                          >
                            <input
                              type="radio"
                              name={`quiz-${q.id}`}
                              checked={chosen === optIdx}
                              onChange={() =>
                                setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                              }
                              className="mt-0.5 accent-[#4F46E5]"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>

                      {quizSubmitted && (
                        <div
                          className={`rounded-md px-3 py-2 text-xs ${
                            isCorrect
                              ? 'bg-emerald-50 text-[#16A34A] border border-[#16A34A]/25'
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}
                        >
                          <span className="font-semibold">
                            {isCorrect ? 'Correct: ' : 'Review: '}
                          </span>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleSubmitQuiz}
                  className="rounded-lg bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4338CA]"
                >
                  Check Quiz Answers
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCourse(null)}
                  className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-xs font-medium text-[#64748B] hover:text-[#1E293B]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
