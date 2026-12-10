import React, { useState, useEffect } from 'react';
import { useRestoPilot, formatFCFA } from '../../context/RestoPilotContext';
import {
  CreditCard,
  Building,
  Check,
  Sparkles,
  MapPin,
  Smartphone,
  Clock,
  X
} from 'lucide-react';

export default function SubscriptionManager() {
  const {
    restaurantProfile,
    updateProfileSettings,
    submitSubscriptionPayment,
    subscriptionPayments,
    subscriptionPlansSenegal,
    senegalRegions,
    regionalProfiles
  } = useRestoPilot();

  const [profileForm, setProfileForm] = useState(restaurantProfile);
  const [paymentModalPlan, setPaymentModalPlan] = useState(null);
  const [payForm, setPayForm] = useState({
    paymentMethod: 'Wave',
    payerPhone: '',
    transactionReference: ''
  });

  useEffect(() => {
    setProfileForm(restaurantProfile);
    setPayForm(prev => ({ ...prev, payerPhone: prev.payerPhone || restaurantProfile.phone || '' }));
  }, [restaurantProfile]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    await updateProfileSettings(profileForm);
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    if (!paymentModalPlan) return;
    await submitSubscriptionPayment({
      plan: paymentModalPlan.id,
      paymentMethod: payForm.paymentMethod,
      payerPhone: payForm.payerPhone,
      transactionReference: payForm.transactionReference
    });
    setPayForm({ paymentMethod: 'Wave', payerPhone: restaurantProfile.phone || '', transactionReference: '' });
    setPaymentModalPlan(null);
  };

  const activeRegionInfo = regionalProfiles[profileForm.region] || regionalProfiles.Dakar;

  return (
    <div className="space-y-8">
      <div className="bg-creme-card p-6 rounded-3xl border border-mousse/15 shadow-sm">
        <h2 className="text-2xl font-bold text-charbon flex items-center gap-2">
          <CreditCard className="w-6 h-6 text-argile" />
          <span>Paramètres &amp; Abonnement — {restaurantProfile.name}</span>
        </h2>
        <p className="text-xs text-charbon/65 mt-1">
          Personnalisez votre page menu numérique, choisissez votre région du Sénégal et gérez votre formule en FCFA.
        </p>
      </div>

      {/* Formules d'abonnement */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="font-bold text-lg text-charbon">Formules mensuelles (FCFA)</h3>
          <span className={`text-xs font-mono px-3 py-1 rounded-full border font-semibold w-fit ${
            restaurantProfile.subscriptionStatus === 'Actif'
              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
              : 'bg-amber-100 text-amber-800 border-amber-300'
          }`}>
            Statut : {restaurantProfile.subscriptionStatus}
            {restaurantProfile.renewalDate ? ` (Expire le ${restaurantProfile.renewalDate})` : ''}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {subscriptionPlansSenegal.map(plan => {
            const isCurrentActive = restaurantProfile.plan === plan.id && restaurantProfile.subscriptionStatus === 'Actif';
            return (
              <div
                key={plan.id}
                className={`rounded-3xl p-6 flex flex-col justify-between border-2 ${
                  isCurrentActive ? 'bg-mousse text-creme border-argile shadow-xl' : 'bg-white text-charbon border-mousse/15 shadow-sm'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h4 className="font-bold text-xl">{plan.name}</h4>
                      <p className={`text-xs mt-1 ${isCurrentActive ? 'text-creme/75' : 'text-charbon/60'}`}>{plan.description}</p>
                    </div>
                    {plan.popular && <Sparkles className="w-5 h-5 text-argile flex-shrink-0" />}
                  </div>

                  <div className="flex items-baseline gap-1.5 font-mono">
                    <span className="text-2xl lg:text-3xl font-bold">{formatFCFA(plan.price)}</span>
                    <span className={`text-xs ${isCurrentActive ? 'text-creme/70' : 'text-charbon/50'}`}>/ mois</span>
                  </div>

                  <ul className="space-y-2 pt-3 border-t border-black/10 text-xs">
                    {plan.features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className={`w-4 h-4 mt-0.5 flex-shrink-0 ${isCurrentActive ? 'text-argile' : 'text-mousse'}`} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => setPaymentModalPlan(plan)}
                  className="mt-6 w-full py-3 rounded-full bg-argile text-white font-bold text-xs hover:bg-argile-hover"
                >
                  {isCurrentActive ? 'Renouveler 30 jours' : `Choisir ${plan.name}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Historique paiements */}
      <div className="bg-white rounded-3xl p-6 border border-mousse/15 shadow-sm space-y-4">
        <h3 className="font-bold text-lg text-charbon flex items-center gap-2">
          <Clock className="w-5 h-5 text-argile" />
          <span>Suivi des Paiements &amp; Expirations</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-creme-card border-b border-mousse/10 text-[11px] font-mono uppercase text-charbon/60">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Formule</th>
                <th className="py-3 px-4">Montant</th>
                <th className="py-3 px-4">Moyen &amp; Référence</th>
                <th className="py-3 px-4">Expire le</th>
                <th className="py-3 px-4 text-right">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mousse/10">
              {subscriptionPayments.map(p => (
                <tr key={p.id}>
                  <td className="py-3 px-4 font-mono">{p.createdAt.slice(0, 10)}</td>
                  <td className="py-3 px-4 font-bold">{p.plan}</td>
                  <td className="py-3 px-4 font-mono font-bold">{formatFCFA(p.amountFcfa)}</td>
                  <td className="py-3 px-4 font-mono">{p.paymentMethod} • {p.transactionReference}</td>
                  <td className="py-3 px-4 font-mono">{p.expiresAt ? p.expiresAt.slice(0, 10) : 'En attente'}</td>
                  <td className="py-3 px-4 text-right">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                      p.status === 'Confirmé' ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : p.status === 'Refusé' ? 'bg-red-50 text-red-700 border-red-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Profil Restaurant & 14 Régions */}
      <div className="bg-white rounded-3xl p-6 border border-mousse/15 shadow-sm space-y-5">
        <h3 className="font-bold text-lg text-charbon flex items-center gap-2">
          <Building className="w-5 h-5 text-argile" />
          <span>Informations &amp; Localisation (14 Régions)</span>
        </h3>

        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Nom du restaurant</label>
              <input type="text" value={profileForm.name || ''} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Téléphone</label>
              <input type="text" value={profileForm.phone || ''} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs font-mono" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Région (14 régions)</label>
              <select
                value={profileForm.region || 'Dakar'}
                onChange={(e) => setProfileForm({ ...profileForm, region: e.target.value, city: regionalProfiles[e.target.value]?.chefLieu || profileForm.city })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs font-semibold"
              >
                {senegalRegions.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Ville</label>
              <input type="text" value={profileForm.city || ''} onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Quartier / Adresse</label>
              <input type="text" value={profileForm.locality || ''} onChange={(e) => setProfileForm({ ...profileForm, locality: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs" />
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-creme/50 border border-mousse/10 text-xs flex items-start gap-2">
            <MapPin className="w-4 h-4 text-argile flex-shrink-0 mt-0.5" />
            <span><strong>{profileForm.region} :</strong> {activeRegionInfo.localContextNote}</span>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Description affichée sur le menu client</label>
            <textarea rows="2" value={profileForm.description || ''} onChange={(e) => setProfileForm({ ...profileForm, description: e.target.value })} className="w-full px-3.5 py-2 rounded-xl bg-creme/30 border border-mousse/20 text-xs" />
          </div>

          <button type="submit" className="px-6 py-3 rounded-full bg-mousse text-white text-xs font-bold">
            Enregistrer les informations
          </button>
        </form>
      </div>

      {/* Modal Paiement */}
      {paymentModalPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charbon/70 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-mousse/10 pb-3">
              <div>
                <span className="text-xs font-mono text-argile font-bold uppercase">Règlement Abonnement</span>
                <h3 className="font-bold text-xl text-charbon">{paymentModalPlan.name} — {formatFCFA(paymentModalPlan.price)}</h3>
              </div>
              <button onClick={() => setPaymentModalPlan(null)} className="w-8 h-8 rounded-full bg-charbon/5 flex items-center justify-center"><X className="w-4 h-4" /></button>
            </div>

            <form onSubmit={handlePaymentSubmit} className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'Wave', cls: 'bg-sky-500 text-white border-sky-500' },
                  { id: 'Orange Money', cls: 'bg-orange-500 text-white border-orange-500' },
                  { id: 'Free Money', cls: 'bg-red-600 text-white border-red-600' }
                ].map(pm => (
                  <button key={pm.id} type="button" onClick={() => setPayForm({ ...payForm, paymentMethod: pm.id })} className={`py-2.5 px-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 ${payForm.paymentMethod === pm.id ? pm.cls : 'bg-white border-mousse/20'}`}>
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>{pm.id}</span>
                  </button>
                ))}
              </div>

              <input required type="tel" placeholder="Numéro payeur (+221...)" value={payForm.payerPhone} onChange={(e) => setPayForm({ ...payForm, payerPhone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs font-mono" />
              <input required type="text" placeholder="Référence / ID transaction" value={payForm.transactionReference} onChange={(e) => setPayForm({ ...payForm, transactionReference: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs font-mono" />

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                L'abonnement sera activé pour 30 jours uniquement après confirmation réelle du paiement.
              </div>

              <button type="submit" className="w-full py-3 rounded-full bg-argile text-white text-xs font-bold">
                Envoyer pour confirmation ({formatFCFA(paymentModalPlan.price)})
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
