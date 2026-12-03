import React, { useMemo, useState } from 'react';
import { Bookmark, Check, Plus, Search } from 'lucide-react';
import { OPPORTUNITIES_DATA } from '../data/sampleData';
import { useCareer } from '../context/CareerContext';

const OPP_TYPES = [
  'All',
  'Hackathon',
  'Workshop',
  'Scholarship',
  'Competition',
  'Fellowship',
  'Student Event',
  'Research',
] as const;

export const OpportunitiesPage: React.FC = () => {
  const {
    state,
    toggleOpportunityBookmark,
    setOpportunityStatus,
    addOpportunityToRoadmap,
  } = useCareer();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<(typeof OPP_TYPES)[number]>('All');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [addedFeedbackId, setAddedFeedbackId] = useState<string | null>(null);

  const savedCount = useMemo(
    () => Object.values(state.opportunityInteractions).filter((i) => i.bookmarked).length,
    [state.opportunityInteractions]
  );

  const appliedCount = useMemo(
    () => Object.values(state.opportunityInteractions).filter((i) => i.status === 'Applied').length,
    [state.opportunityInteractions]
  );

  const filteredOpportunities = useMemo(() => {
    return OPPORTUNITIES_DATA.filter((opp) => {
      const interaction = state.opportunityInteractions[opp.id];
      if (bookmarkedOnly && !interaction?.bookmarked) return false;
      if (typeFilter !== 'All' && opp.type !== typeFilter) return false;

      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        opp.title.toLowerCase().includes(q) ||
        opp.organization.toLowerCase().includes(q) ||
        opp.description.toLowerCase().includes(q) ||
        opp.tags.some((t) => t.toLowerCase().includes(q))
      );
    }).sort((a, b) => a.deadline.localeCompare(b.deadline));
  }, [state.opportunityInteractions, bookmarkedOnly, typeFilter, search]);

  const handleAddToRoadmap = (oppId: string) => {
    addOpportunityToRoadmap(oppId);
    setAddedFeedbackId(oppId);
    setTimeout(() => setAddedFeedbackId(null), 2500);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#1E293B] sm:text-3xl">
            Opportunities
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Explore hackathons, workshops, scholarships, competitions, fellowships, and student
            events.
          </p>
        </div>

        <p className="font-mono text-xs text-[#64748B] tabular-nums">
          {savedCount} saved · {appliedCount} applied
        </p>
      </div>

      {/* Clearly labeled sample/demo notice */}
      <div className="rounded-xl border border-[#E2E8F0] bg-[#EFF6FF] px-4 py-3 text-xs text-[#1E293B]">
        <span className="font-semibold">Demo Opportunity Directory:</span> The listings below are
        curated sample student opportunities for planning and deadline tracking inside this
        prototype.
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white p-1 w-fit">
          {OPP_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                typeFilter === t
                  ? 'bg-[#4F46E5] text-white'
                  : 'text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search hackathons, workshops, scholarships..."
              className="w-full rounded-lg border border-[#E2E8F0] bg-white py-2 pl-9 pr-3 text-sm text-[#1E293B] outline-none focus:border-[#4F46E5]"
            />
          </div>

          <button
            type="button"
            onClick={() => setBookmarkedOnly((prev) => !prev)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              bookmarkedOnly
                ? 'border-[#4F46E5] bg-[#EFF6FF] text-[#4F46E5]'
                : 'border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#1E293B]'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" fill={bookmarkedOnly ? 'currentColor' : 'none'} />
            <span>Saved Opportunities ({savedCount})</span>
          </button>
        </div>
      </div>

      {/* Opportunities Grid */}
      {filteredOpportunities.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center">
          <p className="text-sm text-[#64748B]">No opportunities match your filter selection.</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setTypeFilter('All');
              setBookmarkedOnly(false);
            }}
            className="mt-3 text-sm font-medium text-[#4F46E5] hover:text-[#4338CA]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredOpportunities.map((opp) => {
            const interaction = state.opportunityInteractions[opp.id];
            const bookmarked = Boolean(interaction?.bookmarked);
            const status = interaction?.status || 'None';
            const justAdded = addedFeedbackId === opp.id;

            return (
              <div
                key={opp.id}
                className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs text-[#64748B]">
                      {opp.type} · {opp.organization} ·{' '}
                      <span className="font-mono tabular-nums">Due {opp.deadline}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => toggleOpportunityBookmark(opp.id)}
                      aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark opportunity'}
                      className={`rounded-lg p-1.5 transition-colors ${
                        bookmarked
                          ? 'bg-[#EFF6FF] text-[#4F46E5]'
                          : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B]'
                      }`}
                    >
                      <Bookmark className="h-4 w-4" fill={bookmarked ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <h2 className="mt-2 font-display text-lg font-bold text-[#1E293B]">
                    {opp.title}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[#4F46E5]">
                    {opp.award} · {opp.location}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
                    {opp.description}
                  </p>
                  <p className="mt-3 text-xs text-[#64748B]">
                    <span className="font-medium text-[#1E293B]">Eligibility: </span>
                    {opp.eligibility}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-[#64748B]">Status:</label>
                    <select
                      value={status}
                      onChange={(e) =>
                        setOpportunityStatus(
                          opp.id,
                          e.target.value as 'None' | 'Interested' | 'Applied'
                        )
                      }
                      aria-label={`Status for ${opp.title}`}
                      className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-[#1E293B] outline-none focus:border-[#4F46E5]"
                    >
                      <option value="None">Not Tracked</option>
                      <option value="Interested">Interested</option>
                      <option value="Applied">Applied</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddToRoadmap(opp.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#1E293B] hover:border-[#4F46E5]/40 hover:bg-[#EFF6FF] transition-colors whitespace-nowrap"
                  >
                    {justAdded ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                        <span>Added to Roadmap</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5 text-[#4F46E5]" />
                        <span>Add to Roadmap</span>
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
  );
};
