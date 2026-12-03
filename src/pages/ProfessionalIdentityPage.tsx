import React, { useState } from 'react';
import { Download, Plus, Printer, Trash2, Wand2 } from 'lucide-react';
import { CAREERS_DATA } from '../data/sampleData';
import { useCareer } from '../context/CareerContext';

export const ProfessionalIdentityPage: React.FC = () => {
  const { state, updateResume } = useCareer();
  const { resume } = state;

  const [mobileTab, setMobileTab] = useState<'editor' | 'preview'>('editor');
  const [newSkill, setNewSkill] = useState('');
  const [newAchievement, setNewAchievement] = useState('');
  const [summaryTone, setSummaryTone] = useState<'engineering' | 'design' | 'analytics'>(
    'engineering'
  );

  const targetCareer =
    CAREERS_DATA.find((c) => c.id === state.profile.targetCareerId) || CAREERS_DATA[0];

  const handleGenerateSummary = () => {
    const topSkills = resume.skills.slice(0, 4).join(', ') || 'modern tools';
    const degree = resume.education[0]?.degree || state.profile.major;
    const school = resume.education[0]?.school || state.profile.university;
    const projectCount = state.projects.length;

    let generated = '';
    if (summaryTone === 'engineering') {
      generated = `${degree} student at ${school} with hands-on experience building reliable, accessible applications using ${topSkills}. Delivered ${projectCount} documented software project${
        projectCount === 1 ? '' : 's'
      } and seeking a ${targetCareer.title} internship to contribute clean, well-tested code.`;
    } else if (summaryTone === 'design') {
      generated = `Human-centered ${degree} student at ${school} focused on clear information architecture, accessibility, and interactive prototyping with ${topSkills}. Built ${projectCount} portfolio case stud${
        projectCount === 1 ? 'y' : 'ies'
      } bridging user discovery and engineering execution.`;
    } else {
      generated = `Analytical ${degree} student at ${school} turning operational datasets into clear recommendations using ${topSkills}. Experienced in structured problem solving across ${projectCount} portfolio project${
        projectCount === 1 ? '' : 's'
      } and targeting a ${targetCareer.title} role.`;
    }
    updateResume({ summary: generated });
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const s = newSkill.trim();
    if (!s || resume.skills.includes(s)) return;
    updateResume({ skills: [...resume.skills, s] });
    setNewSkill('');
  };

  const handleRemoveSkill = (skill: string) => {
    updateResume({ skills: resume.skills.filter((s) => s !== skill) });
  };

  const handleAddAchievement = (e: React.FormEvent) => {
    e.preventDefault();
    const a = newAchievement.trim();
    if (!a) return;
    updateResume({ achievements: [...resume.achievements, a] });
    setNewAchievement('');
  };

  const handleRemoveAchievement = (idx: number) => {
    updateResume({ achievements: resume.achievements.filter((_, i) => i !== idx) });
  };

  const handleAddEducation = () => {
    updateResume({
      education: [
        ...resume.education,
        {
          id: `edu-${Date.now()}`,
          school: 'University Name',
          degree: 'B.S. in Major',
          period: '2024 – 2028',
          gpa: '',
          highlights: '',
        },
      ],
    });
  };

  const handleUpdateEducation = (
    id: string,
    field: 'school' | 'degree' | 'period' | 'gpa' | 'highlights',
    value: string
  ) => {
    updateResume({
      education: resume.education.map((ed) => (ed.id === id ? { ...ed, [field]: value } : ed)),
    });
  };

  const handleRemoveEducation = (id: string) => {
    updateResume({ education: resume.education.filter((ed) => ed.id !== id) });
  };

  const handleAddExperience = () => {
    updateResume({
      experience: [
        ...resume.experience,
        {
          id: `exp-${Date.now()}`,
          role: 'Role Title',
          organization: 'Organization',
          period: 'May 2026 – Aug 2026',
          location: 'City, State',
          bullets: 'Describe measurable technical or product outcomes...',
        },
      ],
    });
  };

  const handleUpdateExperience = (
    id: string,
    field: 'role' | 'organization' | 'period' | 'location' | 'bullets',
    value: string
  ) => {
    updateResume({
      experience: resume.experience.map((ex) => (ex.id === id ? { ...ex, [field]: value } : ex)),
    });
  };

  const handleRemoveExperience = (id: string) => {
    updateResume({ experience: resume.experience.filter((ex) => ex.id !== id) });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(resume, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${resume.fullName.toLowerCase().replace(/\s+/g, '-')}-resume.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const featuredProjects = state.projects.filter((p) => p.featured);

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#1E293B] sm:text-3xl">
            Professional Identity
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Build your student resume, generate a tailored professional summary, and print or save
            as PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#1E293B] hover:bg-[#F8FAFC] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4338CA] whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Download / Print PDF</span>
          </button>
        </div>
      </div>

      {/* Mobile Tab Switcher */}
      <div className="no-print grid grid-cols-2 gap-1 rounded-lg border border-[#E2E8F0] bg-white p-1 xl:hidden">
        <button
          type="button"
          onClick={() => setMobileTab('editor')}
          className={`rounded-md py-2 text-xs font-semibold ${
            mobileTab === 'editor' ? 'bg-[#4F46E5] text-white' : 'text-[#64748B]'
          }`}
        >
          Resume Editor
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={`rounded-md py-2 text-xs font-semibold ${
            mobileTab === 'preview' ? 'bg-[#4F46E5] text-white' : 'text-[#64748B]'
          }`}
        >
          Live Document Preview
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Editor Column */}
        <div
          className={`no-print space-y-6 xl:col-span-6 ${
            mobileTab === 'editor' ? 'block' : 'hidden xl:block'
          }`}
        >
          {/* Contact & Summary Generator */}
          <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-[#1E293B]">
              Header & Professional Summary
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#64748B]">Full Name</label>
                <input
                  type="text"
                  value={resume.fullName}
                  onChange={(e) => updateResume({ fullName: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#64748B]">Headline</label>
                <input
                  type="text"
                  value={resume.headline}
                  onChange={(e) => updateResume({ headline: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#64748B]">Email</label>
                <input
                  type="email"
                  value={resume.email}
                  onChange={(e) => updateResume({ email: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#64748B]">Phone</label>
                <input
                  type="text"
                  value={resume.phone}
                  onChange={(e) => updateResume({ phone: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#64748B]">Location</label>
                <input
                  type="text"
                  value={resume.location}
                  onChange={(e) => updateResume({ location: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#64748B]">GitHub / Portfolio</label>
                <input
                  type="text"
                  value={resume.github}
                  onChange={(e) => updateResume({ github: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-[#EFF6FF]/60 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#1E293B]">
                  Summary Template Generator
                </span>
                <div className="flex items-center gap-2">
                  <select
                    value={summaryTone}
                    onChange={(e) =>
                      setSummaryTone(e.target.value as 'engineering' | 'design' | 'analytics')
                    }
                    aria-label="Summary template tone"
                    className="rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs outline-none focus:border-[#4F46E5]"
                  >
                    <option value="engineering">Engineering & Builder</option>
                    <option value="design">Design & UX</option>
                    <option value="analytics">Data & Strategy</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleGenerateSummary}
                    className="inline-flex items-center gap-1 rounded-md bg-[#4F46E5] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#4338CA]"
                  >
                    <Wand2 className="h-3 w-3" />
                    <span>Generate</span>
                  </button>
                </div>
              </div>
              <textarea
                rows={3}
                value={resume.summary}
                onChange={(e) => updateResume({ summary: e.target.value })}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
              />
            </div>
          </section>

          {/* Education */}
          <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#1E293B]">Education</h2>
              <button
                type="button"
                onClick={handleAddEducation}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:text-[#4338CA]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Education</span>
              </button>
            </div>

            <div className="space-y-4">
              {resume.education.map((ed) => (
                <div
                  key={ed.id}
                  className="space-y-2.5 border-t border-[#E2E8F0] pt-4 first:border-t-0 first:pt-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={ed.school}
                      onChange={(e) => handleUpdateEducation(ed.id, 'school', e.target.value)}
                      placeholder="University"
                      className="w-full rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm font-medium outline-none focus:border-[#4F46E5]"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveEducation(ed.id)}
                      aria-label="Remove education entry"
                      className="rounded-lg p-1.5 text-[#64748B] hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      value={ed.degree}
                      onChange={(e) => handleUpdateEducation(ed.id, 'degree', e.target.value)}
                      placeholder="Degree & Major"
                      className="sm:col-span-2 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs outline-none focus:border-[#4F46E5]"
                    />
                    <input
                      type="text"
                      value={ed.period}
                      onChange={(e) => handleUpdateEducation(ed.id, 'period', e.target.value)}
                      placeholder="2023 – 2027"
                      className="rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs outline-none focus:border-[#4F46E5]"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      value={ed.gpa}
                      onChange={(e) => handleUpdateEducation(ed.id, 'gpa', e.target.value)}
                      placeholder="GPA (optional)"
                      className="rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs outline-none focus:border-[#4F46E5]"
                    />
                    <input
                      type="text"
                      value={ed.highlights}
                      onChange={(e) => handleUpdateEducation(ed.id, 'highlights', e.target.value)}
                      placeholder="Relevant coursework..."
                      className="sm:col-span-2 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs outline-none focus:border-[#4F46E5]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Experience */}
          <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#1E293B]">Experience</h2>
              <button
                type="button"
                onClick={handleAddExperience}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:text-[#4338CA]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Experience</span>
              </button>
            </div>

            <div className="space-y-4">
              {resume.experience.map((ex) => (
                <div
                  key={ex.id}
                  className="space-y-2.5 border-t border-[#E2E8F0] pt-4 first:border-t-0 first:pt-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={ex.role}
                      onChange={(e) => handleUpdateExperience(ex.id, 'role', e.target.value)}
                      placeholder="Role Title"
                      className="w-full rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm font-medium outline-none focus:border-[#4F46E5]"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveExperience(ex.id)}
                      aria-label="Remove experience entry"
                      className="rounded-lg p-1.5 text-[#64748B] hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      value={ex.organization}
                      onChange={(e) => handleUpdateExperience(ex.id, 'organization', e.target.value)}
                      placeholder="Organization"
                      className="rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs outline-none focus:border-[#4F46E5]"
                    />
                    <input
                      type="text"
                      value={ex.period}
                      onChange={(e) => handleUpdateExperience(ex.id, 'period', e.target.value)}
                      placeholder="Dates"
                      className="rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs outline-none focus:border-[#4F46E5]"
                    />
                    <input
                      type="text"
                      value={ex.location}
                      onChange={(e) => handleUpdateExperience(ex.id, 'location', e.target.value)}
                      placeholder="Location"
                      className="rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs outline-none focus:border-[#4F46E5]"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={ex.bullets}
                    onChange={(e) => handleUpdateExperience(ex.id, 'bullets', e.target.value)}
                    placeholder="Key accomplishments and metrics..."
                    className="w-full rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs outline-none focus:border-[#4F46E5]"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Achievements */}
          <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-[#1E293B]">
              Achievements & Honors
            </h2>
            <form onSubmit={handleAddAchievement} className="flex gap-2">
              <input
                type="text"
                value={newAchievement}
                onChange={(e) => setNewAchievement(e.target.value)}
                placeholder="e.g., 1st Place Regional Hackathon 2026..."
                className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm outline-none focus:border-[#4F46E5]"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#4F46E5] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#4338CA]"
              >
                Add
              </button>
            </form>
            <div className="space-y-2 pt-1">
              {resume.achievements.map((ach, idx) => (
                <div
                  key={`${ach}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#1E293B]"
                >
                  <span>{ach}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveAchievement(idx)}
                    aria-label="Remove achievement"
                    className="text-[#64748B] hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Skills */}
          <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-[#1E293B]">Skills</h2>
            <form onSubmit={handleAddSkill} className="flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="Add a skill (e.g., GraphQL)..."
                className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm outline-none focus:border-[#4F46E5]"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#4F46E5] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#4338CA]"
              >
                Add
              </button>
            </form>
            <div className="flex flex-wrap gap-2 pt-1">
              {resume.skills.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
                  title="Click to remove skill"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#1E293B] hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                >
                  <span>{skill}</span>
                  <span aria-hidden="true">×</span>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Live Document Preview Column */}
        <div
          className={`xl:col-span-6 ${mobileTab === 'preview' ? 'block' : 'hidden xl:block'}`}
        >
          <div className="sticky top-20 rounded-xl border border-[#E2E8F0] bg-white p-8 shadow-xs print:border-0 print:shadow-none">
            <div className="border-b border-[#1E293B]/20 pb-4">
              <h2 className="font-display text-2xl font-bold text-[#1E293B]">
                {resume.fullName || 'Your Name'}
              </h2>
              <p className="mt-0.5 text-sm font-medium text-[#4F46E5]">{resume.headline}</p>
              <p className="mt-2 text-xs text-[#64748B]">
                {[resume.email, resume.phone, resume.location, resume.github]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>

            {resume.summary && (
              <div className="mt-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Summary
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#1E293B]">{resume.summary}</p>
              </div>
            )}

            {resume.education.length > 0 && (
              <div className="mt-5">
                <h3 className="border-b border-[#E2E8F0] pb-1 text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Education
                </h3>
                <div className="mt-2.5 space-y-3">
                  {resume.education.map((ed) => (
                    <div key={ed.id}>
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="font-bold text-[#1E293B]">{ed.school}</span>
                        <span className="font-mono text-[#64748B] shrink-0">{ed.period}</span>
                      </div>
                      <p className="text-xs text-[#1E293B]">
                        {ed.degree}
                        {state.settings.showGpaOnResume && ed.gpa ? ` · GPA: ${ed.gpa}` : ''}
                      </p>
                      {ed.highlights && (
                        <p className="mt-0.5 text-xs text-[#64748B]">{ed.highlights}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {resume.experience.length > 0 && (
              <div className="mt-5">
                <h3 className="border-b border-[#E2E8F0] pb-1 text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Experience
                </h3>
                <div className="mt-2.5 space-y-3.5">
                  {resume.experience.map((ex) => (
                    <div key={ex.id}>
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="font-bold text-[#1E293B]">
                          {ex.role} — <span className="font-medium">{ex.organization}</span>
                        </span>
                        <span className="font-mono text-[#64748B] shrink-0">{ex.period}</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#64748B]">{ex.bullets}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {featuredProjects.length > 0 && (
              <div className="mt-5">
                <h3 className="border-b border-[#E2E8F0] pb-1 text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Project Highlights
                </h3>
                <div className="mt-2.5 space-y-2.5">
                  {featuredProjects.map((proj) => (
                    <div key={proj.id}>
                      <p className="text-xs font-bold text-[#1E293B]">
                        {proj.title}{' '}
                        <span className="font-normal text-[#64748B]">
                          ({proj.skills.slice(0, 3).join(', ')})
                        </span>
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#64748B]">
                        {proj.summary}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {resume.achievements.length > 0 && (
              <div className="mt-5">
                <h3 className="border-b border-[#E2E8F0] pb-1 text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Achievements
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#1E293B]">
                  {resume.achievements.map((ach, idx) => (
                    <li key={`${ach}-${idx}`}>{ach}</li>
                  ))}
                </ul>
              </div>
            )}

            {resume.skills.length > 0 && (
              <div className="mt-5">
                <h3 className="border-b border-[#E2E8F0] pb-1 text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Technical & Core Skills
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#1E293B]">
                  {resume.skills.join(' · ')}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
