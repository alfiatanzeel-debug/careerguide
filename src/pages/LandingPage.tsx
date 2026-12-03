import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { CAREERS_DATA } from '../data/sampleData';
import { useCareer } from '../context/CareerContext';
import { PageId } from '../types';
import { AuthModal } from '../components/AuthModal';

export const LandingPage: React.FC = () => {
  const { state, setActivePage, loginDemo, setTargetCareer } = useCareer();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [selectedPreviewCareerId, setSelectedPreviewCareerId] = useState(CAREERS_DATA[0].id);

  const previewCareer =
    CAREERS_DATA.find((c) => c.id === selectedPreviewCareerId) || CAREERS_DATA[0];

  const handlePrimaryStart = () => {
    if (state.isAuthenticated) {
      setActivePage(PageId.Dashboard);
    } else {
      setAuthMode('register');
      setAuthModalOpen(true);
    }
  };

  const handleTryDemo = () => {
    loginDemo();
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-tight text-[#1E293B] whitespace-nowrap shrink-0"
          >
            CareerOS
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#64748B]">
            <a
              href="#capabilities"
              className="transition-colors hover:text-[#1E293B] whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#careers"
              className="transition-colors hover:text-[#1E293B] whitespace-nowrap shrink-0"
            >
              Careers
            </a>
            <a
              href="#roadmap"
              className="transition-colors hover:text-[#1E293B] whitespace-nowrap shrink-0"
            >
              Roadmap
            </a>
            <a
              href="#stories"
              className="transition-colors hover:text-[#1E293B] whitespace-nowrap shrink-0"
            >
              Outcomes
            </a>
          </nav>

          <div className="shrink-0">
            {state.isAuthenticated ? (
              <button
                type="button"
                onClick={() => setActivePage(PageId.Dashboard)}
                className="rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4338CA] whitespace-nowrap shrink-0"
              >
                Open Workspace
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthModalOpen(true);
                }}
                className="rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4338CA] whitespace-nowrap shrink-0"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-6 pt-12 pb-10 md:pt-16 md:pb-14">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-medium text-[#4F46E5]">
                Student Career Development Platform
              </p>
              <h1
                className="mt-3 font-display font-bold tracking-tight text-[#1E293B] text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.35rem)', lineHeight: 1.12 }}
              >
                Transform Career Confusion into Career Clarity.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#64748B]">
                CareerOS brings career discovery, phase-by-phase learning roadmaps, project
                portfolios, resume editing, and internship tracking into one calm, browser-saved
                student workspace.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handlePrimaryStart}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#4F46E5] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#4338CA] whitespace-nowrap"
                >
                  <span>
                    {state.isAuthenticated ? 'Continue to Dashboard' : 'Start Your Career Plan'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleTryDemo}
                  className="rounded-lg border border-[#E2E8F0] bg-white px-5 py-3 text-sm font-semibold text-[#1E293B] transition-colors hover:border-[#4F46E5]/40 hover:bg-[#EFF6FF] whitespace-nowrap"
                >
                  Explore Live Student Demo
                </button>
              </div>

              <p className="mt-5 text-xs text-[#64748B]">
                Works immediately in your browser · No external account required · Saved automatically
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#EFF6FF]">
                <img
                  src="/src/assets/images/hero_careeros_workspace_1796288983015.jpg"
                  alt="Bright university studio desk with a laptop showing student analytics and career planning notes"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-Column Proof Strip */}
          <div className="mt-12 grid grid-cols-2 gap-4 rounded-xl border border-[#E2E8F0] bg-white p-6 md:grid-cols-4">
            <div className="border-r-0 md:border-r border-[#E2E8F0] pr-4">
              <p className="font-mono text-2xl font-semibold text-[#1E293B] tabular-nums">10</p>
              <p className="mt-1 text-sm text-[#64748B]">Curated technical & design career paths</p>
            </div>
            <div className="border-r-0 md:border-r border-[#E2E8F0] md:px-4">
              <p className="font-mono text-2xl font-semibold text-[#1E293B] tabular-nums">4 Phases</p>
              <p className="mt-1 text-sm text-[#64748B]">Structured roadmap from foundations to launch</p>
            </div>
            <div className="border-r-0 md:border-r border-[#E2E8F0] md:px-4">
              <p className="font-mono text-2xl font-semibold text-[#1E293B] tabular-nums">12+</p>
              <p className="mt-1 text-sm text-[#64748B]">Trackable courses with module checklists</p>
            </div>
            <div className="md:pl-4">
              <p className="font-mono text-2xl font-semibold text-[#1E293B] tabular-nums">8 Modules</p>
              <p className="mt-1 text-sm text-[#64748B]">Connected portfolio, resume, and job tracker</p>
            </div>
          </div>
        </section>

        {/* Core Capabilities Bento Grid */}
        <section id="capabilities" className="mx-auto max-w-6xl px-6 py-14 border-t border-[#E2E8F0]">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#4F46E5]">Workspace Modules</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#1E293B] text-balance">
              Everything required to turn academic interests into career readiness.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="md:col-span-2 rounded-xl border border-[#E2E8F0] bg-white p-7">
              <p className="text-sm font-semibold text-[#4F46E5]">01. Career Discovery & Fit</p>
              <h3 className="mt-2 font-display text-xl font-bold text-[#1E293B]">
                Compare roles by daily responsibilities, skills, and interest alignment
              </h3>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#64748B]">
                Select your interests across engineering, design, data, and product. CareerOS
                calculates role alignment, breaks down required entry-level competencies, and builds
                starter roadmap milestones in one click.
              </p>
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-[#E2E8F0] pt-4 text-xs text-[#64748B]">
                <span>Software Engineering</span>
                <span>·</span>
                <span>Product Design</span>
                <span>·</span>
                <span>Data Analytics</span>
                <span>·</span>
                <span>Machine Learning</span>
                <span>·</span>
                <span>Product Management</span>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#EFF6FF] p-7">
              <p className="text-sm font-semibold text-[#4F46E5]">02. Phase Roadmaps</p>
              <h3 className="mt-2 font-display text-xl font-bold text-[#1E293B]">
                Track every milestone with clear deadlines
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
                Organize tasks across Foundations, Core Skills, Portfolio, and Career Launch with
                priority levels and real-time completion charts.
              </p>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#F5F3FF] p-7">
              <p className="text-sm font-semibold text-[#4F46E5]">03. Build & Showcase</p>
              <h3 className="mt-2 font-display text-xl font-bold text-[#1E293B]">
                Publish clean project case studies
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
                Document your role, technical stack, live links, and toggle featured projects into a
                shareable student portfolio preview.
              </p>
            </div>

            <div className="md:col-span-2 rounded-xl border border-[#E2E8F0] bg-white p-7">
              <p className="text-sm font-semibold text-[#4F46E5]">
                04. Professional Identity & Application Tracker
              </p>
              <h3 className="mt-2 font-display text-xl font-bold text-[#1E293B]">
                Edit your 1-page resume alongside your internship pipeline
              </h3>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#64748B]">
                Maintain education, experience, and skills in a live printable resume editor while
                tracking saved, applied, and interviewing internships—complete with behavioral and
                technical interview prep notes.
              </p>
            </div>
          </div>
        </section>

        {/* Interactive Career Path Explorer Preview */}
        <section id="careers" className="mx-auto max-w-6xl px-6 py-14 border-t border-[#E2E8F0]">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-medium text-[#4F46E5]">Interactive Preview</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#1E293B]">
                Preview a career track before entering
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setTargetCareer(previewCareer.id, true);
                loginDemo();
                setActivePage(PageId.Discover);
              }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#4F46E5] hover:text-[#4338CA] whitespace-nowrap"
            >
              <span>Explore all 10 career tracks</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-2 lg:col-span-4">
              {CAREERS_DATA.slice(0, 5).map((career) => {
                const isSelected = career.id === selectedPreviewCareerId;
                return (
                  <button
                    key={career.id}
                    type="button"
                    onClick={() => setSelectedPreviewCareerId(career.id)}
                    className={`w-full rounded-xl border px-4 py-3.5 text-left transition-colors ${
                      isSelected
                        ? 'border-[#4F46E5] bg-[#EFF6FF] text-[#1E293B]'
                        : 'border-[#E2E8F0] bg-white text-[#64748B] hover:border-slate-300 hover:text-[#1E293B]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-semibold text-[#1E293B]">
                        {career.title}
                      </span>
                      <span className="text-xs text-[#64748B]">{career.category}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-7 lg:col-span-8">
              <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E2E8F0] pb-4">
                <div>
                  <p className="text-xs font-medium text-[#4F46E5]">{previewCareer.category}</p>
                  <h3 className="mt-1 font-display text-2xl font-bold text-[#1E293B]">
                    {previewCareer.title}
                  </h3>
                </div>
                <div className="text-right">
                  <p className="font-mono text-sm font-semibold text-[#1E293B] tabular-nums">
                    {previewCareer.entrySalaryRange}
                  </p>
                  <p className="text-xs text-[#64748B]">{previewCareer.growthOutlook}</p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#1E293B]">{previewCareer.summary}</p>
              <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                <strong className="font-medium text-[#1E293B]">Typical day: </strong>
                {previewCareer.dayToDay}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Core Skills
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-sm text-[#1E293B]">
                    {previewCareer.coreSkills.map((skill) => (
                      <li key={skill} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[#4F46E5] shrink-0" />
                        <span>{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Starter Milestones
                  </p>
                  <ul className="mt-2.5 space-y-2 text-sm text-[#64748B]">
                    {previewCareer.starterTasks.map((task) => (
                      <li key={task.title} className="leading-snug">
                        <span className="font-medium text-[#1E293B]">{task.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end border-t border-[#E2E8F0] pt-5">
                <button
                  type="button"
                  onClick={() => {
                    setTargetCareer(previewCareer.id, true);
                    loginDemo();
                    setActivePage(PageId.Roadmap);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4338CA]"
                >
                  <span>Start {previewCareer.title} Roadmap</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Roadmap Flow Overview */}
        <section id="roadmap" className="mx-auto max-w-6xl px-6 py-14 border-t border-[#E2E8F0]">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#4F46E5]">How Students Progress</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#1E293B]">
              Four clear phases from exploration to internship offers
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: 'Phase 01',
                title: 'Foundations',
                desc: 'Select interests, benchmark core technical or design concepts, and set weekly study targets.',
              },
              {
                step: 'Phase 02',
                title: 'Core Skills',
                desc: 'Complete curated courses, track module completion, and build fluency in real workflows.',
              },
              {
                step: 'Phase 03',
                title: 'Portfolio & Projects',
                desc: 'Ship documented projects in Project Studio and publish featured case studies.',
              },
              {
                step: 'Phase 04',
                title: 'Career Launch',
                desc: 'Refine your resume, apply to fellowships and internships, and practice interview prompts.',
              },
            ].map((phase) => (
              <div key={phase.step} className="rounded-xl border border-[#E2E8F0] bg-white p-6">
                <p className="font-mono text-xs font-medium text-[#4F46E5]">{phase.step}</p>
                <h3 className="mt-2 font-display text-lg font-bold text-[#1E293B]">{phase.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{phase.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Outcomes / Testimonials */}
        <section id="stories" className="mx-auto max-w-6xl px-6 py-14 border-t border-[#E2E8F0]">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#4F46E5]">Student Outcomes</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#1E293B]">
              Built for clarity during busy academic terms
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
              <p className="text-sm leading-relaxed text-[#1E293B]">
                "Before using a structured roadmap, I kept hopping between random tutorials. Seeing
                my 4-phase milestones next to two portfolio projects helped me land my first summer
                frontend interview."
              </p>
              <div className="mt-5 border-t border-[#E2E8F0] pt-4">
                <p className="text-sm font-semibold text-[#1E293B]">Elena Park</p>
                <p className="text-xs text-[#64748B]">B.S. Computer Science ’27 · UC San Diego</p>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
              <p className="text-sm leading-relaxed text-[#1E293B]">
                "Tracking fellowship deadlines and tailoring my resume bullets inside one place cut
                my application prep time in half during midterms."
              </p>
              <div className="mt-5 border-t border-[#E2E8F0] pt-4">
                <p className="text-sm font-semibold text-[#1E293B]">Marcus Chen</p>
                <p className="text-xs text-[#64748B]">Information Systems ’26 · Georgia Tech</p>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
              <p className="text-sm leading-relaxed text-[#1E293B]">
                "Having my UX case studies, interview STAR notes, and design system coursework in
                one clean light workspace made portfolio reviews straightforward."
              </p>
              <div className="mt-5 border-t border-[#E2E8F0] pt-4">
                <p className="text-sm font-semibold text-[#1E293B]">Priya Nair</p>
                <p className="text-xs text-[#64748B]">Human-Computer Interaction ’27 · CMU</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 py-8 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-base font-bold text-[#1E293B]">CareerOS</p>
            <p className="mt-1 text-xs text-[#64748B]">
              Student career planning prototype · LocalStorage persistence enabled
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-sm text-[#64748B]">
            <button
              type="button"
              onClick={handleTryDemo}
              className="font-medium text-[#4F46E5] hover:text-[#4338CA]"
            >
              Open Student Demo
            </button>
            <a href="#capabilities" className="hover:text-[#1E293B]">
              Capabilities
            </a>
            <a href="#careers" className="hover:text-[#1E293B]">
              Careers
            </a>
          </div>
        </div>
      </footer>

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authMode}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
};
