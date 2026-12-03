import React, { useState } from 'react';
import { Check, LogOut, UserPlus } from 'lucide-react';
import { AVAILABLE_INTERESTS, CAREERS_DATA } from '../data/sampleData';
import { useCareer } from '../context/CareerContext';
import { AuthModal } from '../components/AuthModal';

export const ProfilePage: React.FC = () => {
  const { state, updateProfile, toggleInterest, toggleProfileSkill, setTargetCareer, logout } =
    useCareer();
  const { profile } = state;

  const [savedToast, setSavedToast] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [newSkill, setNewSkill] = useState('');

  const handleSaveToast = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#1E293B] sm:text-3xl">
            Student Profile
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Update your academic details, target career role, and interest areas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#1E293B] hover:bg-[#F8FAFC] whitespace-nowrap"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Switch / New Account</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#64748B] hover:text-[#1E293B] whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSaveToast} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* Identity Card */}
          <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-5">
            <div className="flex items-center gap-4 border-b border-[#E2E8F0] pb-5">
              <img
                src={profile.avatarUrl}
                alt={profile.fullName}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-xl object-cover border border-[#E2E8F0]"
              />
              <div>
                <h2 className="font-display text-lg font-bold text-[#1E293B]">
                  {profile.fullName || 'Student Name'}
                </h2>
                <p className="text-xs text-[#64748B]">
                  {state.isDemoAccount ? 'Demo Student Workspace' : 'Personal Student Workspace'} ·{' '}
                  {profile.email}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#64748B]">Full Name</label>
                <input
                  type="text"
                  value={profile.fullName}
                  onChange={(e) => updateProfile({ fullName: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#64748B]">Student Email</label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => updateProfile({ email: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#64748B]">University</label>
                <input
                  type="text"
                  value={profile.university}
                  onChange={(e) => updateProfile({ university: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#64748B]">Major / Program</label>
                <input
                  type="text"
                  value={profile.major}
                  onChange={(e) => updateProfile({ major: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#64748B]">Graduation Year</label>
                <input
                  type="text"
                  value={profile.graduationYear}
                  onChange={(e) => updateProfile({ graduationYear: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#64748B]">Location</label>
                <input
                  type="text"
                  value={profile.location}
                  onChange={(e) => updateProfile({ location: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#64748B]">Headline</label>
              <input
                type="text"
                value={profile.headline}
                onChange={(e) => updateProfile({ headline: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#64748B]">Bio</label>
              <textarea
                rows={3}
                value={profile.bio}
                onChange={(e) => updateProfile({ bio: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
              />
            </div>
          </section>

          {/* Interests */}
          <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
            <h2 className="font-display text-base font-bold text-[#1E293B]">Career Interests</h2>
            <p className="mt-1 text-xs text-[#64748B]">
              Used to rank careers in Discover Careers and personalize assistant recommendations.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {AVAILABLE_INTERESTS.map((interest) => {
                const active = profile.interests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleInterest(interest)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#4F46E5] bg-[#EFF6FF] text-[#4F46E5]'
                        : 'border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#1E293B]'
                    }`}
                  >
                    {active && <Check className="h-3 w-3" />}
                    <span>{interest}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Skills */}
          <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#1E293B]">Your Skills</h2>
              <p className="mt-1 text-xs text-[#64748B]">
                Add or remove skills displayed across your profile and career planning tools.
              </p>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (newSkill.trim()) {
                      toggleProfileSkill(newSkill);
                      setNewSkill('');
                    }
                  }
                }}
                placeholder="Add a skill (e.g., Next.js, User Testing)..."
                className="flex-1 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-sm outline-none focus:border-[#4F46E5]"
              />
              <button
                type="button"
                onClick={() => {
                  if (newSkill.trim()) {
                    toggleProfileSkill(newSkill);
                    setNewSkill('');
                  }
                }}
                className="rounded-lg bg-[#4F46E5] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#4338CA]"
              >
                Add Skill
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => toggleProfileSkill(skill)}
                  title="Click to remove skill"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#1E293B] hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                >
                  <span>{skill}</span>
                  <span aria-hidden="true">×</span>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Career Preferences Column */}
        <div className="space-y-6 lg:col-span-4">
          <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#1E293B]">Career Goals</h2>

            <div>
              <label className="block text-xs font-medium text-[#64748B]">Target Career Path</label>
              <select
                value={profile.targetCareerId}
                onChange={(e) => setTargetCareer(e.target.value, false)}
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm font-medium text-[#1E293B] outline-none focus:border-[#4F46E5]"
              >
                {CAREERS_DATA.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#64748B]">
                Weekly Study Goal (hours)
              </label>
              <input
                type="number"
                min={1}
                max={60}
                value={profile.weeklyStudyHoursGoal}
                onChange={(e) =>
                  updateProfile({ weeklyStudyHoursGoal: Number(e.target.value) || 8 })
                }
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 font-mono text-sm outline-none focus:border-[#4F46E5]"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full rounded-lg bg-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#4338CA] transition-colors"
              >
                Save Profile Preferences
              </button>
              {savedToast && (
                <p className="mt-2.5 text-center text-xs font-medium text-[#16A34A]">
                  Profile changes saved to browser storage.
                </p>
              )}
            </div>
          </section>
        </div>
      </form>

      <AuthModal
        isOpen={authModalOpen}
        initialMode="register"
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
};
