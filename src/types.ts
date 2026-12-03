export enum PageId {
  Landing = 'landing',
  Dashboard = 'dashboard',
  Discover = 'discover',
  Roadmap = 'roadmap',
  Learn = 'learn',
  Projects = 'projects',
  Opportunities = 'opportunities',
  Identity = 'identity',
  Internships = 'internships',
  Assistant = 'assistant',
  Profile = 'profile',
  Settings = 'settings',
}

export enum RoadmapPhase {
  Foundations = 'Phase 1: Foundations',
  CoreSkills = 'Phase 2: Core Skills',
  Portfolio = 'Phase 3: Portfolio & Projects',
  Launch = 'Phase 4: Career Launch',
}

export enum TaskStatus {
  Todo = 'Todo',
  InProgress = 'In Progress',
  Completed = 'Completed',
}

export enum TaskPriority {
  High = 'High',
  Medium = 'Medium',
  Low = 'Low',
}

export enum ApplicationStatus {
  Interested = 'Interested',
  Applied = 'Applied',
  Interview = 'Interview',
  Accepted = 'Accepted',
  Rejected = 'Rejected',
}

export enum ProjectStatus {
  Planning = 'Planning',
  InProgress = 'In Progress',
  Completed = 'Completed',
}

export type ProjectCategory = 'Web App' | 'UI/UX Design' | 'Data & ML' | 'Mobile' | 'Research';

export interface StudentProfile {
  id: string;
  fullName: string;
  email: string;
  university: string;
  major: string;
  graduationYear: string;
  location: string;
  bio: string;
  avatarUrl: string;
  interests: string[];
  skills: string[];
  targetCareerId: string;
  weeklyStudyHoursGoal: number;
  headline: string;
}

export interface AssessmentData {
  workStyle: 'Building Systems' | 'Designing Experiences' | 'Analyzing Data' | 'Leading Strategy';
  preferredEnvironment: 'Fast-Paced Startup' | 'Structured Product Team' | 'Research & Lab' | 'Consultative';
  strengths: string[];
  skillRatings: Record<string, number>;
  completed: boolean;
}

export interface CareerOption {
  id: string;
  title: string;
  category: 'Engineering' | 'Design' | 'Data & AI' | 'Product' | 'Business';
  summary: string;
  dayToDay: string;
  entrySalaryRange: string;
  growthOutlook: string;
  coreSkills: string[];
  learningRequirements: string[];
  interestTags: string[];
  starterTasks: {
    title: string;
    phase: RoadmapPhase;
    priority: TaskPriority;
    notes: string;
  }[];
}

export interface RoadmapTask {
  id: string;
  title: string;
  phase: RoadmapPhase;
  status: TaskStatus;
  priority: TaskPriority;
  targetDate: string;
  notes: string;
  careerId?: string;
}

export interface CourseLesson {
  id: string;
  title: string;
  duration: string;
  resourceNote: string;
}

export interface CourseQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Course {
  id: string;
  title: string;
  provider: string;
  category: 'Engineering' | 'Design' | 'Data & AI' | 'Product' | 'Career Prep';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  durationHours: number;
  modulesCount: number;
  description: string;
  skills: string[];
  relevantCareerIds: string[];
  lessons: CourseLesson[];
  quiz: CourseQuizQuestion[];
}

export interface CourseProgress {
  courseId: string;
  bookmarked: boolean;
  enrolled: boolean;
  progressPercent: number;
  completedModules: number;
  completedLessonIds: string[];
  quizScore?: number;
  lastUpdated: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  role: string;
  summary: string;
  skills: string[];
  status: ProjectStatus;
  featured: boolean;
  repoUrl: string;
  liveUrl: string;
  imageUrl?: string;
  updatedAt: string;
}

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  type: 'Hackathon' | 'Workshop' | 'Scholarship' | 'Competition' | 'Fellowship' | 'Student Event' | 'Research';
  location: string;
  deadline: string;
  award: string;
  description: string;
  eligibility: string;
  tags: string[];
  url: string;
}

export interface OpportunityInteraction {
  opportunityId: string;
  bookmarked: boolean;
  status: 'None' | 'Interested' | 'Applied';
}

export interface ResumeEducation {
  id: string;
  school: string;
  degree: string;
  period: string;
  gpa: string;
  highlights: string;
}

export interface ResumeExperience {
  id: string;
  role: string;
  organization: string;
  period: string;
  location: string;
  bullets: string;
}

export interface ResumeData {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  summary: string;
  skills: string[];
  achievements: string[];
  education: ResumeEducation[];
  experience: ResumeExperience[];
}

export interface InternshipApplication {
  id: string;
  company: string;
  role: string;
  location: string;
  type: 'Internship' | 'Co-op' | 'Full-Time';
  status: ApplicationStatus;
  appliedDate: string;
  deadline: string;
  compensation: string;
  notes: string;
  link: string;
}

export interface InternshipOpening {
  id: string;
  company: string;
  role: string;
  location: string;
  type: 'Internship' | 'Co-op' | 'Full-Time';
  compensation: string;
  deadline: string;
  category: 'Engineering' | 'Design' | 'Data & AI' | 'Product' | 'Business';
  description: string;
  requirements: string[];
  link: string;
}

export interface InterviewPrepItem {
  id: string;
  category: 'Behavioral' | 'Technical' | 'Portfolio & Case';
  question: string;
  tip: string;
  userAnswer: string;
  practiced: boolean;
}

export interface AssistantMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  actionPage?: PageId;
  actionLabel?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  dateLabel: string;
  read: boolean;
  targetPage: PageId;
}

export interface AppSettings {
  deadlineReminders: boolean;
  weeklyDigest: boolean;
  courseNudges: boolean;
  publicPortfolioEnabled: boolean;
  showGpaOnResume: boolean;
  compactTables: boolean;
}

export interface WeeklyStudyPoint {
  week: string;
  hours: number;
  tasksCompleted: number;
}

export interface CareerOSState {
  isAuthenticated: boolean;
  isDemoAccount: boolean;
  profile: StudentProfile;
  assessment: AssessmentData;
  savedCareerIds: string[];
  savedJobIds: string[];
  roadmapTasks: RoadmapTask[];
  courseProgress: Record<string, CourseProgress>;
  projects: ProjectItem[];
  opportunityInteractions: Record<string, OpportunityInteraction>;
  resume: ResumeData;
  applications: InternshipApplication[];
  interviewPrep: InterviewPrepItem[];
  assistantMessages: AssistantMessage[];
  readNotificationIds: string[];
  settings: AppSettings;
  weeklyStudyLog: WeeklyStudyPoint[];
}
