import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Check, MessageSquare, Plus, Send } from 'lucide-react';
import { CAREERS_DATA, COURSES_DATA, OPPORTUNITIES_DATA } from '../data/sampleData';
import { useCareer } from '../context/CareerContext';
import { ApplicationStatus, PageId, TaskStatus } from '../types';

export const DashboardPage: React.FC = () => {
  const {
    state,
    setActivePage,
    updateRoadmapTask,
    enrollCourse,
    sendAssistantMessage,
  } = useCareer();

  const [quickPrompt, setQuickPrompt] = useState('');
  const [chartTab, setChartTab] = useState<'skills' | 'hours'>('skills');

  const targetCareer =
    CAREERS_DATA.find((c) => c.id === state.profile.targetCareerId) || CAREERS_DATA[0];

  const completedTasks = state.roadmapTasks.filter((t) => t.status === TaskStatus.Completed).length;
  const totalTasks = state.roadmapTasks.length;
  const roadmapPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const enrolledCourses = Object.values(state.courseProgress).filter((c) => c.enrolled);
  const inProgressCourses = enrolledCourses.filter((c) => c.progressPercent < 100);

  // Skills in progress from enrolled courses + assessment
  const skillsInProgressCount = useMemo(() => {
    const skillSet = new Set<string>();
    inProgressCourses.forEach((cp) => {
      const course = COURSES_DATA.find((c) => c.id === cp.courseId);
      course?.skills.forEach((s) => skillSet.add(s));
    });
    return skillSet.size || state.profile.skills.length;
  }, [inProgressCourses, state.profile.skills.length]);

  const savedOpportunitiesCount = useMemo(() => {
    return Object.values(state.opportunityInteractions).filter((i) => i.bookmarked).length;
  }, [state.opportunityInteractions]);

  // Combined career readiness / progress percentage across modules
  const careerProgressPercent = useMemo(() => {
    const roadmapScore = roadmapPercent * 0.4;
    const avgCoursePct =
      enrolledCourses.length > 0
        ? enrolledCourses.reduce((acc, c) => acc + c.progressPercent, 0) / enrolledCourses.length
        : 0;
    const courseScore = avgCoursePct * 0.25;
    const projectScore = Math.min(1, state.projects.length / 2) * 20;
    const resumeScore =
      (state.resume.experience.length > 0 && state.resume.skills.length >= 4 ? 15 : 7);
    return Math.min(100, Math.round(roadmapScore + courseScore + projectScore + resumeScore));
  }, [roadmapPercent, enrolledCourses, state.projects.length, state.resume]);

  // Skill progress chart data based on assessment skillRatings + live course/project completion
  const skillChartData = useMemo(() => {
    const entries = Object.entries(state.assessment.skillRatings || {});
    return entries.map(([skill, rating]) => {
      const boost = enrolledCourses.some((c) => c.progressPercent >= 50) ? 10 : 0;
      const pct = Math.min(100, rating * 18 + boost);
      return {
        skill: skill.replace(/\s*&\s*/g, ' & ').split(' ').slice(0, 2).join(' '),
        fullSkill: skill,
        proficiency: pct,
      };
    });
  }, [state.assessment.skillRatings, enrolledCourses]);

  // Recommended courses for target career
  const recommendedCourses = useMemo(() => {
    return COURSES_DATA.filter((c) =>
      c.relevantCareerIds.includes(state.profile.targetCareerId)
    ).slice(0, 3);
  }, [state.profile.targetCareerId]);

  // Upcoming deadlines combined across Roadmap, Saved Opportunities, and Applications
  const upcomingDeadlines = useMemo(() => {
    const list: { id: string; title: string; source: string; date: string; page: PageId }[] = [];

    state.roadmapTasks
      .filter((t) => t.status !== TaskStatus.Completed && t.targetDate)
      .forEach((t) => {
        list.push({
          id: `dl-task-${t.id}`,
          title: t.title,
          source: 'Roadmap',
          date: t.targetDate,
          page: PageId.Roadmap,
        });
      });

    OPPORTUNITIES_DATA.filter((o) => state.opportunityInteractions[o.id]?.bookmarked).forEach(
      (opp) => {
        list.push({
          id: `dl-opp-${opp.id}`,
          title: opp.title,
          source: opp.type,
          date: opp.deadline,
          page: PageId.Opportunities,
        });
      }
    );

    state.applications
      .filter(
        (a) =>
          a.deadline &&
          a.status !== ApplicationStatus.Rejected &&
          a.status !== ApplicationStatus.Accepted
      )
      .forEach((app) => {
        list.push({
          id: `dl-app-${app.id}`,
          title: `${app.company} — ${app.role}`,
          source: 'Application',
          date: app.deadline,
          page: PageId.Internships,
        });
      });

    return list.sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  }, [state.roadmapTasks, state.opportunityInteractions, state.applications]);

  // Dynamic "Your Next Best Action"
  const nextBestAction = useMemo(() => {
    if (!state.assessment.completed) {
      return {
        title: 'Complete your career interests & strengths assessment',
        description:
          'Answer a short 2-minute questionnaire so CareerOS can rank your strongest role matches.',
        cta: 'Start Assessment',
        page: PageId.Discover,
      };
    }
    const nextTask = state.roadmapTasks.find((t) => t.status !== TaskStatus.Completed);
    if (nextTask) {
      return {
        title: nextTask.title,
        description: `${nextTask.phase} · ${nextTask.priority} priority milestone due ${nextTask.targetDate || 'soon'}.`,
        cta: 'Open Roadmap',
        page: PageId.Roadmap,
      };
    }
    if (state.projects.length < 2) {
      return {
        title: 'Build and document your next portfolio project',
        description: `Strong ${targetCareer.title} candidates showcase 2+ documented builds with clear outcomes.`,
        cta: 'Open Build & Showcase',
        page: PageId.Projects,
      };
    }
    return {
      title: 'Practice interview responses for your active applications',
      description: 'Review STAR behavioral and technical questions tailored to your target track.',
      cta: 'Open Interview Prep',
      page: PageId.Internships,
    };
  }, [state.assessment.completed, state.roadmapTasks, state.projects.length, targetCareer.title]);

  const upcomingTasks = useMemo(
    () => state.roadmapTasks.filter((t) => t.status !== TaskStatus.Completed).slice(0, 4),
    [state.roadmapTasks]
  );

  const lastAssistantMessage = [...state.assistantMessages]
    .reverse()
    .find((m) => m.sender === 'assistant');

  const handleQuickAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPrompt.trim()) return;
    sendAssistantMessage(quickPrompt);
    setQuickPrompt('');
  };

  return (
    <div className="space-y-8">
      {/* Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-[#64748B]">
            {state.profile.university} · Class of {state.profile.graduationYear} · Transform Career
            Confusion into Career Clarity
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#1E293B] sm:text-3xl">
            Welcome back, {state.profile.fullName.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Active track: <span className="font-medium text-[#1E293B]">{targetCareer.title}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setActivePage(PageId.Discover)}
            className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#1E293B] transition-colors hover:bg-[#EFF6FF] whitespace-nowrap"
          >
            Discover Careers
          </button>
          <button
            type="button"
            onClick={() => setActivePage(PageId.Roadmap)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4338CA] whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Add Roadmap Task</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Strip matching Dashboard Module 1 specs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium text-[#64748B]">Career Progress</p>
          <div className="mt-2 flex items-baseline justify-between">
            <p className="font-mono text-2xl font-semibold text-[#1E293B] tabular-nums">
              {careerProgressPercent}%
            </p>
            <p className="font-mono text-xs text-[#16A34A] tabular-nums">
              {completedTasks}/{totalTasks} tasks
            </p>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#EFF6FF]">
            <div
              className="h-full rounded-full bg-[#4F46E5] transition-all duration-300"
              style={{ width: `${careerProgressPercent}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium text-[#64748B]">Skills in Progress</p>
          <div className="mt-2 flex items-baseline justify-between">
            <p className="font-mono text-2xl font-semibold text-[#1E293B] tabular-nums">
              {skillsInProgressCount}
            </p>
            <p className="font-mono text-xs text-[#64748B] tabular-nums">
              {enrolledCourses.length} courses
            </p>
          </div>
          <p className="mt-3 text-xs text-[#64748B]">
            Tracked across active coursework
          </p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium text-[#64748B]">Projects Created</p>
          <div className="mt-2 flex items-baseline justify-between">
            <p className="font-mono text-2xl font-semibold text-[#1E293B] tabular-nums">
              {state.projects.length}
            </p>
            <p className="font-mono text-xs text-[#64748B] tabular-nums">
              {state.projects.filter((p) => p.featured).length} featured
            </p>
          </div>
          <p className="mt-3 text-xs text-[#64748B]">
            Published in Build & Showcase
          </p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium text-[#64748B]">Saved Opportunities</p>
          <div className="mt-2 flex items-baseline justify-between">
            <p className="font-mono text-2xl font-semibold text-[#1E293B] tabular-nums">
              {savedOpportunitiesCount}
            </p>
            <p className="font-mono text-xs text-[#4F46E5] tabular-nums">
              {state.applications.length} tracked jobs
            </p>
          </div>
          <p className="mt-3 text-xs text-[#64748B]">
            Hackathons, fellowships & roles
          </p>
        </div>
      </div>

      {/* Your Next Best Action Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#4F46E5]/25 bg-[#EFF6FF] p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold text-[#4F46E5]">Your Next Best Action</p>
          <h2 className="mt-1 font-display text-lg font-bold text-[#1E293B]">
            {nextBestAction.title}
          </h2>
          <p className="mt-0.5 text-sm text-[#64748B]">{nextBestAction.description}</p>
        </div>
        <button
          type="button"
          onClick={() => setActivePage(nextBestAction.page)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#4F46E5] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#4338CA] whitespace-nowrap shrink-0"
        >
          <span>{nextBestAction.cta}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Skill Progress Chart + Career Roadmap Preview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-[#1E293B]">
                {chartTab === 'skills' ? 'Skill Progress Overview' : 'Weekly Study Hours'}
              </h2>
              <p className="text-xs text-[#64748B]">
                {chartTab === 'skills'
                  ? 'Proficiency index from assessment & courses'
                  : `Weekly study log (goal: ${state.profile.weeklyStudyHoursGoal}h/wk)`}
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5">
              <button
                type="button"
                onClick={() => setChartTab('skills')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  chartTab === 'skills' ? 'bg-white text-[#1E293B] shadow-xs' : 'text-[#64748B]'
                }`}
              >
                Skills
              </button>
              <button
                type="button"
                onClick={() => setChartTab('hours')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  chartTab === 'hours' ? 'bg-white text-[#1E293B] shadow-xs' : 'text-[#64748B]'
                }`}
              >
                Study Hours
              </button>
            </div>
          </div>

          <div className="mt-5 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartTab === 'skills' ? (
                <BarChart data={skillChartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="skill"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 12, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E2E8F0',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="proficiency"
                    name="Skill Readiness %"
                    fill="#4F46E5"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              ) : (
                <AreaChart
                  data={state.weeklyStudyLog}
                  margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="week"
                    tick={{ fontSize: 12, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E2E8F0',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="hours"
                    name="Study Hours"
                    stroke="#4F46E5"
                    strokeWidth={2}
                    fill="#EFF6FF"
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Career Roadmap Preview */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-6">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#1E293B]">
                Career Roadmap Preview
              </h2>
              <p className="text-xs text-[#64748B]">
                {roadmapPercent}% complete · check off tasks directly
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage(PageId.Roadmap)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#4F46E5] hover:text-[#4338CA]"
            >
              <span>Full Roadmap</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 divide-y divide-[#E2E8F0]">
            {upcomingTasks.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-[#64748B]">All roadmap milestones completed.</p>
                <button
                  type="button"
                  onClick={() => setActivePage(PageId.Roadmap)}
                  className="mt-2 text-xs font-semibold text-[#4F46E5]"
                >
                  Add new milestone
                </button>
              </div>
            ) : (
              upcomingTasks.map((task) => (
                <div key={task.id} className="flex items-start justify-between gap-4 py-3">
                  <button
                    type="button"
                    onClick={() => updateRoadmapTask(task.id, { status: TaskStatus.Completed })}
                    className="flex items-start gap-3 text-left group"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-[#CBD5E1] text-transparent transition-colors group-hover:border-[#4F46E5]">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-[#1E293B] group-hover:text-[#4F46E5]">
                        {task.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        {task.phase} · {task.priority}
                      </p>
                    </div>
                  </button>
                  <span className="font-mono text-xs text-[#64748B] shrink-0 tabular-nums">
                    {task.targetDate || '—'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recommended Courses + Upcoming Deadlines + AI Career Assistant Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recommended Courses */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-4">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3.5">
            <h2 className="font-display text-base font-bold text-[#1E293B]">Recommended Courses</h2>
            <button
              type="button"
              onClick={() => setActivePage(PageId.Learn)}
              className="text-xs font-medium text-[#4F46E5] hover:text-[#4338CA]"
            >
              Browse All
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {recommendedCourses.map((course) => {
              const prog = state.courseProgress[course.id];
              const pct = prog?.progressPercent || 0;
              return (
                <div key={course.id} className="rounded-lg border border-[#E2E8F0] p-3.5">
                  <p className="text-xs text-[#64748B]">
                    {course.level} · {course.durationHours}h
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#1E293B]">{course.title}</p>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    {prog?.enrolled ? (
                      <span className="font-mono text-xs text-[#16A34A] tabular-nums">
                        {pct}% complete
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => enrollCourse(course.id)}
                        className="text-xs font-semibold text-[#4F46E5] hover:text-[#4338CA]"
                      >
                        Enroll Demo Course
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setActivePage(PageId.Learn)}
                      className="text-xs text-[#64748B] hover:text-[#1E293B]"
                    >
                      Open
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Deadlines */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-4">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3.5">
            <h2 className="font-display text-base font-bold text-[#1E293B]">Upcoming Deadlines</h2>
            <button
              type="button"
              onClick={() => setActivePage(PageId.Opportunities)}
              className="text-xs font-medium text-[#4F46E5] hover:text-[#4338CA]"
            >
              Opportunities
            </button>
          </div>
          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {upcomingDeadlines.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#64748B]">No upcoming deadlines.</p>
            ) : (
              upcomingDeadlines.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActivePage(item.page)}
                  className="flex w-full items-baseline justify-between gap-3 py-3 text-left hover:bg-[#F8FAFC] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#1E293B]">{item.title}</p>
                    <p className="text-xs text-[#64748B]">{item.source}</p>
                  </div>
                  <span className="font-mono text-xs font-medium text-[#4F46E5] shrink-0 tabular-nums">
                    {item.date}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* AI Career Assistant Panel */}
        <div className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F5F3FF]/55 p-6 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[#4F46E5]" />
                <h2 className="font-display text-base font-bold text-[#1E293B]">
                  AI Career Assistant
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActivePage(PageId.Assistant)}
                className="text-xs font-semibold text-[#4F46E5] hover:text-[#4338CA]"
              >
                Full Chat
              </button>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              Demo Rule-Based Assistant · connected to your data
            </p>

            {lastAssistantMessage && (
              <div className="mt-4 rounded-lg border border-[#E2E8F0] bg-white p-3.5 text-xs leading-relaxed text-[#1E293B]">
                <p className="line-clamp-4 whitespace-pre-line">{lastAssistantMessage.text}</p>
              </div>
            )}

            <div className="mt-3 flex flex-wrap gap-1.5">
              {['Weekly focus?', 'Course ideas?', 'Resume tips?'].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendAssistantMessage(prompt)}
                  className="rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#1E293B] hover:border-[#4F46E5]/40 hover:bg-[#EFF6FF]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleQuickAsk} className="mt-4 flex items-center gap-2">
            <input
              type="text"
              value={quickPrompt}
              onChange={(e) => setQuickPrompt(e.target.value)}
              placeholder="Ask demo assistant..."
              className="flex-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#1E293B] outline-none focus:border-[#4F46E5]"
            />
            <button
              type="submit"
              aria-label="Send quick prompt"
              disabled={!quickPrompt.trim()}
              className="rounded-lg bg-[#4F46E5] p-2 text-white hover:bg-[#4338CA] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
