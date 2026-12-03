/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CareerProvider, useCareer } from './context/CareerContext';
import { AppShell } from './components/AppShell';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { DiscoverCareersPage } from './pages/DiscoverCareersPage';
import { CareerRoadmapPage } from './pages/CareerRoadmapPage';
import { LearnUpskillPage } from './pages/LearnUpskillPage';
import { ProjectsShowcasePage } from './pages/ProjectsShowcasePage';
import { OpportunitiesPage } from './pages/OpportunitiesPage';
import { ProfessionalIdentityPage } from './pages/ProfessionalIdentityPage';
import { InternshipsJobsPage } from './pages/InternshipsJobsPage';
import { AssistantPage } from './pages/AssistantPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { PageId } from './types';

const CareerOSRouter: React.FC = () => {
  const { state, activePage } = useCareer();

  if (!state.isAuthenticated || activePage === PageId.Landing) {
    return <LandingPage />;
  }

  const renderPage = () => {
    switch (activePage) {
      case PageId.Dashboard:
        return <DashboardPage />;
      case PageId.Discover:
        return <DiscoverCareersPage />;
      case PageId.Roadmap:
        return <CareerRoadmapPage />;
      case PageId.Learn:
        return <LearnUpskillPage />;
      case PageId.Projects:
        return <ProjectsShowcasePage />;
      case PageId.Opportunities:
        return <OpportunitiesPage />;
      case PageId.Identity:
        return <ProfessionalIdentityPage />;
      case PageId.Internships:
        return <InternshipsJobsPage />;
      case PageId.Assistant:
        return <AssistantPage />;
      case PageId.Profile:
        return <ProfilePage />;
      case PageId.Settings:
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return <AppShell>{renderPage()}</AppShell>;
};

export default function App() {
  return (
    <CareerProvider>
      <CareerOSRouter />
    </CareerProvider>
  );
}
