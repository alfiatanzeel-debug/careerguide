import React, { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Check, Columns3, Search, X } from 'lucide-react';
import {
  ASSESSMENT_SKILL_KEYS,
  ASSESSMENT_STRENGTHS,
  AVAILABLE_INTERESTS,
  CAREERS_DATA,
} from '../data/sampleData';
import { useCareer } from '../context/CareerContext';
import { AssessmentData, CareerOption, PageId } from '../types';

const CATEGORIES = ['All', 'Engineering', 'Design', 'Data & AI', 'Product', 'Business'] as const;

export const DiscoverCareersPage: React.FC = () => {
  const {
    state,
    toggleInterest,
    setTargetCareer,
    toggleSavedCareer,
    updateAssessment,
    setActivePage,
  } = useCareer();

  const [tab, setTab] = useState<'explore' | 'assessment' | 'saved'>('explore');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [selectedCareer, setSelectedCareer] = useState<CareerOption | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState('');

  const scoredCareers = useMemo(() => {
    return CAREERS_DATA.map((career) => {
      const overlap = career.interestTags.filter((tag) =>
        state.profile.interests.includes(tag)
      ).length;

      // Factor in assessment workStyle & skill ratings
      let assessmentBonus = 0;
      if (state.assessment.completed) {
        if (state.assessment.workStyle === 'Building Systems' && career.category === 'Engineering') {
          assessmentBonus += 8;
        } else if (
          state.assessment.workStyle === 'Designing Experiences' &&
          career.category === 'Design'
        ) {
          assessmentBonus += 8;
        } else if (
          state.assessment.workStyle === 'Analyzing Data' &&
          career.category === 'Data & AI'
        ) {
          assessmentBonus += 8;
        } else if (
          state.assessment.workStyle === 'Leading Strategy' &&
          (career.category === 'Product' || career.category === 'Business')
        ) {
          assessmentBonus += 8;
        }
      }

      const matchPercent = Math.min(
        99,
        Math.round(48 + (overlap / Math.max(1, career.interestTags.length)) * 42 + assessmentBonus)
      );
      return { career, matchPercent };
    }).sort((a, b) => b.matchPercent - a.matchPercent);
  }, [state.profile.interests, state.assessment]);

  const filteredCareers = useMemo(() => {
    return scoredCareers.filter(({ career }) => {
      if (tab === 'saved' && !state.savedCareerIds.includes(career.id)) return false;
      const matchesCat = category === 'All' || career.category === category;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        career.title.toLowerCase().includes(q) ||
        career.summary.toLowerCase().includes(q) ||
        career.coreSkills.some((s) => s.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [scoredCareers, tab, state.savedCareerIds, category, search]);

  const compareList = useMemo(
    () => CAREERS_DATA.filter((c) => compareIds.includes(c.id)),
    [compareIds]
  );

  const toggleCompare = (careerId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(careerId)) return prev.filter((id) => id !== careerId);
      if (prev.length >= 3) return [...prev.slice(1), careerId];
      return [...prev, careerId];
    });
  };

  const handleSelectTarget = (career: CareerOption, addTasks: boolean) => {
    setTargetCareer(career.id, addTasks);
    setFeedbackBanner(
      addTasks
        ? `Target career set to ${career.title} and starter milestones added to your Roadmap.`
        : `Target career updated to ${career.title}.`
    );
    setSelectedCareer(null);
  };

  const toggleStrength = (strength: string) => {
    const exists = state.assessment.strengths.includes(strength);
    const next = exists
      ? state.assessment.strengths.filter((s) => s !== strength)
      : [...state.assessment.strengths, strength];
    updateAssessment({ strengths: next });
  };

  const handleCompleteAssessment = (e: React.FormEvent) => {
    e.preventDefault();
    updateAssessment({ completed: true });
    setFeedbackBanner(
      'Assessment saved! Career recommendations below have been updated based on your answers.'
    );
    setTab('explore');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#1E293B] sm:text-3xl">
            Discover Careers
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Complete the skills & interests assessment, compare career paths side-by-side, and save
            favorites.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {compareIds.length >= 2 && (
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#4338CA] whitespace-nowrap"
            >
              <Columns3 className="h-3.5 w-3.5" />
              <span>Compare Selected ({compareIds.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setActivePage(PageId.Roadmap)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4F46E5] hover:text-[#4338CA] whitespace-nowrap"
          >
            <span>View Active Roadmap</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white p-1 w-fit">
        {[
          { id: 'explore', label: 'Recommendations & Explore' },
          { id: 'assessment', label: 'Interests & Skills Assessment' },
          { id: 'saved', label: `Saved Careers (${state.savedCareerIds.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === item.id ? 'bg-[#4F46E5] text-white' : 'text-[#64748B] hover:text-[#1E293B]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {feedbackBanner && (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-[#4F46E5]/25 bg-[#EFF6FF] px-4 py-3 text-sm text-[#1E293B]">
          <span>{feedbackBanner}</span>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActivePage(PageId.Roadmap)}
              className="font-semibold text-[#4F46E5] hover:text-[#4338CA]"
            >
              Open Roadmap
            </button>
            <button
              type="button"
              onClick={() => setFeedbackBanner('')}
              aria-label="Dismiss notification"
              className="text-[#64748B] hover:text-[#1E293B]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {tab === 'assessment' ? (
        /* Interactive Student Interest & Skills Assessment */
        <form onSubmit={handleCompleteAssessment} className="space-y-6">
          <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#1E293B]">
              1. Which kind of work energizes you most?
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(
                [
                  {
                    value: 'Building Systems',
                    desc: 'Writing code, debugging logic, and shipping reliable software.',
                  },
                  {
                    value: 'Designing Experiences',
                    desc: 'Crafting interfaces, user flows, and visual clarity.',
                  },
                  {
                    value: 'Analyzing Data',
                    desc: 'Exploring patterns, metrics, models, and quantitative evidence.',
                  },
                  {
                    value: 'Leading Strategy',
                    desc: 'Defining priorities, talking with users, and aligning teams.',
                  },
                ] as const
              ).map((opt) => {
                const active = state.assessment.workStyle === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateAssessment({ workStyle: opt.value })}
                    className={`rounded-xl border p-4 text-left transition-colors ${
                      active
                        ? 'border-[#4F46E5] bg-[#EFF6FF]'
                        : 'border-[#E2E8F0] bg-white hover:border-slate-300'
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#1E293B]">{opt.value}</p>
                    <p className="mt-1 text-xs text-[#64748B]">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#1E293B]">
              2. Preferred Team Environment
            </h2>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  'Fast-Paced Startup',
                  'Structured Product Team',
                  'Research & Lab',
                  'Consultative',
                ] as AssessmentData['preferredEnvironment'][]
              ).map((env) => {
                const active = state.assessment.preferredEnvironment === env;
                return (
                  <button
                    key={env}
                    type="button"
                    onClick={() => updateAssessment({ preferredEnvironment: env })}
                    className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#4F46E5] bg-[#EFF6FF] text-[#4F46E5]'
                        : 'border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#1E293B]'
                    }`}
                  >
                    {env}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#1E293B]">
              3. Select Your Core Strengths
            </h2>
            <div className="flex flex-wrap gap-2">
              {ASSESSMENT_STRENGTHS.map((str) => {
                const active = state.assessment.strengths.includes(str);
                return (
                  <button
                    key={str}
                    type="button"
                    onClick={() => toggleStrength(str)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#4F46E5] bg-[#EFF6FF] text-[#4F46E5]'
                        : 'border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#1E293B]'
                    }`}
                  >
                    {active && <Check className="h-3 w-3" />}
                    <span>{str}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#1E293B]">
              4. Rate Your Current Skill Confidence (1 = Beginner, 5 = Strong)
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {ASSESSMENT_SKILL_KEYS.map((skillKey) => {
                const val = state.assessment.skillRatings[skillKey] ?? 3;
                return (
                  <div key={skillKey} className="rounded-lg border border-[#E2E8F0] p-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#1E293B]">{skillKey}</span>
                      <span className="font-mono font-semibold text-[#4F46E5] tabular-nums">
                        {val} / 5
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={5}
                      value={val}
                      onChange={(e) =>
                        updateAssessment({
                          skillRatings: {
                            ...state.assessment.skillRatings,
                            [skillKey]: Number(e.target.value),
                          },
                        })
                      }
                      className="mt-2 w-full accent-[#4F46E5]"
                    />
                  </div>
                );
              })}
            </div>
          </section>

          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-lg bg-[#4F46E5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4338CA] transition-colors"
            >
              Save Assessment & View Recommendations
            </button>
          </div>
        </form>
      ) : (
        <>
          {tab === 'explore' && (
            <section className="rounded-xl border border-[#E2E8F0] bg-white p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-[#1E293B]">
                  Your Career Interests
                </h2>
                <p className="text-xs text-[#64748B]">
                  {state.profile.interests.length} selected ·{' '}
                  {state.assessment.completed
                    ? `Assessment active (${state.assessment.workStyle})`
                    : 'Complete assessment for sharper ranking'}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {AVAILABLE_INTERESTS.map((interest) => {
                  const active = state.profile.interests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleInterest(interest)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'border-[#4F46E5] bg-[#EFF6FF] text-[#4F46E5]'
                          : 'border-[#E2E8F0] bg-white text-[#64748B] hover:border-slate-300 hover:text-[#1E293B]'
                      }`}
                    >
                      {active && <Check className="h-3 w-3" />}
                      <span>{interest}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Search & Category Filter */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search roles or skills (e.g., SQL, Figma)..."
                className="w-full rounded-lg border border-[#E2E8F0] bg-white py-2 pl-9 pr-3 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white p-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    category === cat
                      ? 'bg-[#4F46E5] text-white'
                      : 'text-[#64748B] hover:text-[#1E293B]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Career Cards */}
          {filteredCareers.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center">
              <p className="text-sm text-[#64748B]">
                {tab === 'saved'
                  ? 'You have not saved any favorite careers yet.'
                  : 'No careers match your current filter.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCategory('All');
                  setTab('explore');
                }}
                className="mt-3 text-sm font-medium text-[#4F46E5] hover:text-[#4338CA]"
              >
                Browse all careers
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {filteredCareers.map(({ career, matchPercent }) => {
                const isTarget = state.profile.targetCareerId === career.id;
                const isSaved = state.savedCareerIds.includes(career.id);
                const isCompared = compareIds.includes(career.id);

                return (
                  <div
                    key={career.id}
                    className={`flex flex-col justify-between rounded-xl border bg-white p-6 transition-colors ${
                      isTarget ? 'border-[#4F46E5]' : 'border-[#E2E8F0]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 text-xs text-[#64748B]">
                        <span>
                          {career.category} ·{' '}
                          <span className="font-mono font-medium text-[#4F46E5] tabular-nums">
                            {matchPercent}% match
                          </span>
                          {isTarget && (
                            <span className="ml-2 font-medium text-[#16A34A]">· Active Target</span>
                          )}
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleCompare(career.id)}
                            className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                              isCompared
                                ? 'border-[#4F46E5] bg-[#EFF6FF] text-[#4F46E5]'
                                : 'border-[#E2E8F0] text-[#64748B] hover:text-[#1E293B]'
                            }`}
                          >
                            {isCompared ? 'Comparing' : 'Compare'}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleSavedCareer(career.id)}
                            aria-label={isSaved ? 'Remove saved career' : 'Save favorite career'}
                            className={`rounded-md p-1.5 transition-colors ${
                              isSaved
                                ? 'bg-[#EFF6FF] text-[#4F46E5]'
                                : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B]'
                            }`}
                          >
                            <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
                          </button>
                        </div>
                      </div>

                      <h3 className="mt-2 font-display text-xl font-bold text-[#1E293B]">
                        {career.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{career.summary}</p>

                      <div className="mt-4 grid grid-cols-2 gap-3 border-y border-[#E2E8F0] py-3 text-xs">
                        <div>
                          <p className="text-[#64748B]">Entry Salary</p>
                          <p className="mt-0.5 font-mono font-semibold text-[#1E293B] tabular-nums">
                            {career.entrySalaryRange}
                          </p>
                        </div>
                        <div>
                          <p className="text-[#64748B]">Outlook</p>
                          <p className="mt-0.5 font-medium text-[#1E293B]">{career.growthOutlook}</p>
                        </div>
                      </div>

                      <p className="mt-3 text-xs text-[#64748B]">
                        <span className="font-medium text-[#1E293B]">Core skills: </span>
                        {career.coreSkills.join(' · ')}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setSelectedCareer(career)}
                        className="text-sm font-medium text-[#1E293B] hover:text-[#4F46E5] transition-colors"
                      >
                        Role & Learning Details
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectTarget(career, true)}
                        className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                          isTarget
                            ? 'border border-[#E2E8F0] bg-[#EFF6FF] text-[#4F46E5]'
                            : 'bg-[#4F46E5] text-white hover:bg-[#4338CA]'
                        }`}
                      >
                        {isTarget ? 'Add Starter Tasks' : 'Select & Build Roadmap'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Role Details Modal */}
      {selectedCareer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
              <div>
                <p className="text-xs font-medium text-[#4F46E5]">{selectedCareer.category}</p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#1E293B]">
                  {selectedCareer.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCareer(null)}
                aria-label="Close role details"
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F8FAFC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5 text-sm">
              <div>
                <h3 className="font-semibold text-[#1E293B]">Overview</h3>
                <p className="mt-1 text-[#64748B] leading-relaxed">{selectedCareer.summary}</p>
              </div>
              <div>
                <h3 className="font-semibold text-[#1E293B]">Day-to-Day Work</h3>
                <p className="mt-1 text-[#64748B] leading-relaxed">{selectedCareer.dayToDay}</p>
              </div>
              <div>
                <h3 className="font-semibold text-[#1E293B]">Learning Requirements</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-[#64748B]">
                  {selectedCareer.learningRequirements.map((req) => (
                    <li key={req}>{req}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-[#1E293B]">Starter Roadmap Tasks</h3>
                <ul className="mt-2 space-y-2">
                  {selectedCareer.starterTasks.map((t) => (
                    <li
                      key={t.title}
                      className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3"
                    >
                      <p className="font-medium text-[#1E293B]">{t.title}</p>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        {t.phase} · {t.priority} priority — {t.notes}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-[#E2E8F0] pt-4">
              <button
                type="button"
                onClick={() => setSelectedCareer(null)}
                className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#64748B] hover:text-[#1E293B]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleSelectTarget(selectedCareer, true)}
                className="rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4338CA]"
              >
                Set Target & Add Starter Roadmap
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      {compareOpen && compareList.length >= 2 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#1E293B]">
                  Compare Career Paths
                </h2>
                <p className="text-xs text-[#64748B]">
                  Side-by-side comparison of salary, core skills, and learning requirements
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                aria-label="Close comparison"
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F8FAFC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0]">
                    <th className="py-3 pr-4 font-semibold text-[#64748B]">Dimension</th>
                    {compareList.map((c) => (
                      <th key={c.id} className="py-3 px-3 font-display text-sm font-bold text-[#1E293B]">
                        {c.title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#64748B]">Category</td>
                    {compareList.map((c) => (
                      <td key={c.id} className="py-3 px-3 text-[#1E293B]">
                        {c.category}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#64748B]">Entry Salary</td>
                    {compareList.map((c) => (
                      <td key={c.id} className="py-3 px-3 font-mono font-semibold text-[#1E293B]">
                        {c.entrySalaryRange}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#64748B]">Demand Outlook</td>
                    {compareList.map((c) => (
                      <td key={c.id} className="py-3 px-3 text-[#1E293B]">
                        {c.growthOutlook}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#64748B] align-top">Core Skills</td>
                    {compareList.map((c) => (
                      <td key={c.id} className="py-3 px-3 text-[#64748B] align-top">
                        {c.coreSkills.join(' · ')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#64748B] align-top">
                      Learning Requirements
                    </td>
                    {compareList.map((c) => (
                      <td key={c.id} className="py-3 px-3 text-[#64748B] align-top">
                        <ul className="list-disc space-y-1 pl-4">
                          {c.learningRequirements.map((r) => (
                            <li key={r}>{r}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex justify-between border-t border-[#E2E8F0] pt-4">
              <button
                type="button"
                onClick={() => {
                  setCompareIds([]);
                  setCompareOpen(false);
                }}
                className="text-xs font-medium text-[#64748B] hover:text-[#1E293B]"
              >
                Clear Comparison
              </button>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                className="rounded-lg bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4338CA]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
