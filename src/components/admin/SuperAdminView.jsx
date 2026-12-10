import React, { useState, useEffect, useCallback } from 'react';
import { useRestoPilot, formatFCFA } from '../../context/RestoPilotContext';
import {
  Shield,
  Building,
  TrendingUp,
  Search,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Clock,
  Lock,
  LogIn
} from 'lucide-react';

export default function SuperAdminView() {
  const {
    isAdminAuthenticated,
    adminUser,
    loginSuperAdmin,
    adminFetch,
    setCurrentView,
    openPublicMenu,
    showNotification
  } = useRestoPilot();

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [tenants, setTenants] = useState([]);
  const [payments, setPayments] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('payments');

  const loadOverview = useCallback(async () => {
    if (!isAdminAuthenticated) return;
    try {
      const data = await adminFetch('/api/superadmin/overview', { method: 'GET' });
      setTenants(data.tenants || []);
      setPayments(data.payments || []);
    } catch (err) {
      showNotification(err.message, 'warning');
    }
  }, [isAdminAuthenticated, adminFetch, showNotification]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      await loginSuperAdmin({ email: loginEmail, password: loginPassword });
      setLoginPassword('');
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleConfirmPayment = async (payId) => {
    try {
      const res = await adminFetch(`/api/superadmin/payments/${payId}/confirm`, { method: 'POST' });
      showNotification(res.message, 'success');
      await loadOverview();
    } catch (err) {
      showNotification(err.message, 'warning');
    }
  };

  const handleRejectPayment = async (payId) => {
    try {
      const res = await adminFetch(`/api/superadmin/payments/${payId}/reject`, { method: 'POST' });
      showNotification(res.message, 'warning');
      await loadOverview();
    } catch (err) {
      showNotification(err.message, 'warning');
    }
  };

  const handleMarkExpired = async (tenantId) => {
    try {
      const res = await adminFetch(`/api/superadmin/tenants/${tenantId}/expire`, { method: 'POST' });
      showNotification(res.message, 'info');
      await loadOverview();
    } catch (err) {
      showNotification(err.message, 'warning');
    }
  };

  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-[88vh] bg-charbon text-creme flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md bg-charbon-deep rounded-3xl p-8 border border-white/10 shadow-2xl space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-sky-900 border border-sky-400/40 flex items-center justify-center text-sky-300">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-argile font-bold">
                Accès Exclusif Super Admin
              </span>
              <h1 className="text-xl font-bold text-white">Connexion Administrateur</h1>
            </div>
          </div>

          <p className="text-xs text-creme/70 leading-relaxed">
            Espace réservé uniquement au super administrateur pour gérer les restaurants inscrits, confirmer les paiements et suivre les abonnements.
          </p>

          {loginError && (
            <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-300">
              {loginError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-creme/80 mb-1">Email Super Administrateur</label>
              <input
                required
                type="email"
                placeholder="assia@restoflow.sn"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-charbon border border-white/15 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-creme/80 mb-1">Mot de passe</label>
              <input
                required
                type="password"
                placeholder="••••••••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-charbon border border-white/15 text-xs text-white font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="btn-magnetic w-full py-3 rounded-full bg-argile text-white font-sans text-xs font-bold shadow-lg flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>{loginLoading ? 'Vérification...' : 'Ouvrir l’espace Admin'}</span>
            </button>
          </form>

          <button onClick={() => setCurrentView('landing')} className="w-full text-center text-xs text-creme/50 hover:text-white">
            ← Retourner à l'accueil
          </button>
        </div>
      </div>
    );
  }

  const activeTenants = tenants.filter(t => t.profile.subscriptionStatus === 'Actif');
  const pendingPayments = payments.filter(p => p.status === 'En attente');
  const expiredTenants = tenants.filter(t => t.profile.subscriptionStatus === 'Expiré');
  const totalMrr = activeTenants.reduce((sum, t) => sum + (t.profile.monthlyFee || 0), 0);

  const filteredRestos = tenants.filter(r =>
    r.profile.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (r.profile.region || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (r.profile.city || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-charbon text-creme flex flex-col font-sans">
      <header className="bg-charbon-deep border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-sky-900 border border-sky-400/40 flex items-center justify-center text-sky-300">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-sans font-bold text-base text-white">Administration RestoFlow</h1>
            <span className="text-[11px] font-mono text-creme/55">{adminUser?.name} ({adminUser?.email})</span>
          </div>
        </div>

        <button
          onClick={() => setCurrentView('landing')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/15 text-xs text-creme/80 hover:text-white"
        >
          <ExternalLink className="w-3.5 h-3.5 text-argile" />
          <span>Accueil Site</span>
        </button>
      </header>

      <div className="max-w-7xl mx-auto w-full px-4 md:px-8 py-8 space-y-8 flex-1">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-charbon-deep rounded-3xl p-5 border border-white/10 space-y-1">
            <span className="text-xs font-mono text-creme/50 uppercase">Abonnements Actifs</span>
            <div className="text-2xl font-mono font-bold text-white">{formatFCFA(totalMrr)}</div>
            <span className="text-[11px] text-emerald-400 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{activeTenants.length} restaurant(s) actif(s)</span>
            </span>
          </div>

          <div className="bg-charbon-deep rounded-3xl p-5 border border-white/10 space-y-1">
            <span className="text-xs font-mono text-creme/50 uppercase">Paiements à Confirmer</span>
            <div className="text-2xl font-mono font-bold text-amber-400">{pendingPayments.length}</div>
            <span className="text-[11px] text-creme/60">Activation après validation réelle</span>
          </div>

          <div className="bg-charbon-deep rounded-3xl p-5 border border-white/10 space-y-1">
            <span className="text-xs font-mono text-creme/50 uppercase">Abonnements Expirés</span>
            <div className="text-2xl font-mono font-bold text-red-400">{expiredTenants.length}</div>
            <span className="text-[11px] text-creme/60">En attente de renouvellement</span>
          </div>

          <div className="bg-charbon-deep rounded-3xl p-5 border border-white/10 space-y-1">
            <span className="text-xs font-mono text-creme/50 uppercase">Restaurants Inscrits</span>
            <div className="text-2xl font-mono font-bold text-sky-300">{tenants.length}</div>
            <span className="text-[11px] text-creme/60">14 régions du Sénégal</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('payments')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold border flex items-center gap-2 ${
              activeTab === 'payments' ? 'bg-argile text-white border-argile' : 'bg-charbon-deep text-creme/70 border-white/10'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Paiements &amp; Confirmations ({pendingPayments.length} en attente)</span>
          </button>
          <button
            onClick={() => setActiveTab('tenants')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold border flex items-center gap-2 ${
              activeTab === 'tenants' ? 'bg-argile text-white border-argile' : 'bg-charbon-deep text-creme/70 border-white/10'
            }`}
          >
            <Building className="w-4 h-4" />
            <span>Restaurants Inscrits ({tenants.length})</span>
          </button>
        </div>

        {activeTab === 'payments' && (
          <div className="bg-charbon-deep rounded-3xl p-6 border border-white/10 space-y-4">
            <h2 className="text-lg font-bold text-white">Confirmation des Paiements (Wave, Orange Money, Free Money)</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead className="bg-white/5 border-b border-white/10 text-[11px] font-mono uppercase text-creme/60">
                  <tr>
                    <th className="py-3 px-4">Restaurant</th>
                    <th className="py-3 px-4">Formule</th>
                    <th className="py-3 px-4">Montant</th>
                    <th className="py-3 px-4">Moyen</th>
                    <th className="py-3 px-4">N° &amp; Référence</th>
                    <th className="py-3 px-4">Expire le</th>
                    <th className="py-3 px-4">Statut</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-mono">
                  {payments.map(p => (
                    <tr key={p.id} className="hover:bg-white/5">
                      <td className="py-3.5 px-4 font-sans">
                        <div className="font-semibold text-white">{p.tenantName}</div>
                        <div className="text-[10px] text-creme/50">{p.tenantRegion} — {p.tenantCity}</div>
                      </td>
                      <td className="py-3.5 px-4 text-argile font-bold">{p.plan}</td>
                      <td className="py-3.5 px-4 text-white font-bold">{formatFCFA(p.amountFcfa)}</td>
                      <td className="py-3.5 px-4 font-sans text-creme/85">{p.paymentMethod}</td>
                      <td className="py-3.5 px-4">
                        <div className="text-white">{p.payerPhone}</div>
                        <div className="text-[10px] text-sky-300">Réf : {p.transactionReference}</div>
                      </td>
                      <td className="py-3.5 px-4 text-creme/70">{p.expiresAt ? p.expiresAt.slice(0, 10) : '—'}</td>
                      <td className="py-3.5 px-4">
                        <span className={`text-[10px] px-2.5 py-0.5 rounded-full border font-sans font-semibold ${
                          p.status === 'Confirmé'
                            ? 'bg-emerald-950/70 text-emerald-400 border-emerald-500/40'
                            : p.status === 'Refusé'
                            ? 'bg-red-950/70 text-red-400 border-red-500/40'
                            : 'bg-amber-950/70 text-amber-300 border-amber-500/40'
                        }`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {p.status === 'En attente' && (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleConfirmPayment(p.id)}
                              className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-sans font-semibold flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Confirmer &amp; Activer</span>
                            </button>
                            <button
                              onClick={() => handleRejectPayment(p.id)}
                              className="px-2.5 py-1.5 rounded-xl bg-red-600/80 hover:bg-red-700 text-white text-[11px] font-sans font-semibold flex items-center gap-1"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Refuser</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'tenants' && (
          <div className="bg-charbon-deep rounded-3xl p-6 border border-white/10 space-y-5">
            <div className="flex items-center gap-2 bg-charbon px-3.5 py-2 rounded-xl border border-white/10 max-w-sm">
              <Search className="w-4 h-4 text-creme/50" />
              <input
                type="text"
                placeholder="Rechercher par nom, région ou ville..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent text-xs w-full focus:outline-none text-white"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead className="bg-white/5 border-b border-white/10 text-[11px] font-mono uppercase text-creme/60">
                  <tr>
                    <th className="py-3 px-4">Restaurant</th>
                    <th className="py-3 px-4">Région / Ville</th>
                    <th className="py-3 px-4">Menu &amp; Commandes</th>
                    <th className="py-3 px-4">Formule</th>
                    <th className="py-3 px-4">Statut</th>
                    <th className="py-3 px-4">Expire le</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-mono">
                  {filteredRestos.map(resto => (
                    <tr key={resto.profile.id} className="hover:bg-white/5">
                      <td className="py-3.5 px-4 font-sans font-semibold text-white">
                        {resto.profile.name}
                        <span className="block text-[10px] font-mono text-creme/45">/?menu={resto.profile.slug}</span>
                      </td>
                      <td className="py-3.5 px-4 font-sans text-creme/80">{resto.profile.region} — {resto.profile.city}</td>
                      <td className="py-3.5 px-4 text-creme/70">{resto.dishesCount} plats • {resto.ordersCount} cmd</td>
                      <td className="py-3.5 px-4 text-argile font-bold">{resto.profile.plan} ({formatFCFA(resto.profile.monthlyFee)})</td>
                      <td className="py-3.5 px-4">
                        <span className={`text-[10px] px-2.5 py-0.5 rounded-full border font-sans font-semibold ${
                          resto.profile.subscriptionStatus === 'Actif'
                            ? 'bg-emerald-950/70 text-emerald-400 border-emerald-500/40'
                            : resto.profile.subscriptionStatus === 'Expiré'
                            ? 'bg-red-950/70 text-red-400 border-red-500/40'
                            : 'bg-amber-950/70 text-amber-300 border-amber-500/40'
                        }`}>
                          {resto.profile.subscriptionStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-creme/70">{resto.profile.renewalDate || 'Non activé'}</td>
                      <td className="py-3.5 px-4 text-right flex items-center justify-end gap-2">
                        <button
                          onClick={() => openPublicMenu(resto.profile.slug)}
                          className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white font-sans text-[11px]"
                        >
                          Voir Menu
                        </button>
                        {resto.profile.subscriptionStatus === 'Actif' && (
                          <button
                            onClick={() => handleMarkExpired(resto.profile.id)}
                            className="px-2.5 py-1 rounded-xl bg-red-600/70 hover:bg-red-600 text-white font-sans text-[11px]"
                          >
                            Expirer
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
