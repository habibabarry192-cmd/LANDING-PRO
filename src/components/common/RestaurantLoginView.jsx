import React, { useState } from 'react';
import { useRestoPilot } from '../../context/RestoPilotContext';
import { Lock, LogIn, MapPin, ArrowLeft, ExternalLink } from 'lucide-react';

export default function RestaurantLoginView() {
  const {
    loginRestaurant,
    demoMenus,
    openPublicMenu,
    setCurrentView
  } = useRestoPilot();

  const [email, setEmail] = useState('');
  const [secret, setSecret] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await loginRestaurant({ email, password: secret, pin: secret });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (userId) => {
    setError('');
    setSubmitting(true);
    try {
      await loginRestaurant({ userId, pin: '1111' });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] bg-creme flex items-center justify-center p-4 sm:p-8 font-sans">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-8 border border-mousse/15 shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <button
              onClick={() => setCurrentView('landing')}
              className="inline-flex items-center gap-1.5 text-xs text-charbon/60 hover:text-charbon"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Retour à l'accueil</span>
            </button>

            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-mousse text-creme flex items-center justify-center">
                <Lock className="w-5 h-5 text-argile" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-charbon">Espace Restaurant</h2>
                <p className="text-xs text-charbon/60">
                  Connectez-vous pour gérer votre menu numérique et vos commandes
                </p>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-charbon/80 mb-1">Email du restaurant</label>
                <input
                  required
                  type="email"
                  placeholder="Ex : contact@monresto.sn"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-charbon/80 mb-1">Mot de passe</label>
                <input
                  required
                  type="password"
                  placeholder="••••••••"
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-magnetic w-full py-3 rounded-full bg-argile text-white font-sans text-xs font-bold shadow-md flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>{submitting ? 'Connexion...' : 'Accéder à mon tableau de bord'}</span>
              </button>
            </form>
          </div>

          <div className="pt-4 border-t border-mousse/10 text-xs text-charbon/60 text-center">
            Pas encore de menu numérique ?{' '}
            <button onClick={() => setCurrentView('landing')} className="text-argile font-semibold hover:underline">
              Inscrire mon restaurant
            </button>
          </div>
        </div>

        {/* Restaurants Démo */}
        <div className="lg:col-span-6 bg-creme-card rounded-3xl p-6 sm:p-8 border border-mousse/15 space-y-4">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-argile font-bold">
              Démonstration Rapide
            </span>
            <h3 className="text-lg font-bold text-charbon mt-0.5">
              Tester un restaurant ou voir son menu client
            </h3>
          </div>

          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {demoMenus.map(resto => (
              <div key={resto.id} className="bg-white rounded-2xl p-4 border border-mousse/15 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm text-charbon">{resto.name}</div>
                    <div className="text-[11px] text-charbon/60 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-argile" />
                      <span>{resto.region} • {resto.city}</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-mousse/10 text-mousse font-semibold">
                    {resto.plan}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {resto.owner && (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleDemoLogin(resto.owner.id)}
                      className="py-2 px-3 rounded-xl bg-mousse text-white hover:bg-mousse-dark text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      <LogIn className="w-3.5 h-3.5 text-argile" />
                      <span>Gérer ce resto</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => openPublicMenu(resto.slug)}
                    className="py-2 px-3 rounded-xl bg-creme/60 hover:bg-creme text-charbon border border-mousse/15 text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-argile" />
                    <span>Menu Client</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
