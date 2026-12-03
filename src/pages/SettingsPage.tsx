import React, { useState } from 'react';
import { Download, RotateCcw, Trash2 } from 'lucide-react';
import { useCareer } from '../context/CareerContext';

export const SettingsPage: React.FC = () => {
  const { state, updateSettings, resetDemoData, clearAllData, exportAllData } = useCareer();
  const { settings } = state;

  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const handleToggle = (key: keyof typeof settings) => {
    updateSettings({ [key]: !settings[key] });
  };

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#1E293B] sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Manage notifications, resume display options, and browser LocalStorage data.
        </p>
      </div>

      {statusMessage && (
        <div className="rounded-xl border border-[#4F46E5]/30 bg-[#EFF6FF] px-4 py-3 text-sm text-[#1E293B]">
          {statusMessage}
        </div>
      )}

      {/* Notifications */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-[#1E293B]">
          Notification Preferences
        </h2>

        {[
          {
            key: 'deadlineReminders' as const,
            title: 'Internship & opportunity deadline reminders',
            desc: 'Show upcoming application deadlines in your top-bar notifications popover.',
          },
          {
            key: 'weeklyDigest' as const,
            title: 'Weekly roadmap summary',
            desc: 'Highlight weekly study targets against your dashboard chart.',
          },
          {
            key: 'courseNudges' as const,
            title: 'Course module progress reminders',
            desc: 'Keep enrolled courses visible in your recommended next steps.',
          },
        ].map((item) => (
          <div
            key={item.key}
            className="flex items-center justify-between gap-4 border-t border-[#E2E8F0] pt-4 first:border-t-0 first:pt-0"
          >
            <div>
              <p className="text-sm font-medium text-[#1E293B]">{item.title}</p>
              <p className="text-xs text-[#64748B]">{item.desc}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings[item.key]}
              onClick={() => handleToggle(item.key)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                settings[item.key] ? 'bg-[#4F46E5]' : 'bg-[#CBD5E1]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings[item.key] ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        ))}
      </section>

      {/* Portfolio & Resume Display */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-[#1E293B]">
          Portfolio & Resume Display
        </h2>

        {[
          {
            key: 'publicPortfolioEnabled' as const,
            title: 'Enable public portfolio preview',
            desc: 'Allow featured projects to appear in the Build & Showcase portfolio view.',
          },
          {
            key: 'showGpaOnResume' as const,
            title: 'Display GPA on printable resume',
            desc: 'Toggle GPA visibility inside the Professional Identity live document preview.',
          },
        ].map((item) => (
          <div
            key={item.key}
            className="flex items-center justify-between gap-4 border-t border-[#E2E8F0] pt-4 first:border-t-0 first:pt-0"
          >
            <div>
              <p className="text-sm font-medium text-[#1E293B]">{item.title}</p>
              <p className="text-xs text-[#64748B]">{item.desc}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings[item.key]}
              onClick={() => handleToggle(item.key)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                settings[item.key] ? 'bg-[#4F46E5]' : 'bg-[#CBD5E1]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings[item.key] ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        ))}
      </section>

      {/* Data & LocalStorage Controls */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-5">
        <div>
          <h2 className="font-display text-base font-bold text-[#1E293B]">
            Local Browser Data Management
          </h2>
          <p className="mt-1 text-xs text-[#64748B]">
            All CareerOS data is persisted locally in your browser’s LocalStorage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={exportAllData}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#1E293B] hover:bg-[#F8FAFC]"
          >
            <Download className="h-3.5 w-3.5 text-[#4F46E5]" />
            <span>Export Full Backup (JSON)</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => {
                setConfirmReset(true);
                setConfirmClear(false);
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#1E293B] hover:bg-[#EFF6FF]"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#4F46E5]" />
              <span>Restore Pre-Populated Demo Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-[#4F46E5]/30 bg-[#EFF6FF] px-3 py-1.5">
              <span className="text-xs text-[#1E293B]">Restore Maya Lin demo?</span>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setConfirmReset(false);
                  setStatusMessage('Demo workspace data restored.');
                }}
                className="rounded bg-[#4F46E5] px-2.5 py-1 text-xs font-semibold text-white"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-xs text-[#64748B]"
              >
                Cancel
              </button>
            </div>
          )}

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => {
                setConfirmClear(true);
                setConfirmReset(false);
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Workspace Items</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5">
              <span className="text-xs text-red-800">Reset tasks, projects & apps?</span>
              <button
                type="button"
                onClick={() => {
                  clearAllData();
                  setConfirmClear(false);
                  setStatusMessage('Workspace items cleared.');
                }}
                className="rounded bg-red-600 px-2.5 py-1 text-xs font-semibold text-white"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="text-xs text-[#64748B]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
