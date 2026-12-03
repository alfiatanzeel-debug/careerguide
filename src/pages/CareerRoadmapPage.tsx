import React, { useMemo, useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { CAREERS_DATA } from '../data/sampleData';
import { useCareer } from '../context/CareerContext';
import {
  PageId,
  RoadmapPhase,
  RoadmapTask,
  TaskPriority,
  TaskStatus,
} from '../types';

export const CareerRoadmapPage: React.FC = () => {
  const {
    state,
    addRoadmapTask,
    updateRoadmapTask,
    deleteRoadmapTask,
    setTargetCareer,
    setActivePage,
  } = useCareer();

  const [statusFilter, setStatusFilter] = useState<'All' | TaskStatus>('All');
  const [phaseFilter, setPhaseFilter] = useState<'All' | RoadmapPhase>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<RoadmapTask | null>(null);

  const [title, setTitle] = useState('');
  const [phase, setPhase] = useState<RoadmapPhase>(RoadmapPhase.Foundations);
  const [priority, setPriority] = useState<TaskPriority>(TaskPriority.Medium);
  const [status, setStatus] = useState<TaskStatus>(TaskStatus.Todo);
  const [targetDate, setTargetDate] = useState('2027-01-20');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const targetCareer =
    CAREERS_DATA.find((c) => c.id === state.profile.targetCareerId) || CAREERS_DATA[0];

  const completedCount = state.roadmapTasks.filter((t) => t.status === TaskStatus.Completed).length;
  const totalCount = state.roadmapTasks.length;
  const overallPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const filteredTasks = useMemo(() => {
    return state.roadmapTasks.filter((task) => {
      const okStatus = statusFilter === 'All' || task.status === statusFilter;
      const okPhase = phaseFilter === 'All' || task.phase === phaseFilter;
      return okStatus && okPhase;
    });
  }, [state.roadmapTasks, statusFilter, phaseFilter]);

  const openAddModal = () => {
    setEditingTask(null);
    setTitle('');
    setPhase(RoadmapPhase.CoreSkills);
    setPriority(TaskPriority.Medium);
    setStatus(TaskStatus.Todo);
    setTargetDate('2027-01-20');
    setNotes('');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (task: RoadmapTask) => {
    setEditingTask(task);
    setTitle(task.title);
    setPhase(task.phase);
    setPriority(task.priority);
    setStatus(task.status);
    setTargetDate(task.targetDate);
    setNotes(task.notes);
    setFormError('');
    setModalOpen(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Milestone title is required.');
      return;
    }
    if (editingTask) {
      updateRoadmapTask(editingTask.id, {
        title: title.trim(),
        phase,
        priority,
        status,
        targetDate,
        notes: notes.trim(),
      });
    } else {
      addRoadmapTask({
        title: title.trim(),
        phase,
        priority,
        status,
        targetDate,
        notes: notes.trim(),
        careerId: targetCareer.id,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#1E293B] sm:text-3xl">
            Career Roadmap
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Plan, edit, and complete your milestones across four structured development phases.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setTargetCareer(targetCareer.id, true)}
            className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#1E293B] hover:bg-[#EFF6FF] transition-colors whitespace-nowrap"
          >
            Load {targetCareer.title} Starter Tasks
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4338CA] transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Add Milestone</span>
          </button>
        </div>
      </div>

      {/* Progress & Target Career Card */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-medium text-[#64748B]">Active Target Role</p>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <select
                value={state.profile.targetCareerId}
                onChange={(e) => setTargetCareer(e.target.value, false)}
                aria-label="Target career"
                className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 font-display text-sm font-bold text-[#1E293B] outline-none focus:border-[#4F46E5]"
              >
                {CAREERS_DATA.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setActivePage(PageId.Discover)}
                className="text-xs font-medium text-[#4F46E5] hover:text-[#4338CA]"
              >
                Compare roles
              </button>
            </div>
          </div>

          <div className="w-full md:w-72">
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-medium text-[#1E293B]">Overall Roadmap Completion</span>
              <span className="font-mono font-semibold text-[#4F46E5] tabular-nums">
                {completedCount}/{totalCount} ({overallPercent}%)
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#EFF6FF]">
              <div
                className="h-full rounded-full bg-[#4F46E5] transition-all duration-300"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white p-1">
          {(['All', TaskStatus.Todo, TaskStatus.InProgress, TaskStatus.Completed] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-[#4F46E5] text-white'
                    : 'text-[#64748B] hover:text-[#1E293B]'
                }`}
              >
                {st}
              </button>
            )
          )}
        </div>

        <select
          value={phaseFilter}
          onChange={(e) => setPhaseFilter(e.target.value as 'All' | RoadmapPhase)}
          aria-label="Filter by phase"
          className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#1E293B] outline-none focus:border-[#4F46E5]"
        >
          <option value="All">All Phases</option>
          {Object.values(RoadmapPhase).map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      {/* Tasks List */}
      {filteredTasks.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center">
          <p className="text-sm text-[#64748B]">No roadmap milestones match the selected filter.</p>
          <button
            type="button"
            onClick={openAddModal}
            className="mt-3 rounded-lg bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4338CA]"
          >
            Add First Milestone
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task) => {
            const isDone = task.status === TaskStatus.Completed;
            return (
              <div
                key={task.id}
                className="flex flex-col gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <button
                    type="button"
                    onClick={() =>
                      updateRoadmapTask(task.id, {
                        status: isDone ? TaskStatus.Todo : TaskStatus.Completed,
                      })
                    }
                    aria-label={isDone ? 'Mark milestone incomplete' : 'Mark milestone completed'}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                      isDone
                        ? 'border-[#4F46E5] bg-[#4F46E5] text-white'
                        : 'border-[#CBD5E1] bg-white text-transparent hover:border-[#4F46E5]'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>

                  <div className="min-w-0">
                    <p
                      className={`text-sm font-semibold ${
                        isDone ? 'line-through text-[#64748B]' : 'text-[#1E293B]'
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">
                      {task.phase} · {task.priority} priority · Due{' '}
                      <span className="font-mono tabular-nums">{task.targetDate || 'Flexible'}</span>
                    </p>
                    {task.notes && (
                      <p className="mt-2 text-xs leading-relaxed text-[#64748B]">{task.notes}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 sm:ml-4">
                  <select
                    value={task.status}
                    onChange={(e) =>
                      updateRoadmapTask(task.id, { status: e.target.value as TaskStatus })
                    }
                    aria-label="Task status"
                    className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-[#1E293B] outline-none focus:border-[#4F46E5]"
                  >
                    {Object.values(TaskStatus).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => openEditModal(task)}
                    aria-label="Edit milestone"
                    className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B]"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteRoadmapTask(task.id)}
                    aria-label="Delete milestone"
                    className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#64748B] hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h2 className="font-display text-lg font-bold text-[#1E293B]">
                {editingTask ? 'Edit Roadmap Milestone' : 'Add Roadmap Milestone'}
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

            <form onSubmit={handleSaveTask} className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#1E293B]">Milestone Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Deploy interactive portfolio case study"
                  className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-[#1E293B]">Phase</label>
                  <select
                    value={phase}
                    onChange={(e) => setPhase(e.target.value as RoadmapPhase)}
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5]"
                  >
                    {Object.values(RoadmapPhase).map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#1E293B]">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5]"
                  >
                    {Object.values(TaskPriority).map((pr) => (
                      <option key={pr} value={pr}>
                        {pr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-[#1E293B]">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as TaskStatus)}
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5]"
                  >
                    {Object.values(TaskStatus).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#1E293B]">Target Date</label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1E293B]">Notes</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Resources, links, or measurable completion criteria..."
                  className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5]"
                />
              </div>

              {formError && (
                <p className="text-xs font-medium text-red-600">{formError}</p>
              )}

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
                  {editingTask ? 'Save Changes' : 'Create Milestone'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
