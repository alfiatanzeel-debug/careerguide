import React, { useMemo, useState } from 'react';
import { Bookmark, Check, Plus, Search, Trash2, X } from 'lucide-react';
import { INTERNSHIP_OPENINGS_DATA } from '../data/sampleData';
import { useCareer } from '../context/CareerContext';
import { ApplicationStatus } from '../types';

export const InternshipsJobsPage: React.FC = () => {
  const {
    state,
    toggleSavedJob,
    addApplication,
    updateApplication,
    deleteApplication,
    trackOpening,
    updateInterviewPrep,
  } = useCareer();

  const [tab, setTab] = useState<'tracker' | 'openings' | 'prep'>('tracker');
  const [statusFilter, setStatusFilter] = useState<'All' | ApplicationStatus>('All');
  const [openingSearch, setOpeningSearch] = useState('');
  const [openingCategory, setOpeningCategory] = useState<'All' | string>('All');
  const [savedOnly, setSavedOnly] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  // Add Application Form
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [location, setLocation] = useState('Remote');
  const [type, setType] = useState<'Internship' | 'Co-op' | 'Full-Time'>('Internship');
  const [status, setStatus] = useState<ApplicationStatus>(ApplicationStatus.Applied);
  const [deadline, setDeadline] = useState('2027-02-01');
  const [compensation, setCompensation] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const filteredApps = useMemo(() => {
    if (statusFilter === 'All') return state.applications;
    return state.applications.filter((a) => a.status === statusFilter);
  }, [state.applications, statusFilter]);

  const filteredOpenings = useMemo(() => {
    const q = openingSearch.trim().toLowerCase();
    return INTERNSHIP_OPENINGS_DATA.filter((op) => {
      if (savedOnly && !state.savedJobIds.includes(op.id)) return false;
      if (openingCategory !== 'All' && op.category !== openingCategory) return false;
      if (!q) return true;
      return (
        op.company.toLowerCase().includes(q) ||
        op.role.toLowerCase().includes(q) ||
        op.description.toLowerCase().includes(q) ||
        op.requirements.some((r) => r.toLowerCase().includes(q))
      );
    });
  }, [openingSearch, openingCategory, savedOnly, state.savedJobIds]);

  const handleAddApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) {
      setFormError('Company and role title are required.');
      return;
    }
    addApplication({
      company: company.trim(),
      role: role.trim(),
      location: location.trim() || 'Remote',
      type,
      status,
      appliedDate:
        status === ApplicationStatus.Interested ? '' : new Date().toISOString().slice(0, 10),
      deadline,
      compensation: compensation.trim(),
      notes: notes.trim(),
      link: '',
    });
    setCompany('');
    setRole('');
    setNotes('');
    setCompensation('');
    setFormError('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#1E293B] sm:text-3xl">
            Internships & Jobs
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Track applications from Interested to Accepted, save demo openings, and practice
            interview responses.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormError('');
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4338CA] transition-colors whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>Add Application</span>
        </button>
      </div>

      {/* Main Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white p-1 w-fit">
        {[
          { id: 'tracker', label: `Application Tracker (${state.applications.length})` },
          { id: 'openings', label: 'Demo Listings & Saved Jobs' },
          { id: 'prep', label: 'Interview Prep' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === item.id ? 'bg-[#4F46E5] text-white' : 'text-[#64748B] hover:text-[#1E293B]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'tracker' && (
        <div className="space-y-5">
          {/* Application Progress Summary */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {(['All', ...Object.values(ApplicationStatus)] as const).map((st) => {
              const count =
                st === 'All'
                  ? state.applications.length
                  : state.applications.filter((a) => a.status === st).length;
              const active = statusFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    active
                      ? 'border-[#4F46E5] bg-[#EFF6FF]'
                      : 'border-[#E2E8F0] bg-white hover:border-slate-300'
                  }`}
                >
                  <p className="text-xs font-medium text-[#64748B]">{st}</p>
                  <p className="mt-1 font-mono text-xl font-semibold text-[#1E293B] tabular-nums">
                    {count}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Applications Table */}
          {filteredApps.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center">
              <p className="text-sm text-[#64748B]">No applications in this status yet.</p>
              <button
                type="button"
                onClick={() => setTab('openings')}
                className="mt-3 text-sm font-semibold text-[#4F46E5] hover:text-[#4338CA]"
              >
                Browse sample internship & job openings
              </button>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs text-[#64748B]">
                      <th className="px-5 py-3 font-medium">Company & Role</th>
                      <th className="px-4 py-3 font-medium">Location</th>
                      <th className="px-4 py-3 font-medium">Deadline</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Notes</th>
                      <th className="px-4 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {filteredApps.map((app) => (
                      <tr key={app.id} className="hover:bg-[#F8FAFC]">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[#1E293B]">{app.company}</p>
                          <p className="text-xs text-[#64748B]">
                            {app.role} {app.compensation ? `· ${app.compensation}` : ''}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#64748B] whitespace-nowrap">
                          {app.location}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-[#64748B] whitespace-nowrap tabular-nums">
                          {app.deadline || '—'}
                        </td>
                        <td className="px-4 py-3.5">
                          <select
                            value={app.status}
                            onChange={(e) =>
                              updateApplication(app.id, {
                                status: e.target.value as ApplicationStatus,
                              })
                            }
                            aria-label={`Application status for ${app.company}`}
                            className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#1E293B] outline-none focus:border-[#4F46E5]"
                          >
                            {Object.values(ApplicationStatus).map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="max-w-xs px-4 py-3.5 text-xs text-[#64748B]">
                          <p className="truncate">{app.notes || '—'}</p>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => deleteApplication(app.id)}
                            aria-label={`Delete ${app.company} application`}
                            className="rounded-lg p-1.5 text-[#64748B] hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'openings' && (
        <div className="space-y-5">
          {/* Clear Sample Listing Label */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#EFF6FF] px-4 py-3 text-xs text-[#1E293B]">
            <span className="font-semibold">Sample / Demo Listings:</span> These internships and
            entry-level roles are illustrative demo opportunities for practicing application tracking
            and interview prep.
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center flex-1">
              <div className="relative w-full sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="text"
                  value={openingSearch}
                  onChange={(e) => setOpeningSearch(e.target.value)}
                  placeholder="Search company, role, skill..."
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white py-2 pl-9 pr-3 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5]"
                />
              </div>

              <select
                value={openingCategory}
                onChange={(e) => setOpeningCategory(e.target.value)}
                aria-label="Filter openings by category"
                className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#1E293B] outline-none focus:border-[#4F46E5]"
              >
                <option value="All">All Categories</option>
                <option value="Engineering">Engineering</option>
                <option value="Design">Design</option>
                <option value="Data & AI">Data & AI</option>
                <option value="Product">Product</option>
                <option value="Business">Business</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setSavedOnly((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                savedOnly
                  ? 'border-[#4F46E5] bg-[#EFF6FF] text-[#4F46E5]'
                  : 'border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" fill={savedOnly ? 'currentColor' : 'none'} />
              <span>Saved Jobs ({state.savedJobIds.length})</span>
            </button>
          </div>

          {filteredOpenings.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center">
              <p className="text-sm text-[#64748B]">No demo listings match your current filter.</p>
              <button
                type="button"
                onClick={() => {
                  setOpeningSearch('');
                  setOpeningCategory('All');
                  setSavedOnly(false);
                }}
                className="mt-3 text-sm font-medium text-[#4F46E5]"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredOpenings.map((opening) => {
                const isTracked = state.applications.some(
                  (a) => a.company === opening.company && a.role === opening.role
                );
                const isSaved = state.savedJobIds.includes(opening.id);
                return (
                  <div
                    key={opening.id}
                    className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs text-[#64748B]">
                          {opening.category} · {opening.type} ·{' '}
                          <span className="font-mono tabular-nums">Due {opening.deadline}</span>
                        </p>
                        <button
                          type="button"
                          onClick={() => toggleSavedJob(opening.id)}
                          aria-label={isSaved ? 'Remove saved job' : 'Save job listing'}
                          className={`rounded-lg p-1.5 transition-colors ${
                            isSaved
                              ? 'bg-[#EFF6FF] text-[#4F46E5]'
                              : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B]'
                          }`}
                        >
                          <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
                        </button>
                      </div>

                      <h2 className="mt-1.5 font-display text-lg font-bold text-[#1E293B]">
                        {opening.role}
                      </h2>
                      <p className="text-sm font-medium text-[#4F46E5]">
                        {opening.company} · {opening.location}
                      </p>
                      <p className="mt-2 font-mono text-xs text-[#1E293B] tabular-nums">
                        {opening.compensation}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
                        {opening.description}
                      </p>
                      <p className="mt-2 text-xs text-[#64748B]">
                        <span className="font-medium text-[#1E293B]">Skills: </span>
                        {opening.requirements.join(' · ')}
                      </p>
                    </div>

                    <div className="mt-4 flex justify-end border-t border-[#E2E8F0] pt-3">
                      <button
                        type="button"
                        disabled={isTracked}
                        onClick={() => trackOpening(opening)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          isTracked
                            ? 'bg-[#EFF6FF] text-[#4F46E5] cursor-default'
                            : 'bg-[#4F46E5] text-white hover:bg-[#4338CA]'
                        }`}
                      >
                        {isTracked ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>In Application Tracker</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" />
                            <span>Add to Tracker</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'prep' && (
        <div className="space-y-4">
          {state.interviewPrep.map((item) => (
            <div key={item.id} className="rounded-xl border border-[#E2E8F0] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#4F46E5]">{item.category} Prompt</span>
                <button
                  type="button"
                  onClick={() => updateInterviewPrep(item.id, item.userAnswer, !item.practiced)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-medium transition-colors ${
                    item.practiced
                      ? 'border-[#16A34A]/30 bg-emerald-50 text-[#16A34A]'
                      : 'border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#1E293B]'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{item.practiced ? 'Practiced' : 'Mark as Practiced'}</span>
                </button>
              </div>

              <h3 className="mt-2 font-display text-base font-bold text-[#1E293B]">
                {item.question}
              </h3>
              <p className="mt-1 text-xs text-[#64748B]">Tip: {item.tip}</p>

              <textarea
                rows={3}
                value={item.userAnswer}
                onChange={(e) => updateInterviewPrep(item.id, e.target.value, item.practiced)}
                placeholder="Draft your structured STAR or technical response here (auto-saved)..."
                className="mt-3 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5] focus:bg-white"
              />
            </div>
          ))}
        </div>
      )}

      {/* Add Application Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h2 className="font-display text-lg font-bold text-[#1E293B]">
                Add Internship or Job Application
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

            <form onSubmit={handleAddApplication} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-[#1E293B]">Company</label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Acme Labs"
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1E293B]">Role Title</label>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="Software Engineering Intern"
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-sm font-medium text-[#1E293B]">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  >
                    {Object.values(ApplicationStatus).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1E293B]">Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as typeof type)}
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  >
                    <option value="Internship">Internship</option>
                    <option value="Co-op">Co-op</option>
                    <option value="Full-Time">Full-Time</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1E293B]">Deadline</label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-[#1E293B]">Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1E293B]">Compensation</label>
                  <input
                    type="text"
                    value={compensation}
                    onChange={(e) => setCompensation(e.target.value)}
                    placeholder="$42/hr"
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1E293B]">Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Referral contact, assessment link, or next steps..."
                  className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>

              {formError && <p className="text-xs font-medium text-red-600">{formError}</p>}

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
                  Save Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
