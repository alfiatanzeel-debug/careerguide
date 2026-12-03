import React, { useMemo, useState } from 'react';
import { ExternalLink, Eye, FolderKanban, Pencil, Plus, Star, Trash2, X } from 'lucide-react';
import { useCareer } from '../context/CareerContext';
import { ProjectCategory, ProjectItem, ProjectStatus } from '../types';

const PROJECT_CATEGORIES: ('All' | ProjectCategory)[] = [
  'All',
  'Web App',
  'UI/UX Design',
  'Data & ML',
  'Mobile',
  'Research',
];

const COVER_OPTIONS = [
  { label: 'No cover image (typographic card)', value: '' },
  {
    label: 'Wireframe & Code Desk',
    value: '/src/assets/images/project_showcase_code_1796288982994.jpg',
  },
  {
    label: 'Analytics & Notebook Desk',
    value: '/src/assets/images/project_showcase_data_1796288983281.jpg',
  },
];

export const ProjectsShowcasePage: React.FC = () => {
  const { state, addProject, updateProject, deleteProject } = useCareer();
  const [viewMode, setViewMode] = useState<'studio' | 'portfolio'>('studio');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ProjectCategory>('All');
  const [detailProject, setDetailProject] = useState<ProjectItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectItem | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('Web App');
  const [role, setRole] = useState('');
  const [summary, setSummary] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [status, setStatus] = useState<ProjectStatus>(ProjectStatus.InProgress);
  const [featured, setFeatured] = useState(true);
  const [repoUrl, setRepoUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [imageUrl, setImageUrl] = useState(COVER_OPTIONS[1].value);
  const [error, setError] = useState('');

  const filteredProjects = useMemo(() => {
    if (categoryFilter === 'All') return state.projects;
    return state.projects.filter((p) => p.category === categoryFilter);
  }, [state.projects, categoryFilter]);

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setCategory('Web App');
    setRole('Sole Developer');
    setSummary('');
    setSkillsText('TypeScript, React, Tailwind CSS');
    setStatus(ProjectStatus.InProgress);
    setFeatured(true);
    setRepoUrl('');
    setLiveUrl('');
    setImageUrl(COVER_OPTIONS[1].value);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (proj: ProjectItem) => {
    setEditing(proj);
    setTitle(proj.title);
    setCategory(proj.category || 'Web App');
    setRole(proj.role);
    setSummary(proj.summary);
    setSkillsText(proj.skills.join(', '));
    setStatus(proj.status);
    setFeatured(proj.featured);
    setRepoUrl(proj.repoUrl);
    setLiveUrl(proj.liveUrl);
    setImageUrl(proj.imageUrl || '');
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) {
      setError('Please provide both a project title and summary.');
      return;
    }
    const skills = skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      title: title.trim(),
      category,
      role: role.trim() || 'Builder',
      summary: summary.trim(),
      skills,
      status,
      featured,
      repoUrl: repoUrl.trim(),
      liveUrl: liveUrl.trim(),
      imageUrl: imageUrl.trim() || undefined,
    };

    if (editing) {
      updateProject(editing.id, payload);
    } else {
      addProject(payload);
    }
    setModalOpen(false);
  };

  const featuredProjects = state.projects.filter((p) => p.featured);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#1E293B] sm:text-3xl">
            Build & Showcase
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Manage active projects in your studio and preview your public portfolio gallery.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode('studio')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'studio'
                  ? 'bg-[#4F46E5] text-white'
                  : 'text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              <FolderKanban className="h-3.5 w-3.5" />
              <span>Project Studio</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('portfolio')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'portfolio'
                  ? 'bg-[#4F46E5] text-white'
                  : 'text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Portfolio Gallery</span>
            </button>
          </div>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4338CA] transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>New Project</span>
          </button>
        </div>
      </div>

      {viewMode === 'studio' ? (
        <>
          {/* Category Filter */}
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white p-1 w-fit">
            {PROJECT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  categoryFilter === cat
                    ? 'bg-[#4F46E5] text-white'
                    : 'text-[#64748B] hover:text-[#1E293B]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredProjects.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center">
              <p className="text-sm text-[#64748B]">
                No projects found in this category. Document coursework, hackathons, or independent
                builds.
              </p>
              <button
                type="button"
                onClick={openCreate}
                className="mt-4 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4338CA]"
              >
                Create Project
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {filteredProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#E2E8F0] bg-white"
                >
                  <div>
                    {proj.imageUrl ? (
                      <div className="aspect-4/3 w-full overflow-hidden border-b border-[#E2E8F0] bg-[#EFF6FF]">
                        <img
                          src={proj.imageUrl}
                          alt={proj.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-4/3 w-full flex-col justify-end border-b border-[#E2E8F0] bg-[#EFF6FF] p-6">
                        <p className="font-mono text-xs text-[#4F46E5]">
                          {proj.category} · {proj.status}
                        </p>
                        <p className="mt-1 font-display text-xl font-bold text-[#1E293B]">
                          {proj.title}
                        </p>
                      </div>
                    )}

                    <div className="p-6">
                      <div className="flex items-center justify-between gap-3 text-xs text-[#64748B]">
                        <span>
                          {proj.category} · {proj.role} · {proj.status}
                        </span>
                        <span className="font-mono tabular-nums">Updated {proj.updatedAt}</span>
                      </div>

                      <h2 className="mt-2 font-display text-xl font-bold text-[#1E293B]">
                        {proj.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{proj.summary}</p>
                      <p className="mt-3 text-xs text-[#64748B]">
                        <span className="font-medium text-[#1E293B]">Stack: </span>
                        {proj.skills.join(' · ')}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] px-6 py-3.5 bg-[#F8FAFC]">
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => updateProject(proj.id, { featured: !proj.featured })}
                        className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${
                          proj.featured ? 'text-[#4F46E5]' : 'text-[#64748B] hover:text-[#1E293B]'
                        }`}
                      >
                        <Star
                          className="h-3.5 w-3.5"
                          fill={proj.featured ? 'currentColor' : 'none'}
                        />
                        <span>{proj.featured ? 'Featured' : 'Feature'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDetailProject(proj)}
                        className="text-xs font-medium text-[#1E293B] hover:text-[#4F46E5]"
                      >
                        View Details
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(proj)}
                        aria-label="Edit project"
                        className="rounded-lg border border-[#E2E8F0] bg-white p-1.5 text-[#64748B] hover:text-[#1E293B]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProject(proj.id)}
                        aria-label="Delete project"
                        className="rounded-lg border border-[#E2E8F0] bg-white p-1.5 text-[#64748B] hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        /* Portfolio Gallery Preview */
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-10">
          <div className="flex flex-col gap-5 border-b border-[#E2E8F0] pb-8 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <img
                src={state.profile.avatarUrl}
                alt={state.profile.fullName}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-xl object-cover border border-[#E2E8F0]"
              />
              <div>
                <h2 className="font-display text-2xl font-bold text-[#1E293B]">
                  {state.profile.fullName}
                </h2>
                <p className="text-sm text-[#4F46E5] font-medium">{state.profile.headline}</p>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  {state.profile.university} · {state.profile.location}
                </p>
              </div>
            </div>
            <div className="text-xs text-[#64748B] sm:text-right">
              <p>{state.profile.email}</p>
              {state.resume.github && <p className="mt-1">{state.resume.github}</p>}
            </div>
          </div>

          <p className="mt-6 max-w-3xl text-sm leading-relaxed text-[#64748B]">
            {state.profile.bio}
          </p>

          <div className="mt-8">
            <h3 className="font-display text-lg font-bold text-[#1E293B]">
              Featured Projects ({featuredProjects.length})
            </h3>

            {featuredProjects.length === 0 ? (
              <p className="mt-3 text-sm text-[#64748B]">
                No projects are marked as featured yet. Toggle “Featured” on any project in Project
                Studio.
              </p>
            ) : (
              <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
                {featuredProjects.map((proj) => (
                  <article
                    key={proj.id}
                    className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]"
                  >
                    {proj.imageUrl && (
                      <div className="aspect-4/3 w-full overflow-hidden border-b border-[#E2E8F0]">
                        <img
                          src={proj.imageUrl}
                          alt={proj.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-5">
                      <p className="text-xs text-[#64748B]">
                        {proj.category} · {proj.role} · {proj.status}
                      </p>
                      <h4 className="mt-1 font-display text-lg font-bold text-[#1E293B]">
                        {proj.title}
                      </h4>
                      <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{proj.summary}</p>
                      <p className="mt-3 text-xs text-[#64748B]">{proj.skills.join(' · ')}</p>

                      {(proj.liveUrl || proj.repoUrl) && (
                        <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium text-[#4F46E5]">
                          {proj.liveUrl && (
                            <a
                              href={proj.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 hover:underline"
                            >
                              <span>Live Demo</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                          {proj.repoUrl && (
                            <a
                              href={proj.repoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 hover:underline"
                            >
                              <span>Source Code</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* View Project Details Modal */}
      {detailProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-3">
              <div>
                <p className="text-xs font-medium text-[#4F46E5]">
                  {detailProject.category} · {detailProject.status}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-[#1E293B]">
                  {detailProject.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailProject(null)}
                aria-label="Close project details"
                className="rounded-lg p-1 text-[#64748B] hover:bg-[#F8FAFC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {detailProject.imageUrl && (
              <div className="mt-4 aspect-4/3 w-full overflow-hidden rounded-lg border border-[#E2E8F0]">
                <img
                  src={detailProject.imageUrl}
                  alt={detailProject.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="mt-4 space-y-3 text-sm">
              <p className="text-xs text-[#64748B]">
                Role: <span className="font-medium text-[#1E293B]">{detailProject.role}</span> ·
                Last updated{' '}
                <span className="font-mono tabular-nums">{detailProject.updatedAt}</span>
              </p>
              <p className="leading-relaxed text-[#1E293B]">{detailProject.summary}</p>
              <p className="text-xs text-[#64748B]">
                <span className="font-medium text-[#1E293B]">Technologies & Skills: </span>
                {detailProject.skills.join(' · ')}
              </p>

              {(detailProject.liveUrl || detailProject.repoUrl) && (
                <div className="flex flex-wrap gap-4 pt-2 text-xs font-semibold text-[#4F46E5]">
                  {detailProject.liveUrl && (
                    <a
                      href={detailProject.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:underline"
                    >
                      <span>Open Live Link</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {detailProject.repoUrl && (
                    <a
                      href={detailProject.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:underline"
                    >
                      <span>Open Repository</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-[#E2E8F0] pt-4">
              <button
                type="button"
                onClick={() => {
                  const p = detailProject;
                  setDetailProject(null);
                  openEdit(p);
                }}
                className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-xs font-semibold text-[#1E293B] hover:bg-[#F8FAFC]"
              >
                Edit Project
              </button>
              <button
                type="button"
                onClick={() => setDetailProject(null)}
                className="rounded-lg bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4338CA]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Project Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h2 className="font-display text-lg font-bold text-[#1E293B]">
                {editing ? 'Edit Project' : 'Create New Project'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-[#64748B] hover:bg-[#F8FAFC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#1E293B]">Project Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Campus Transit Accessibility Map"
                  className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-sm font-medium text-[#1E293B]">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ProjectCategory)}
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5]"
                  >
                    {PROJECT_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1E293B]">Your Role</label>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="Frontend Lead"
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1E293B]">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5]"
                  >
                    {Object.values(ProjectStatus).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1E293B]">
                  Description & Outcome
                </label>
                <textarea
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Describe the problem solved, architecture, and measurable results..."
                  className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1E293B]">
                  Technologies & Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  placeholder="React, TypeScript, Figma"
                  className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-[#1E293B]">Preset Cover</label>
                  <select
                    value={COVER_OPTIONS.some((o) => o.value === imageUrl) ? imageUrl : ''}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5]"
                  >
                    {COVER_OPTIONS.map((opt) => (
                      <option key={opt.label} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1E293B]">
                    Or Custom Image URL
                  </label>
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://... or /src/assets/..."
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-[#1E293B]">Repository URL</label>
                  <input
                    type="url"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1E293B]">Live Demo URL</label>
                  <input
                    type="url"
                    value={liveUrl}
                    onChange={(e) => setLiveUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-[#1E293B]">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="h-4 w-4 rounded border-[#CBD5E1] text-[#4F46E5]"
                />
                <span>Feature this project on my portfolio gallery</span>
              </label>

              {error && <p className="text-xs font-medium text-red-600">{error}</p>}

              <div className="flex justify-end gap-3 border-t border-[#E2E8F0] pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#64748B] hover:text-[#1E293B]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4338CA]"
                >
                  {editing ? 'Save Changes' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
