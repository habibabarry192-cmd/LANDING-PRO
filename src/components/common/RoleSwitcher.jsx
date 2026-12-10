import React from 'react';
import { useRestoPilot } from '../../context/RestoPilotContext';
import {
  Building,
  Shield,
  Globe,
  LayoutDashboard,
  LogOut,
  ExternalLink
} from 'lucide-react';

export default function RoleSwitcher() {
  const {
    isAuthenticated,
    isAdminAuthenticated,
    authUser,
    adminUser,
    restaurantProfile,
    currentView,
    setCurrentView,
    openPublicMenu,
    logoutRestaurant,
    logoutSuperAdmin
  } = useRestoPilot();

  return (
    <div className="bg-charbon-deep text-creme border-b border-white/10 px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-mono relative z-40">
      <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
        <button
          onClick={() => setCurrentView('landing')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all ${
            currentView === 'landing' ? 'bg-argile text-white font-semibold' : 'text-creme/70 hover:text-white'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>Accueil Site</span>
        </button>

        <button
          onClick={() => setCurrentView('dashboard')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all ${
            currentView === 'dashboard' ? 'bg-mousse text-creme font-semibold' : 'text-creme/70 hover:text-white'
          }`}
        >
          <LayoutDashboard className="w-3.5 h-3.5" />
          <span>Espace Restaurant</span>
        </button>

        <button
          onClick={() => setCurrentView('superadmin')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all ${
            currentView === 'superadmin' ? 'bg-sky-900 text-sky-100 font-semibold' : 'text-creme/70 hover:text-white'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Super Admin</span>
        </button>
      </div>

      <div className="flex items-center gap-2">
        {currentView === 'dashboard' && isAuthenticated && (
          <>
            <button
              onClick={() => openPublicMenu(restaurantProfile.slug)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-xl bg-argile/20 hover:bg-argile/30 border border-argile/40 text-white transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-argile" />
              <span className="font-sans font-semibold">Voir mon Menu Public</span>
            </button>

            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 border border-white/15 text-white">
              <Building className="w-3.5 h-3.5 text-argile" />
              <span className="font-sans font-semibold max-w-[130px] truncate">{authUser?.name}</span>
            </div>

            <button
              onClick={logoutRestaurant}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/5 hover:bg-red-500/20 text-creme/80 hover:text-white border border-white/10"
              title="Déconnexion"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
          </>
        )}

        {currentView === 'superadmin' && isAdminAuthenticated && (
          <>
            <span className="text-sky-300 text-xs hidden sm:inline">{adminUser?.email}</span>
            <button
              onClick={logoutSuperAdmin}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/5 hover:bg-red-500/20 text-creme/80 hover:text-white border border-white/10"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Déconnexion Admin</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
