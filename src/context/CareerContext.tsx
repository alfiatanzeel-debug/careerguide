import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  CAREERS_DATA,
  COURSES_DATA,
  INITIAL_DEMO_STATE,
  OPPORTUNITIES_DATA,
  createBlankStudentState,
} from '../data/sampleData';
import {
  ApplicationStatus,
  AppSettings,
  AssessmentData,
  AssistantMessage,
  CareerOSState,
  InternshipApplication,
  InternshipOpening,
  NotificationItem,
  PageId,
  ProjectItem,
  ResumeData,
  RoadmapPhase,
  RoadmapTask,
  StudentProfile,
  TaskPriority,
  TaskStatus,
} from '../types';

const STORAGE_KEY = 'careeros_workspace_v1';
const ACTIVE_PAGE_KEY = 'careeros_active_page_v1';

interface CareerContextValue {
  state: CareerOSState;
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  notifications: NotificationItem[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Auth
  loginDemo: () => void;
  loginWithEmail: (email: string) => void;
  registerStudent: (fullName: string, email: string, university: string, major: string) => void;
  logout: () => void;

  // Profile & Assessment
  updateProfile: (updates: Partial<StudentProfile>) => void;
  toggleInterest: (interest: string) => void;
  toggleProfileSkill: (skill: string) => void;
  setTargetCareer: (careerId: string, addStarterTasks?: boolean) => void;
  toggleSavedCareer: (careerId: string) => void;
  updateAssessment: (updates: Partial<AssessmentData>) => void;

  // Roadmap
  addRoadmapTask: (task: Omit<RoadmapTask, 'id'>) => void;
  updateRoadmapTask: (id: string, updates: Partial<RoadmapTask>) => void;
  deleteRoadmapTask: (id: string) => void;

  // Courses
  toggleCourseBookmark: (courseId: string) => void;
  enrollCourse: (courseId: string) => void;
  updateCourseProgress: (courseId: string, completedModules: number, totalModules: number) => void;
  toggleLessonComplete: (courseId: string, lessonId: string, totalLessons: number) => void;
  saveCourseQuizScore: (courseId: string, scorePercent: number) => void;

  // Projects
  addProject: (project: Omit<ProjectItem, 'id' | 'updatedAt'>) => void;
  updateProject: (id: string, updates: Partial<ProjectItem>) => void;
  deleteProject: (id: string) => void;

  // Opportunities
  toggleOpportunityBookmark: (opportunityId: string) => void;
  setOpportunityStatus: (opportunityId: string, status: 'None' | 'Interested' | 'Applied') => void;
  addOpportunityToRoadmap: (opportunityId: string) => void;

  // Resume
  updateResume: (updates: Partial<ResumeData>) => void;

  // Internships & Interview Prep
  toggleSavedJob: (jobId: string) => void;
  addApplication: (app: Omit<InternshipApplication, 'id'>) => void;
  updateApplication: (id: string, updates: Partial<InternshipApplication>) => void;
  deleteApplication: (id: string) => void;
  trackOpening: (opening: InternshipOpening) => void;
  updateInterviewPrep: (id: string, userAnswer: string, practiced: boolean) => void;

  // Assistant
  sendAssistantMessage: (text: string) => void;
  clearAssistantHistory: () => void;

  // Settings & Data Management
  updateSettings: (updates: Partial<AppSettings>) => void;
  resetDemoData: () => void;
  clearAllData: () => void;
  exportAllData: () => void;
}

const CareerContext = createContext<CareerContextValue | null>(null);

function normalizeStatus(raw: string): ApplicationStatus {
  if (raw === 'Saved') return ApplicationStatus.Interested;
  if (raw === 'Interviewing') return ApplicationStatus.Interview;
  if (raw === 'Offer') return ApplicationStatus.Accepted;
  if (Object.values(ApplicationStatus).includes(raw as ApplicationStatus)) {
    return raw as ApplicationStatus;
  }
  return ApplicationStatus.Interested;
}

function loadStoredState(): CareerOSState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_DEMO_STATE;
    const parsed = JSON.parse(raw) as Partial<CareerOSState>;

    const migratedApps = (parsed.applications || INITIAL_DEMO_STATE.applications).map((app) => ({
      ...app,
      status: normalizeStatus(app.status),
    }));

    const migratedProjects = (parsed.projects || INITIAL_DEMO_STATE.projects).map((p) => ({
      ...p,
      category: p.category || 'Web App',
    }));

    const migratedCourses = Object.fromEntries(
      Object.entries(parsed.courseProgress || INITIAL_DEMO_STATE.courseProgress).map(
        ([k, v]) => [
          k,
          {
            ...v,
            completedLessonIds: v.completedLessonIds || [],
          },
        ]
      )
    );

    return {
      ...INITIAL_DEMO_STATE,
      ...parsed,
      profile: {
        ...INITIAL_DEMO_STATE.profile,
        ...(parsed.profile || {}),
        skills: parsed.profile?.skills || INITIAL_DEMO_STATE.profile.skills,
      },
      assessment: {
        ...INITIAL_DEMO_STATE.assessment,
        ...(parsed.assessment || {}),
      },
      savedCareerIds: parsed.savedCareerIds || INITIAL_DEMO_STATE.savedCareerIds,
      savedJobIds: parsed.savedJobIds || INITIAL_DEMO_STATE.savedJobIds,
      courseProgress: migratedCourses,
      projects: migratedProjects,
      applications: migratedApps,
      settings: { ...INITIAL_DEMO_STATE.settings, ...(parsed.settings || {}) },
      resume: {
        ...INITIAL_DEMO_STATE.resume,
        ...(parsed.resume || {}),
        achievements: parsed.resume?.achievements || INITIAL_DEMO_STATE.resume.achievements,
      },
    };
  } catch {
    return INITIAL_DEMO_STATE;
  }
}

function loadStoredPage(isAuthenticated: boolean): PageId {
  try {
    const raw = localStorage.getItem(ACTIVE_PAGE_KEY) as PageId | null;
    if (raw && Object.values(PageId).includes(raw)) {
      if (!isAuthenticated && raw !== PageId.Landing) return PageId.Landing;
      return raw;
    }
  } catch {
    // ignore
  }
  return PageId.Landing;
}

function buildSimulatedAssistantReply(
  userText: string,
  state: CareerOSState
): Omit<AssistantMessage, 'id' | 'sender' | 'timestamp'> {
  const q = userText.toLowerCase();
  const targetCareer =
    CAREERS_DATA.find((c) => c.id === state.profile.targetCareerId) || CAREERS_DATA[0];
  const pendingTasks = state.roadmapTasks.filter((t) => t.status !== TaskStatus.Completed);
  const completedTasks = state.roadmapTasks.filter((t) => t.status === TaskStatus.Completed);
  const activeApps = state.applications.filter(
    (a) =>
      a.status === ApplicationStatus.Applied ||
      a.status === ApplicationStatus.Interview ||
      a.status === ApplicationStatus.Accepted
  );
  const interviewingApps = state.applications.filter(
    (a) => a.status === ApplicationStatus.Interview
  );

  if (q.includes('week') || q.includes('focus') || q.includes('priority') || q.includes('next')) {
    const topTask = pendingTasks[0];
    if (topTask) {
      return {
        text: `For your ${targetCareer.title} track, you have completed ${completedTasks.length} of ${state.roadmapTasks.length} roadmap milestones. Your highest-priority next step is "${topTask.title}" (${topTask.phase}, due ${topTask.targetDate || 'soon'}). Spending 45 minutes daily keeps you aligned with your ${state.profile.weeklyStudyHoursGoal} hr/week goal.`,
        actionPage: PageId.Roadmap,
        actionLabel: 'View Roadmap Task',
      };
    }
    return {
      text: `You have completed all ${state.roadmapTasks.length} tasks currently on your roadmap. Consider adding a portfolio milestone or applying to one new internship this week.`,
      actionPage: PageId.Internships,
      actionLabel: 'Browse Openings',
    };
  }

  if (q.includes('course') || q.includes('learn') || q.includes('skill') || q.includes('upskill')) {
    const recommended = COURSES_DATA.filter((c) =>
      c.relevantCareerIds.includes(targetCareer.id)
    ).slice(0, 3);
    const names = recommended
      .map((c) => `• ${c.title} (${c.durationHours}h, ${c.level})`)
      .join('\n');
    return {
      text: `Based on your target career (${targetCareer.title}) and interests (${state.profile.interests.slice(0, 3).join(', ')}), here are your top recommended courses:\n${names}\n\nEach course includes lesson checklists and quick self-check quizzes in Learn & Upskill.`,
      actionPage: PageId.Learn,
      actionLabel: 'Go to Learn & Upskill',
    };
  }

  if (q.includes('project') || q.includes('portfolio') || q.includes('build')) {
    const count = state.projects.length;
    const featuredCount = state.projects.filter((p) => p.featured).length;
    return {
      text: `You currently have ${count} project${count === 1 ? '' : 's'} (${featuredCount} featured on your portfolio). To stand out for ${targetCareer.title} roles, build a project demonstrating ${targetCareer.coreSkills.slice(0, 3).join(', ')} with a clean architecture diagram, accessibility check, and measurable outcome in the summary.`,
      actionPage: PageId.Projects,
      actionLabel: 'Open Build & Showcase',
    };
  }

  if (q.includes('resume') || q.includes('summary') || q.includes('cv')) {
    return {
      text: `Your resume currently lists ${state.resume.skills.length} skills, ${state.resume.experience.length} experience entries, and ${state.resume.achievements.length} achievements. To strengthen it for ${targetCareer.title} applications, quantify outcomes in every experience bullet and try the Summary Generator inside Professional Identity.`,
      actionPage: PageId.Identity,
      actionLabel: 'Open Resume Builder',
    };
  }

  if (
    q.includes('internship') ||
    q.includes('interview') ||
    q.includes('job') ||
    q.includes('readiness')
  ) {
    const interviewNote =
      interviewingApps.length > 0
        ? `You currently have ${interviewingApps.length} active interview (${interviewingApps[0].company} — ${interviewingApps[0].role}). Review the behavioral & technical prompts in Internships & Jobs.`
        : `You have ${activeApps.length} active application(s) out of ${state.applications.length} tracked roles.`;
    const practicedCount = state.interviewPrep.filter((p) => p.practiced).length;
    return {
      text: `${interviewNote} You've practiced ${practicedCount} of ${state.interviewPrep.length} interview prep prompts so far, and have ${state.savedJobIds.length} saved job listing(s).`,
      actionPage: PageId.Internships,
      actionLabel: 'Open Internships & Prep',
    };
  }

  if (q.includes('career') || q.includes('discover') || q.includes('path') || q.includes('switch')) {
    const matches = CAREERS_DATA.filter((c) =>
      c.interestTags.some((tag) => state.profile.interests.includes(tag))
    ).slice(0, 3);
    const list = matches.map((m) => `• ${m.title} (${m.entrySalaryRange})`).join('\n');
    return {
      text: `Your selected interests (${state.profile.interests.join(', ')}) and ${state.assessment.workStyle} preference align strongest with:\n${list}\n\nCompare their requirements side-by-side in Discover Careers.`,
      actionPage: PageId.Discover,
      actionLabel: 'Explore Discover Careers',
    };
  }

  return {
    text: `Snapshot for ${state.profile.fullName} (${targetCareer.title} track): ${completedTasks.length}/${state.roadmapTasks.length} roadmap tasks done, ${state.projects.length} portfolio projects, and ${activeApps.length} active applications. Ask about "weekly priorities", "course recommendations", "portfolio project ideas", "resume tips", or "interview readiness".`,
    actionPage: PageId.Dashboard,
    actionLabel: 'Back to Dashboard',
  };
}

export const CareerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<CareerOSState>(() => loadStoredState());
  const [activePage, setActivePageState] = useState<PageId>(() =>
    loadStoredPage(loadStoredState().isAuthenticated)
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const setActivePage = (page: PageId) => {
    setActivePageState(page);
    try {
      localStorage.setItem(ACTIVE_PAGE_KEY, page);
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const notifications = useMemo<NotificationItem[]>(() => {
    const items: NotificationItem[] = [];
    const interviewing = state.applications.filter((a) => a.status === ApplicationStatus.Interview);
    interviewing.forEach((app) => {
      items.push({
        id: `notif-app-${app.id}`,
        title: `Interview stage: ${app.company}`,
        detail: `${app.role} — review your interview prep notes before your session.`,
        dateLabel: app.deadline || 'Upcoming',
        read: state.readNotificationIds.includes(`notif-app-${app.id}`),
        targetPage: PageId.Internships,
      });
    });

    const highPriorityTasks = state.roadmapTasks.filter(
      (t) => t.status !== TaskStatus.Completed && t.priority === TaskPriority.High
    );
    if (highPriorityTasks.length > 0) {
      items.push({
        id: `notif-task-${highPriorityTasks[0].id}`,
        title: 'High-priority roadmap milestone',
        detail: highPriorityTasks[0].title,
        dateLabel: highPriorityTasks[0].targetDate || 'This week',
        read: state.readNotificationIds.includes(`notif-task-${highPriorityTasks[0].id}`),
        targetPage: PageId.Roadmap,
      });
    }

    const savedOpps = OPPORTUNITIES_DATA.filter(
      (o) => state.opportunityInteractions[o.id]?.bookmarked
    ).slice(0, 1);
    savedOpps.forEach((opp) => {
      items.push({
        id: `notif-opp-${opp.id}`,
        title: `Saved opportunity deadline`,
        detail: `${opp.title} (${opp.organization}) closes ${opp.deadline}.`,
        dateLabel: opp.deadline,
        read: state.readNotificationIds.includes(`notif-opp-${opp.id}`),
        targetPage: PageId.Opportunities,
      });
    });

    return items;
  }, [state.applications, state.roadmapTasks, state.opportunityInteractions, state.readNotificationIds]);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      readNotificationIds: prev.readNotificationIds.includes(id)
        ? prev.readNotificationIds
        : [...prev.readNotificationIds, id],
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      readNotificationIds: notifications.map((n) => n.id),
    }));
  };

  // Auth
  const loginDemo = () => {
    setState((prev) => ({
      ...INITIAL_DEMO_STATE,
      isAuthenticated: true,
      isDemoAccount: true,
      profile: prev.isDemoAccount ? prev.profile : INITIAL_DEMO_STATE.profile,
    }));
    setActivePage(PageId.Dashboard);
  };

  const loginWithEmail = (email: string) => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      profile: {
        ...prev.profile,
        email: email.trim() || prev.profile.email,
      },
    }));
    setActivePage(PageId.Dashboard);
  };

  const registerStudent = (fullName: string, email: string, university: string, major: string) => {
    const fresh = createBlankStudentState(fullName, email, university, major);
    setState(fresh);
    setActivePage(PageId.Dashboard);
  };

  const logout = () => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
    setActivePage(PageId.Landing);
  };

  // Profile & Discovery
  const updateProfile = (updates: Partial<StudentProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...updates },
    }));
  };

  const toggleInterest = (interest: string) => {
    setState((prev) => {
      const exists = prev.profile.interests.includes(interest);
      const next = exists
        ? prev.profile.interests.filter((i) => i !== interest)
        : [...prev.profile.interests, interest];
      return {
        ...prev,
        profile: { ...prev.profile, interests: next },
      };
    });
  };

  const toggleProfileSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (!trimmed) return;
    setState((prev) => {
      const exists = prev.profile.skills.includes(trimmed);
      const next = exists
        ? prev.profile.skills.filter((s) => s !== trimmed)
        : [...prev.profile.skills, trimmed];
      return {
        ...prev,
        profile: { ...prev.profile, skills: next },
      };
    });
  };

  const setTargetCareer = (careerId: string, addStarterTasks = false) => {
    const career = CAREERS_DATA.find((c) => c.id === careerId);
    setState((prev) => {
      let nextTasks = prev.roadmapTasks;
      if (addStarterTasks && career) {
        const existingTitles = new Set(prev.roadmapTasks.map((t) => t.title.toLowerCase()));
        const additions: RoadmapTask[] = career.starterTasks
          .filter((st) => !existingTitles.has(st.title.toLowerCase()))
          .map((st, idx) => ({
            id: `task-${Date.now()}-${idx}`,
            title: st.title,
            phase: st.phase,
            status: TaskStatus.Todo,
            priority: st.priority,
            targetDate: '2027-01-20',
            notes: st.notes,
            careerId: career.id,
          }));
        nextTasks = [...additions, ...prev.roadmapTasks];
      }
      return {
        ...prev,
        profile: { ...prev.profile, targetCareerId: careerId },
        roadmapTasks: nextTasks,
      };
    });
  };

  const toggleSavedCareer = (careerId: string) => {
    setState((prev) => {
      const exists = prev.savedCareerIds.includes(careerId);
      return {
        ...prev,
        savedCareerIds: exists
          ? prev.savedCareerIds.filter((id) => id !== careerId)
          : [...prev.savedCareerIds, careerId],
      };
    });
  };

  const updateAssessment = (updates: Partial<AssessmentData>) => {
    setState((prev) => ({
      ...prev,
      assessment: { ...prev.assessment, ...updates },
    }));
  };

  // Roadmap
  const addRoadmapTask = (task: Omit<RoadmapTask, 'id'>) => {
    setState((prev) => ({
      ...prev,
      roadmapTasks: [{ ...task, id: `task-${Date.now()}` }, ...prev.roadmapTasks],
    }));
  };

  const updateRoadmapTask = (id: string, updates: Partial<RoadmapTask>) => {
    setState((prev) => ({
      ...prev,
      roadmapTasks: prev.roadmapTasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }));
  };

  const deleteRoadmapTask = (id: string) => {
    setState((prev) => ({
      ...prev,
      roadmapTasks: prev.roadmapTasks.filter((t) => t.id !== id),
    }));
  };

  // Courses
  const toggleCourseBookmark = (courseId: string) => {
    setState((prev) => {
      const current = prev.courseProgress[courseId] || {
        courseId,
        bookmarked: false,
        enrolled: false,
        progressPercent: 0,
        completedModules: 0,
        completedLessonIds: [],
        lastUpdated: new Date().toISOString().slice(0, 10),
      };
      return {
        ...prev,
        courseProgress: {
          ...prev.courseProgress,
          [courseId]: { ...current, bookmarked: !current.bookmarked },
        },
      };
    });
  };

  const enrollCourse = (courseId: string) => {
    setState((prev) => {
      const current = prev.courseProgress[courseId] || {
        courseId,
        bookmarked: true,
        enrolled: false,
        progressPercent: 0,
        completedModules: 0,
        completedLessonIds: [],
        lastUpdated: new Date().toISOString().slice(0, 10),
      };
      return {
        ...prev,
        courseProgress: {
          ...prev.courseProgress,
          [courseId]: {
            ...current,
            enrolled: true,
            lastUpdated: new Date().toISOString().slice(0, 10),
          },
        },
      };
    });
  };

  const updateCourseProgress = (courseId: string, completedModules: number, totalModules: number) => {
    const safeModules = Math.max(0, Math.min(completedModules, totalModules));
    const percent = totalModules > 0 ? Math.round((safeModules / totalModules) * 100) : 0;
    const course = COURSES_DATA.find((c) => c.id === courseId);
    const lessonIds = course ? course.lessons.slice(0, safeModules).map((l) => l.id) : [];
    setState((prev) => {
      const current = prev.courseProgress[courseId] || {
        courseId,
        bookmarked: true,
        enrolled: true,
        progressPercent: 0,
        completedModules: 0,
        completedLessonIds: [],
        lastUpdated: new Date().toISOString().slice(0, 10),
      };
      return {
        ...prev,
        courseProgress: {
          ...prev.courseProgress,
          [courseId]: {
            ...current,
            enrolled: true,
            completedModules: safeModules,
            completedLessonIds: lessonIds,
            progressPercent: percent,
            lastUpdated: new Date().toISOString().slice(0, 10),
          },
        },
      };
    });
  };

  const toggleLessonComplete = (courseId: string, lessonId: string, totalLessons: number) => {
    setState((prev) => {
      const current = prev.courseProgress[courseId] || {
        courseId,
        bookmarked: false,
        enrolled: true,
        progressPercent: 0,
        completedModules: 0,
        completedLessonIds: [],
        lastUpdated: new Date().toISOString().slice(0, 10),
      };
      const exists = current.completedLessonIds.includes(lessonId);
      const nextLessons = exists
        ? current.completedLessonIds.filter((id) => id !== lessonId)
        : [...current.completedLessonIds, lessonId];
      const percent = totalLessons > 0 ? Math.round((nextLessons.length / totalLessons) * 100) : 0;
      return {
        ...prev,
        courseProgress: {
          ...prev.courseProgress,
          [courseId]: {
            ...current,
            enrolled: true,
            completedLessonIds: nextLessons,
            completedModules: nextLessons.length,
            progressPercent: percent,
            lastUpdated: new Date().toISOString().slice(0, 10),
          },
        },
      };
    });
  };

  const saveCourseQuizScore = (courseId: string, scorePercent: number) => {
    setState((prev) => {
      const current = prev.courseProgress[courseId] || {
        courseId,
        bookmarked: false,
        enrolled: true,
        progressPercent: 0,
        completedModules: 0,
        completedLessonIds: [],
        lastUpdated: new Date().toISOString().slice(0, 10),
      };
      return {
        ...prev,
        courseProgress: {
          ...prev.courseProgress,
          [courseId]: {
            ...current,
            enrolled: true,
            quizScore: scorePercent,
            lastUpdated: new Date().toISOString().slice(0, 10),
          },
        },
      };
    });
  };

  // Projects
  const addProject = (project: Omit<ProjectItem, 'id' | 'updatedAt'>) => {
    setState((prev) => ({
      ...prev,
      projects: [
        {
          ...project,
          id: `proj-${Date.now()}`,
          updatedAt: new Date().toISOString().slice(0, 10),
        },
        ...prev.projects,
      ],
    }));
  };

  const updateProject = (id: string, updates: Partial<ProjectItem>) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString().slice(0, 10) } : p
      ),
    }));
  };

  const deleteProject = (id: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  };

  // Opportunities
  const toggleOpportunityBookmark = (opportunityId: string) => {
    setState((prev) => {
      const current = prev.opportunityInteractions[opportunityId] || {
        opportunityId,
        bookmarked: false,
        status: 'None' as const,
      };
      return {
        ...prev,
        opportunityInteractions: {
          ...prev.opportunityInteractions,
          [opportunityId]: { ...current, bookmarked: !current.bookmarked },
        },
      };
    });
  };

  const setOpportunityStatus = (opportunityId: string, status: 'None' | 'Interested' | 'Applied') => {
    setState((prev) => {
      const current = prev.opportunityInteractions[opportunityId] || {
        opportunityId,
        bookmarked: false,
        status: 'None' as const,
      };
      return {
        ...prev,
        opportunityInteractions: {
          ...prev.opportunityInteractions,
          [opportunityId]: { ...current, status },
        },
      };
    });
  };

  const addOpportunityToRoadmap = (opportunityId: string) => {
    const opp = OPPORTUNITIES_DATA.find((o) => o.id === opportunityId);
    if (!opp) return;
    addRoadmapTask({
      title: `Prepare application for ${opp.title}`,
      phase: RoadmapPhase.Launch,
      status: TaskStatus.Todo,
      priority: TaskPriority.High,
      targetDate: opp.deadline,
      notes: `${opp.organization} · ${opp.award}`,
    });
  };

  // Resume
  const updateResume = (updates: Partial<ResumeData>) => {
    setState((prev) => ({
      ...prev,
      resume: { ...prev.resume, ...updates },
    }));
  };

  // Internships
  const toggleSavedJob = (jobId: string) => {
    setState((prev) => {
      const exists = prev.savedJobIds.includes(jobId);
      return {
        ...prev,
        savedJobIds: exists
          ? prev.savedJobIds.filter((id) => id !== jobId)
          : [...prev.savedJobIds, jobId],
      };
    });
  };

  const addApplication = (app: Omit<InternshipApplication, 'id'>) => {
    setState((prev) => ({
      ...prev,
      applications: [{ ...app, id: `app-${Date.now()}` }, ...prev.applications],
    }));
  };

  const updateApplication = (id: string, updates: Partial<InternshipApplication>) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) => (a.id === id ? { ...a, ...updates } : a)),
    }));
  };

  const deleteApplication = (id: string) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.filter((a) => a.id !== id),
    }));
  };

  const trackOpening = (opening: InternshipOpening) => {
    setState((prev) => {
      const exists = prev.applications.some(
        (a) => a.company === opening.company && a.role === opening.role
      );
      if (exists) return prev;
      const newApp: InternshipApplication = {
        id: `app-${Date.now()}`,
        company: opening.company,
        role: opening.role,
        location: opening.location,
        type: opening.type,
        status: ApplicationStatus.Interested,
        appliedDate: '',
        deadline: opening.deadline,
        compensation: opening.compensation,
        notes: `Requirements: ${opening.requirements.join(', ')}`,
        link: opening.link,
      };
      return {
        ...prev,
        applications: [newApp, ...prev.applications],
      };
    });
  };

  const updateInterviewPrep = (id: string, userAnswer: string, practiced: boolean) => {
    setState((prev) => ({
      ...prev,
      interviewPrep: prev.interviewPrep.map((item) =>
        item.id === id ? { ...item, userAnswer, practiced } : item
      ),
    }));
  };

  // Assistant
  const sendAssistantMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: AssistantMessage = {
      id: `msg-u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: nowLabel,
    };
    const replyPayload = buildSimulatedAssistantReply(trimmed, state);
    const assistantMsg: AssistantMessage = {
      id: `msg-a-${Date.now() + 1}`,
      sender: 'assistant',
      timestamp: nowLabel,
      ...replyPayload,
    };
    setState((prev) => ({
      ...prev,
      assistantMessages: [...prev.assistantMessages, userMsg, assistantMsg],
    }));
  };

  const clearAssistantHistory = () => {
    setState((prev) => ({
      ...prev,
      assistantMessages: [
        {
          id: `msg-reset-${Date.now()}`,
          sender: 'assistant',
          text: `Chat cleared. Ask me anything about your ${
            CAREERS_DATA.find((c) => c.id === prev.profile.targetCareerId)?.title || 'career'
          } roadmap, courses, projects, resume, or internship prep.`,
          timestamp: 'Now',
        },
      ],
    }));
  };

  // Settings
  const updateSettings = (updates: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));
  };

  const resetDemoData = () => {
    setState(INITIAL_DEMO_STATE);
  };

  const clearAllData = () => {
    const blank = createBlankStudentState(
      state.profile.fullName,
      state.profile.email,
      state.profile.university,
      state.profile.major
    );
    setState(blank);
  };

  const exportAllData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `careeros-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <CareerContext.Provider
      value={{
        state,
        activePage,
        setActivePage,
        notifications,
        unreadCount,
        markNotificationRead,
        markAllNotificationsRead,
        loginDemo,
        loginWithEmail,
        registerStudent,
        logout,
        updateProfile,
        toggleInterest,
        toggleProfileSkill,
        setTargetCareer,
        toggleSavedCareer,
        updateAssessment,
        addRoadmapTask,
        updateRoadmapTask,
        deleteRoadmapTask,
        toggleCourseBookmark,
        enrollCourse,
        updateCourseProgress,
        toggleLessonComplete,
        saveCourseQuizScore,
        addProject,
        updateProject,
        deleteProject,
        toggleOpportunityBookmark,
        setOpportunityStatus,
        addOpportunityToRoadmap,
        updateResume,
        toggleSavedJob,
        addApplication,
        updateApplication,
        deleteApplication,
        trackOpening,
        updateInterviewPrep,
        sendAssistantMessage,
        clearAssistantHistory,
        updateSettings,
        resetDemoData,
        clearAllData,
        exportAllData,
      }}
    >
      {children}
    </CareerContext.Provider>
  );
};

export function useCareer(): CareerContextValue {
  const ctx = useContext(CareerContext);
  if (!ctx) throw new Error('useCareer must be used inside CareerProvider');
  return ctx;
}
