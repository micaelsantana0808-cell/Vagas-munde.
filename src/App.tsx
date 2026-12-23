/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { CategoriesView } from './components/CategoriesView';
import { NoExperienceView } from './components/NoExperienceView';
import { FavoritesView } from './components/FavoritesView';
import { JobDetailView } from './components/JobDetailView';
import { WorkerAuthView } from './components/WorkerAuthView';
import { WorkerProfileView } from './components/WorkerProfileView';
import { CompanyAuthView } from './components/CompanyAuthView';
import { CompanyDashboardView } from './components/CompanyDashboardView';
import { PublishJobView } from './components/PublishJobView';
import { AccountCenterView } from './components/AccountCenterView';
import { AdminAuthGate } from './components/admin/AdminAuthGate';
import { SplashScreen } from './components/SplashScreen';
import { testFirestoreConnection } from './lib/firebase';
import { useVerifiedAdmin } from './hooks/useVerifiedAdmin';
import { startAdMobBanner } from './lib/admob';

function checkIsAdminRoute(): boolean {
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  return (
    path === '/admin' ||
    path.startsWith('/admin/') ||
    path === '/central-proprietario' ||
    hash === '#/admin' ||
    hash === '#/central-proprietario'
  );
}

interface AppShellProps {
  isVerifiedAdmin: boolean;
  onOpenAdmin: () => void;
}

const AppShell: React.FC<AppShellProps> = ({ isVerifiedAdmin, onOpenAdmin }) => {
  const { route, editingJobId, selectedJobId, toast } = useApp();

  const renderScreen = () => {
    switch (route) {
      case 'home':
        return <HomeView />;
      case 'categories':
        return <CategoriesView />;
      case 'no-experience':
        return <NoExperienceView />;
      case 'favorites':
        return <FavoritesView />;
      case 'job-detail':
        return <JobDetailView />;
      case 'worker-auth':
        return <WorkerAuthView />;
      case 'worker-profile':
        return <WorkerProfileView />;
      case 'company-auth':
        return <CompanyAuthView />;
      case 'company-dashboard':
        return <CompanyDashboardView />;
      case 'publish-job':
        return <PublishJobView key={editingJobId ?? 'new'} />;
      case 'account-center':
        return <AccountCenterView />;
      default:
        return <HomeView />;
    }
  };

  const screenKey = `${route}-${selectedJobId ?? ''}-${editingJobId ?? ''}`;

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-[#F3F7F4] text-[#0A291F]">
      <Header isVerifiedAdmin={isVerifiedAdmin} onOpenAdmin={onOpenAdmin} />
      <main className="flex-1 w-full pb-24 md:pb-0">
        <div key={screenKey} className="app-screen-enter w-full">
          {renderScreen()}
        </div>
      </main>
      <Footer isVerifiedAdmin={isVerifiedAdmin} onOpenAdmin={onOpenAdmin} />
      <MobileBottomNav />

      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-auto md:top-20 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#0B3D2E] text-white text-xs sm:text-sm font-semibold shadow-app-card-hover whitespace-nowrap max-w-[90vw] truncate"
        >
          {toast.text}
        </div>
      )}
    </div>
  );
};

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => checkIsAdminRoute());
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    try {
      return !window.sessionStorage.getItem('vm_splash_shown');
    } catch {
      return false;
    }
  });
  const { isVerifiedAdmin } = useVerifiedAdmin();

  useEffect(() => {
    testFirestoreConnection();
    void startAdMobBanner();

    const syncRoute = () => setIsAdminRoute(checkIsAdminRoute());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const handleFinishSplash = () => {
    try {
      window.sessionStorage.setItem('vm_splash_shown', '1');
    } catch {
      // ignore storage errors
    }
    setShowSplash(false);
  };

  const handleOpenAdmin = () => {
    window.history.pushState({}, '', '/#/central-proprietario');
    setIsAdminRoute(true);
  };

  if (isAdminRoute) {
    return (
      <>
        {showSplash && <SplashScreen onFinish={handleFinishSplash} />}
        <AdminAuthGate
          onExit={() => {
            window.history.pushState({}, '', '/');
            setIsAdminRoute(false);
          }}
        />
      </>
    );
  }

  return (
    <AppProvider>
      {showSplash && <SplashScreen onFinish={handleFinishSplash} />}
      <AppShell isVerifiedAdmin={isVerifiedAdmin} onOpenAdmin={handleOpenAdmin} />
    </AppProvider>
  );
}
