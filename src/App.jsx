import React from 'react';
import { RestoPilotProvider, useRestoPilot } from './context/RestoPilotContext';
import RoleSwitcher from './components/common/RoleSwitcher';
import NotificationToast from './components/common/NotificationToast';
import LandingView from './components/landing/LandingView';
import PublicMenuView from './components/public/PublicMenuView';
import RestaurantDashboard from './components/dashboard/RestaurantDashboard';
import SuperAdminView from './components/admin/SuperAdminView';

function AppContent() {
  const { currentView } = useRestoPilot();

  return (
    <div className="min-h-screen bg-creme flex flex-col">
      {currentView !== 'public_menu' && <RoleSwitcher />}

      <div className="flex-1">
        {currentView === 'landing' && <LandingView />}
        {currentView === 'public_menu' && <PublicMenuView />}
        {currentView === 'dashboard' && <RestaurantDashboard />}
        {currentView === 'superadmin' && <SuperAdminView />}
      </div>

      <NotificationToast />
    </div>
  );
}

export default function App() {
  return (
    <RestoPilotProvider>
      <AppContent />
    </RestoPilotProvider>
  );
}
