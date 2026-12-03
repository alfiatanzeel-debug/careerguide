import React, { useState } from 'react';
import {
  Bell,
  BookOpen,
  Briefcase,
  Compass,
  FileText,
  FolderKanban,
  Home,
  LayoutDashboard,
  Map,
  Menu,
  MessageSquare,
  Settings,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useCareer } from '../context/CareerContext';
import { PageId } from '../types';

interface NavGroup {
  label: string;
  items: { id: PageId; label: string; icon: React.ComponentType<{ className?: string }> }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ id: PageId.Dashboard, label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Explore & Plan',
    items: [
      { id: PageId.Discover, label: 'Discover Careers', icon: Compass },
      { id: PageId.Roadmap, label: 'Career Roadmap', icon: Map },
      { id: PageId.Learn, label: 'Learn & Upskill', icon: BookOpen },
      { id: PageId.Assistant, label: 'AI Career Assistant', icon: MessageSquare },
    ],
  },
  {
    label: 'Build & Apply',
    items: [
      { id: PageId.Projects, label: 'Build & Showcase', icon: FolderKanban },
      { id: PageId.Opportunities, label: 'Opportunities', icon: Sparkles },
      { id: PageId.Identity, label: 'Professional Identity', icon: FileText },
      { id: PageId.Internships, label: 'Internships & Jobs', icon: Briefcase },
    ],
  },
  {
    label: 'Account',
    items: [
      { id: PageId.Profile, label: 'Student Profile', icon: User },
      { id: PageId.Settings, label: 'Settings', icon: Settings },
    ],
  },
];

const PAGE_TITLES: Record<PageId, string> = {
  [PageId.Landing]: 'Landing Page',
  [PageId.Dashboard]: 'Student Dashboard',
  [PageId.Discover]: 'Discover Careers',
  [PageId.Roadmap]: 'Career Roadmap',
  [PageId.Learn]: 'Learn & Upskill',
  [PageId.Projects]: 'Build & Showcase',
  [PageId.Opportunities]: 'Opportunities',
  [PageId.Identity]: 'Professional Identity',
  [PageId.Internships]: 'Internships & Jobs',
  [PageId.Assistant]: 'AI Career Assistant',
  [PageId.Profile]: 'Student Profile',
  [PageId.Settings]: 'Settings',
};

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    state,
    activePage,
    setActivePage,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useCareer();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    setNotifOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
          <button
            type="button"
            onClick={() => handleNavigate(PageId.Landing)}
            className="font-display text-xl font-bold tracking-tight text-[#1E293B] hover:text-[#4F46E5] transition-colors"
          >
            CareerOS
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-lg p-1 text-[#64748B] hover:bg-[#F8FAFC] lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-6 px-3 py-5" aria-label="Primary Workspace Navigation">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="px-3 text-xs font-medium text-[#64748B]">{group.label}</p>
              <div className="mt-1.5 space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavigate(item.id)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#EFF6FF] text-[#4F46E5]'
                          : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B]'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? 'text-[#4F46E5]' : 'text-[#64748B]'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="border-t border-[#E2E8F0] p-3">
        <button
          type="button"
          onClick={() => handleNavigate(PageId.Landing)}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#1E293B]"
        >
          <Home className="h-4 w-4 shrink-0" />
          <span>Public Landing Page</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] lg:flex">
      {/* Desktop Light Sidebar */}
      <aside className="no-print hidden lg:block lg:w-64 lg:shrink-0 lg:border-r lg:border-[#E2E8F0] lg:bg-white">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/35"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] border-r border-[#E2E8F0] bg-white shadow-xl overflow-y-auto">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Workspace Header */}
        <header className="no-print sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white px-4 py-3 sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-[#E2E8F0] p-2 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <span>CareerOS</span>
                <span aria-hidden="true">/</span>
                <span className="truncate font-medium text-[#1E293B]">
                  {PAGE_TITLES[activePage]}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Notification Bell + Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Notifications"
                className="relative flex items-center justify-center rounded-lg border border-[#E2E8F0] bg-white p-2 text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#1E293B]"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="ml-1.5 font-mono text-xs font-semibold text-[#4F46E5] tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setNotifOpen(false)}
                  />
                  <div className="absolute right-0 z-40 mt-2 w-80 sm:w-96 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-lg">
                    <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                      <p className="font-display text-sm font-bold text-[#1E293B]">
                        Notifications
                      </p>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="text-xs font-medium text-[#4F46E5] hover:text-[#4338CA]"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="mt-3 max-h-72 space-y-2 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="py-4 text-center text-sm text-[#64748B]">
                          You are all caught up.
                        </p>
                      ) : (
                        notifications.map((notif) => (
                          <button
                            key={notif.id}
                            type="button"
                            onClick={() => {
                              markNotificationRead(notif.id);
                              handleNavigate(notif.targetPage);
                            }}
                            className={`w-full rounded-lg border p-3 text-left transition-colors ${
                              notif.read
                                ? 'border-[#E2E8F0] bg-white text-[#64748B]'
                                : 'border-[#4F46E5]/25 bg-[#EFF6FF] text-[#1E293B]'
                            }`}
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <p className="text-xs font-semibold text-[#1E293B]">{notif.title}</p>
                              <span className="font-mono text-[11px] text-[#64748B] shrink-0">
                                {notif.dateLabel}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-[#64748B]">{notif.detail}</p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Profile Button */}
            <button
              type="button"
              onClick={() => handleNavigate(PageId.Profile)}
              className="flex items-center gap-2.5 rounded-lg border border-[#E2E8F0] bg-white py-1.5 pl-1.5 pr-3 text-left transition-colors hover:bg-[#F8FAFC]"
            >
              <img
                src={state.profile.avatarUrl}
                alt={state.profile.fullName}
                referrerPolicy="no-referrer"
                className="h-7 w-7 rounded-md object-cover bg-[#EFF6FF]"
              />
              <span className="hidden sm:inline max-w-[140px] truncate text-sm font-medium text-[#1E293B]">
                {state.profile.fullName}
              </span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
};
