import React from 'react';
import { useRestoPilot } from '../../context/RestoPilotContext';
import RestaurantLoginView from '../common/RestaurantLoginView';
import OrdersManager from './OrdersManager';
import MenuManager from './MenuManager';
import CustomersManager from './CustomersManager';
import DriversManager from './DriversManager';
import SalesMarginsManager from './SalesMarginsManager';
import SubscriptionManager from './SubscriptionManager';
import {
  ShoppingBag,
  BookOpen,
  Users,
  Bike,
  TrendingUp,
  Settings,
  ExternalLink,
  Copy,
  MapPin,
  AlertTriangle,
  Share2
} from 'lucide-react';

export default function RestaurantDashboard() {
  const {
    isAuthenticated,
    isLoadingAuth,
    currentTab,
    setCurrentTab,
    restaurantProfile,
    orders,
    customers,
    drivers,
    getMenuShareUrl,
    openPublicMenu,
    showNotification
  } = useRestoPilot();

  if (isLoadingAuth) {
    return (
      <div className="min-h-[80vh] bg-creme flex items-center justify-center font-sans text-sm text-charbon/70">
        Chargement de votre espace RestoFlow...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <RestaurantLoginView />;
  }

  const pendingOrdersCount = orders.filter(o => o.status !== 'Servie').length;
  const shareUrl = getMenuShareUrl(restaurantProfile.slug);

  const copyShareLink = () => {
    if (!shareUrl) return;
    navigator.clipboard?.writeText(shareUrl);
    showNotification('Lien du menu numérique copié ! Partagez-le sur WhatsApp ou Facebook.', 'success');
  };

  const tabs = [
    { id: 'orders', label: 'Commandes', icon: ShoppingBag, badge: pendingOrdersCount > 0 ? pendingOrdersCount : null },
    { id: 'menu', label: 'Mon Menu', icon: BookOpen },
    { id: 'customers', label: 'Clients', icon: Users, badge: customers.length > 0 ? customers.length : null },
    { id: 'drivers', label: 'Livreurs', icon: Bike, badge: drivers.length > 0 ? drivers.length : null },
    { id: 'sales', label: 'Ventes & Marges', icon: TrendingUp }
  ];

  return (
    <div className="min-h-screen bg-creme flex flex-col font-sans pb-20 md:pb-8">
      {/* Header */}
      <header className="bg-white border-b border-mousse/15 sticky top-0 z-30 px-4 md:px-8 py-3 flex items-center justify-between shadow-sm gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-mousse flex items-center justify-center font-serif italic font-bold text-xl text-creme shadow-sm flex-shrink-0">
            R
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-bold text-sm sm:text-base text-charbon truncate">{restaurantProfile.name}</h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-argile/10 text-argile font-bold border border-argile/20">
                {restaurantProfile.plan}
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-mousse/10 text-mousse font-semibold hidden sm:inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 text-argile" />
                {restaurantProfile.region} • {restaurantProfile.city}
              </span>
            </div>
            <span className="text-[11px] font-mono text-charbon/55 block truncate">
              Lien client : {shareUrl}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={copyShareLink}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold hover:bg-emerald-100"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copier le lien</span>
          </button>

          <button
            onClick={() => openPublicMenu(restaurantProfile.slug)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-argile text-white text-xs font-semibold hover:bg-argile-hover"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Menu Client</span>
          </button>

          <button
            onClick={() => setCurrentTab('settings')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
              currentTab === 'settings' ? 'bg-mousse text-white border-mousse' : 'border-mousse/20 text-charbon hover:bg-creme'
            }`}
          >
            <Settings className="w-3.5 h-3.5 text-argile" />
            <span className="hidden sm:inline">Paramètres</span>
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto w-full px-4 md:px-8 py-6 flex-1 flex flex-col">
        {/* Alerte statut abonnement */}
        {restaurantProfile.subscriptionStatus !== 'Actif' && (
          <div className="mb-5 p-4 rounded-2xl bg-amber-50 border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-start gap-2.5 text-amber-900">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <strong>Abonnement : {restaurantProfile.subscriptionStatus}.</strong>{' '}
                Votre paiement est en attente de confirmation réelle ou nécessite un renouvellement.
              </div>
            </div>
            <button
              onClick={() => setCurrentTab('settings')}
              className="px-4 py-2 rounded-full bg-argile text-white font-semibold whitespace-nowrap self-start sm:self-center"
            >
              Gérer l’abonnement
            </button>
          </div>
        )}

        {/* Barre rapide de partage du menu numérique */}
        <div className="mb-6 bg-mousse text-creme rounded-3xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1 min-w-0">
            <div className="text-xs font-mono uppercase tracking-wider text-argile font-bold flex items-center gap-1.5">
              <Share2 className="w-3.5 h-3.5" />
              <span>Votre Menu Numérique Partageable</span>
            </div>
            <div className="text-xs sm:text-sm font-mono text-white truncate">
              {shareUrl}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
            <button
              onClick={copyShareLink}
              className="px-3.5 py-2 rounded-full bg-white text-charbon text-xs font-bold flex items-center gap-1.5 hover:bg-creme"
            >
              <Copy className="w-3.5 h-3.5 text-argile" />
              <span>Copier le lien</span>
            </button>

            <a
              href={`https://wa.me/?text=${encodeURIComponent(`Découvrez le menu de ${restaurantProfile.name} et commandez directement en ligne ici : ${shareUrl}`)}`}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
            >
              Partager WhatsApp
            </a>

            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold"
            >
              Partager Facebook
            </a>
          </div>
        </div>

        {/* Navigation Desktop */}
        <nav className="hidden md:flex items-center gap-2.5 pb-6 overflow-x-auto">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setCurrentTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-sm whitespace-nowrap transition-all border ${
                  isActive
                    ? 'bg-mousse text-white border-mousse shadow-md font-bold'
                    : 'bg-white text-charbon/75 border-mousse/15 hover:bg-creme font-medium'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-argile' : 'text-charbon/60'}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-bold ${
                    isActive ? 'bg-argile text-white' : 'bg-mousse/10 text-mousse'
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <main className="flex-1">
          {currentTab === 'orders' && <OrdersManager />}
          {currentTab === 'menu' && <MenuManager />}
          {currentTab === 'customers' && <CustomersManager />}
          {currentTab === 'drivers' && <DriversManager />}
          {currentTab === 'sales' && <SalesMarginsManager />}
          {currentTab === 'settings' && <SubscriptionManager />}
        </main>
      </div>

      {/* Navigation Mobile en bas */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-mousse/15 px-1 py-1.5 flex items-center justify-around shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setCurrentTab(tab.id)}
              className={`relative flex flex-col items-center justify-center py-1.5 px-2 rounded-2xl ${
                isActive ? 'text-mousse font-bold bg-mousse/10' : 'text-charbon/60'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-argile' : ''}`} />
              <span className="text-[10px] mt-0.5">{tab.label}</span>
              {tab.badge && (
                <span className="absolute top-1 right-1 min-w-[15px] h-4 px-1 rounded-full text-[9px] font-mono font-bold flex items-center justify-center bg-argile text-white">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
