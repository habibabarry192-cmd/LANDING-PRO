import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRestoPilot, formatFCFA } from '../../context/RestoPilotContext';
import {
  Share2,
  ShieldCheck,
  Sparkles,
  ArrowUpRight,
  ChevronRight,
  Check,
  X,
  ArrowRight,
  LayoutDashboard,
  Menu,
  MapPin,
  Smartphone,
  ShoppingBag,
  Users,
  Bike,
  TrendingUp,
  ExternalLink
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export default function LandingView() {
  const {
    setCurrentView,
    openPublicMenu,
    demoMenus,
    registerRestaurant,
    senegalRegions,
    regionalProfiles,
    subscriptionPlansSenegal,
    showNotification
  } = useRestoPilot();

  const containerRef = useRef(null);
  const [navScrolled, setNavScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [registerSubmitting, setRegisterSubmitting] = useState(false);
  const [registerError, setRegisterError] = useState('');
  const [regForm, setRegForm] = useState({
    name: '',
    region: 'Dakar',
    city: 'Dakar',
    locality: '',
    cuisineType: 'Restaurant Sénégalais',
    plan: 'Professionnel',
    ownerName: '',
    phone: '',
    ownerEmail: '',
    password: '',
    paymentMethod: 'Wave',
    payerPhone: '',
    transactionReference: ''
  });

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 35,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.1,
        delay: 0.15
      });

      gsap.from('.feature-card', {
        scrollTrigger: {
          trigger: '.features-grid',
          start: 'top 80%',
          toggleActions: 'play none none none'
        },
        y: 40,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        stagger: 0.12
      });
    }, containerRef);

    const handleScroll = () => setNavScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      ctx.revert();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const openRegistration = (planId = 'Professionnel') => {
    setRegisterError('');
    setRegForm(prev => ({ ...prev, plan: planId }));
    setRegisterModalOpen(true);
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setRegisterError('');
    setRegisterSubmitting(true);
    try {
      await registerRestaurant(regForm);
      setRegisterModalOpen(false);
    } catch (err) {
      setRegisterError(err.message);
      showNotification(err.message, 'warning');
    } finally {
      setRegisterSubmitting(false);
    }
  };

  const selectedRegionInfo = regionalProfiles[regForm.region] || regionalProfiles.Dakar;
  const selectedPlanObj = subscriptionPlansSenegal.find(p => p.id === regForm.plan) || subscriptionPlansSenegal[1];

  return (
    <div ref={containerRef} className="relative min-h-screen bg-creme text-charbon selection:bg-argile selection:text-white font-sans overflow-x-hidden">
      {/* NAVBAR */}
      <header className="fixed top-12 sm:top-14 left-0 right-0 z-30 flex justify-center px-4 pointer-events-none">
        <nav
          className={`pointer-events-auto w-full max-w-5xl rounded-full px-5 py-3 transition-all duration-400 flex items-center justify-between ${
            navScrolled
              ? 'bg-[#F2F0E9]/95 backdrop-blur-xl border border-mousse/15 shadow-xl text-charbon'
              : 'bg-charbon/55 backdrop-blur-md border border-white/15 text-white'
          }`}
        >
          <a href="#" className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-serif italic font-bold text-lg ${
              navScrolled ? 'bg-mousse text-creme' : 'bg-white text-charbon'
            }`}>
              R
            </div>
            <div className="flex flex-col">
              <span className="font-outfit font-extrabold tracking-tight text-lg leading-none">
                Resto<span className="text-argile">Flow</span>
              </span>
              <span className={`text-[9px] font-mono tracking-widest uppercase ${
                navScrolled ? 'text-mousse/70' : 'text-creme/75'
              }`}>
                Menus &amp; Commandes • Sénégal
              </span>
            </div>
          </a>

          <div className="hidden md:flex items-center gap-6 text-xs font-mono tracking-wider uppercase font-medium">
            <a href="#features" className="hover:text-argile transition-colors">Concept</a>
            <a href="#demos" className="hover:text-argile transition-colors">Menus Live</a>
            <a href="#regions" className="hover:text-argile transition-colors">14 Régions</a>
            <a href="#pricing" className="hover:text-argile transition-colors">Abonnements</a>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentView('dashboard')}
              className="btn-magnetic px-4 py-2 rounded-full bg-mousse text-creme text-xs font-sans font-semibold border border-mousse-light hidden sm:flex items-center gap-1.5 shadow-sm"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-argile" />
              <span>Connexion</span>
            </button>

            <button
              onClick={() => openRegistration('Professionnel')}
              className="btn-magnetic px-4 py-2 rounded-full bg-argile text-white text-xs font-sans font-semibold shadow-md flex items-center gap-1.5"
            >
              <span>Créer mon Menu</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-full bg-white/15"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </nav>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-charbon/95 backdrop-blur-lg flex flex-col p-6 text-creme md:hidden">
          <div className="flex justify-between items-center pb-6 border-b border-white/10">
            <span className="font-outfit font-bold text-xl">Resto<span className="text-argile">Flow</span></span>
            <button onClick={() => setMobileMenuOpen(false)} className="p-2"><X className="w-6 h-6" /></button>
          </div>
          <div className="flex flex-col gap-5 py-8 text-base font-sans font-semibold">
            <a href="#features" onClick={() => setMobileMenuOpen(false)}>1. Comment ça marche</a>
            <a href="#demos" onClick={() => setMobileMenuOpen(false)}>2. Exemples de menus clients</a>
            <a href="#regions" onClick={() => setMobileMenuOpen(false)}>3. Les 14 régions du Sénégal</a>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)}>4. Abonnements FCFA</a>
          </div>
          <div className="mt-auto space-y-3">
            <button onClick={() => { setMobileMenuOpen(false); setCurrentView('dashboard'); }} className="w-full py-3.5 rounded-full bg-mousse text-white text-xs uppercase font-bold">
              Espace Restaurant
            </button>
            <button onClick={() => { setMobileMenuOpen(false); openRegistration('Professionnel'); }} className="w-full py-3.5 rounded-full bg-argile text-white text-xs uppercase font-bold">
              Créer mon Menu Numérique
            </button>
          </div>
        </div>
      )}

      {/* HERO */}
      <section className="relative min-h-[100dvh] w-full flex flex-col justify-end overflow-hidden pt-32 pb-16 md:pb-24 px-6 md:px-14 lg:px-20 text-white">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=2200&auto=format&fit=crop"
            alt="Cuisine sénégalaise RestoFlow"
            className="w-full h-full object-cover object-center filter brightness-[0.68] contrast-[1.05]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charbon via-mousse-deep/75 to-charbon/30 mix-blend-multiply" />
          <div className="absolute inset-0 bg-gradient-to-r from-charbon/90 via-charbon/55 to-transparent" />
        </div>

        <div className="relative z-10 max-w-4xl space-y-6">
          <div className="hero-stagger inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-mousse/75 border border-creme/25 backdrop-blur-md text-creme">
            <span className="w-2 h-2 rounded-full bg-argile animate-ping" />
            <span className="text-[11px] font-mono uppercase tracking-wider">
              Menus Numériques &amp; Commandes en Ligne • 14 Régions du Sénégal
            </span>
          </div>

          <div className="hero-stagger space-y-1">
            <h1 className="font-sans font-bold tracking-tight text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-creme/95 leading-tight">
              Partagez votre menu,
            </h1>
            <h2 className="font-serif italic font-normal text-6xl sm:text-7xl md:text-8xl lg:text-[7rem] text-white leading-[0.94] drop-shadow-sm">
              Recevez vos commandes<span className="text-argile">.</span>
            </h2>
          </div>

          <p className="hero-stagger max-w-2xl text-base md:text-lg text-creme/90 leading-relaxed pt-2">
            Chaque restaurant obtient son <strong>lien unique</strong> à partager sur WhatsApp et Facebook. Vos clients voient vos plats en photo et commandent sans créer de compte. Vous gérez vos commandes, vos clients, vos livreurs et vos marges dans un seul endroit.
          </p>

          <div className="hero-stagger pt-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <button
              onClick={() => openRegistration('Professionnel')}
              className="btn-magnetic px-8 py-4 rounded-full bg-argile text-white text-xs uppercase tracking-widest font-bold shadow-xl shadow-argile/30 group"
            >
              <span className="flex items-center gap-3">
                <span>Créer mon Menu Numérique</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </span>
            </button>

            <button
              onClick={() => {
                const firstSlug = demoMenus[0]?.slug || 'le-teranga-dakar';
                openPublicMenu(firstSlug);
              }}
              className="btn-magnetic px-6 py-4 rounded-full bg-creme/15 hover:bg-creme/25 border border-creme/30 text-creme text-xs uppercase tracking-widest font-semibold backdrop-blur-sm"
            >
              <span className="flex items-center gap-2">
                <span>Voir un exemple de Menu Client</span>
                <ChevronRight className="w-4 h-4" />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* CONCEPT EN 3 PILIERS */}
      <section id="features" className="py-24 px-6 md:px-14 lg:px-20 max-w-7xl mx-auto">
        <div className="space-y-3 mb-14 max-w-2xl">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-mousse/10 text-mousse font-mono text-xs uppercase font-semibold">
            Simple &amp; Efficace
          </span>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-charbon">
            Zéro complication. <span className="font-serif italic font-normal text-mousse">100% orienté commandes</span>.
          </h2>
        </div>

        <div className="features-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="feature-card rounded-3xl bg-white p-6 border border-mousse/15 shadow-sm space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-argile/10 text-argile flex items-center justify-center">
              <Share2 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-charbon">1. Lien Unique Partageable</h3>
            <p className="text-xs text-charbon/70 leading-relaxed">
              Copiez votre lien et partagez-le sur WhatsApp, Facebook ou Instagram. Vos clients consultent vos plats avec photos et prix.
            </p>
          </div>

          <div className="feature-card rounded-3xl bg-white p-6 border border-mousse/15 shadow-sm space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-mousse/10 text-mousse flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-charbon">2. Commande Sans Compte</h3>
            <p className="text-xs text-charbon/70 leading-relaxed">
              Le client choisit ses plats, ses quantités, ajoute au panier et commande en 20 secondes sans installer d’application.
            </p>
          </div>

          <div className="feature-card rounded-3xl bg-white p-6 border border-mousse/15 shadow-sm space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-charbon">3. Clients &amp; Livreurs</h3>
            <p className="text-xs text-charbon/70 leading-relaxed">
              Chaque commande enregistre automatiquement les coordonnées du client. Assignez vos propres livreurs en un clic.
            </p>
          </div>

          <div className="feature-card rounded-3xl bg-white p-6 border border-mousse/15 shadow-sm space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-charbon">4. Ventes &amp; Marges</h3>
            <p className="text-xs text-charbon/70 leading-relaxed">
              Suivez clairement votre chiffre d’affaires et votre marge réelle par plat sans comptabilité lourde.
            </p>
          </div>
        </div>
      </section>

      {/* EXEMPELS DE MENUS NUMÉRIQUES EN DIRECT */}
      <section id="demos" className="py-16 px-6 md:px-14 lg:px-20 max-w-7xl mx-auto">
        <div className="bg-creme-card rounded-[2.5rem] p-8 md:p-12 border border-mousse/15 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-argile font-bold">Tester en Direct</span>
              <h2 className="text-2xl md:text-4xl font-bold text-charbon mt-1">
                Ouvrez un menu numérique client dès maintenant
              </h2>
            </div>
            <button
              onClick={() => setCurrentView('dashboard')}
              className="px-5 py-2.5 rounded-full bg-mousse text-white text-xs font-bold self-start"
            >
              Ouvrir l'Espace Restaurant
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {demoMenus.map(menu => (
              <div key={menu.id} className="bg-white rounded-3xl overflow-hidden border border-mousse/15 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="h-36 bg-charbon overflow-hidden relative">
                    <img src={menu.bannerUrl} alt={menu.name} className="w-full h-full object-cover" />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 text-white text-[10px] font-semibold">
                      {menu.region}
                    </span>
                  </div>
                  <div className="p-5 space-y-1">
                    <h3 className="font-bold text-base text-charbon">{menu.name}</h3>
                    <p className="text-xs text-charbon/60">{menu.cuisineType}</p>
                    <p className="text-[11px] font-mono text-mousse pt-1">/?menu={menu.slug}</p>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <button
                    onClick={() => openPublicMenu(menu.slug)}
                    className="w-full py-2.5 rounded-full bg-argile hover:bg-argile-hover text-white text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <span>Commander sur ce Menu</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 14 RÉGIONS */}
      <section id="regions" className="py-24 px-6 md:px-14 lg:px-20 bg-charbon text-creme">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-mono uppercase">
            <MapPin className="w-3.5 h-3.5 text-argile" />
            <span>Présent dans les 14 Régions du Sénégal</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold text-white leading-tight">
            De Dakar à Kédougou, de Saint-Louis à Ziguinchor.
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {senegalRegions.map(reg => (
              <span key={reg} className="px-4 py-2 rounded-full bg-white/10 border border-white/15 text-xs font-medium flex items-center gap-1.5">
                <MapPin className="w-3 h-3 text-argile" />
                {reg}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ABONNEMENTS */}
      <section id="pricing" className="py-24 px-6 md:px-14 lg:px-20 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-mousse/10 text-mousse font-mono text-xs uppercase font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-argile" />
            <span>Abonnements Mensuels</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-charbon">
            Tarifs clairs en <span className="font-serif italic font-normal text-mousse">FCFA</span>.
          </h2>
          <p className="text-charbon/75 text-base">
            Paiement via Wave, Orange Money ou Free Money. Activation après confirmation réelle du règlement.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {subscriptionPlansSenegal.map(plan => {
            const isPopular = Boolean(plan.popular);
            return (
              <div
                key={plan.id}
                className={`rounded-[2.5rem] p-8 sm:p-10 flex flex-col justify-between relative ${
                  isPopular ? 'bg-mousse text-creme border-2 border-argile/50 shadow-2xl lg:-translate-y-2' : 'bg-creme-card text-charbon border border-mousse/15 shadow-sm'
                }`}
              >
                {isPopular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-argile text-white font-mono text-[11px] uppercase font-semibold shadow-md">
                    Recommandé
                  </div>
                )}

                <div className="space-y-5">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className={`font-bold text-2xl ${isPopular ? 'text-white' : 'text-charbon'}`}>{plan.name}</h3>
                      <p className={`text-xs mt-1 ${isPopular ? 'text-creme/80' : 'text-charbon/65'}`}>{plan.description}</p>
                    </div>
                    {isPopular && <Sparkles className="w-5 h-5 text-argile flex-shrink-0" />}
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className={`font-mono font-extrabold text-3xl sm:text-4xl ${isPopular ? 'text-white' : 'text-charbon'}`}>
                      {formatFCFA(plan.price)}
                    </span>
                    <span className={`font-mono text-xs ${isPopular ? 'text-creme/70' : 'text-charbon/60'}`}>/ mois</span>
                  </div>

                  <ul className={`space-y-3 pt-4 border-t text-xs ${isPopular ? 'border-creme/15 text-creme/90' : 'border-mousse/10 text-charbon/80'}`}>
                    {plan.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <Check className={`w-4 h-4 mt-0.5 flex-shrink-0 ${isPopular ? 'text-argile' : 'text-mousse'}`} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => openRegistration(plan.id)}
                  className={`mt-8 w-full py-4 rounded-full text-xs uppercase tracking-wider font-bold ${
                    isPopular ? 'bg-argile text-white shadow-lg' : 'bg-mousse/10 hover:bg-mousse text-mousse hover:text-white border border-mousse/20'
                  }`}
                >
                  Choisir {plan.name}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-charbon text-creme py-10 px-6 text-center text-xs font-mono text-creme/60 space-y-2">
        <div className="text-white font-bold text-base font-sans">Resto<span className="text-argile">Flow</span> Sénégal</div>
        <div>Menus numériques &amp; commandes en ligne pour les 14 régions du Sénégal.</div>
      </footer>

      {/* MODAL INSCRIPTION */}
      {registerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charbon/80 backdrop-blur-md animate-fadeIn overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-[2rem] bg-creme text-charbon p-6 sm:p-8 shadow-2xl border border-mousse/20 my-8 max-h-[92vh] overflow-y-auto">
            <button onClick={() => setRegisterModalOpen(false)} className="sticky top-0 float-right w-9 h-9 rounded-full bg-charbon/10 flex items-center justify-center">
              <X className="w-5 h-5" />
            </button>

            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-argile font-semibold">Inscription • Sénégal</span>
                <h3 className="font-bold text-2xl text-charbon mt-1">Créer mon Menu Numérique</h3>
              </div>

              {registerError && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">{registerError}</div>}

              <div className="bg-white rounded-2xl p-4 border border-mousse/15 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Nom du restaurant *</label>
                    <input required type="text" placeholder="Ex : Chez Fatou" value={regForm.name} onChange={(e) => setRegForm({ ...regForm, name: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Spécialité</label>
                    <input type="text" placeholder="Ex : Cuisine sénégalaise, Dibiterie..." value={regForm.cuisineType} onChange={(e) => setRegForm({ ...regForm, cuisineType: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Région (14 régions) *</label>
                    <select required value={regForm.region} onChange={(e) => { const r = e.target.value; setRegForm({ ...regForm, region: r, city: regionalProfiles[r]?.chefLieu || '' }); }} className="w-full px-3 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs font-semibold">
                      {senegalRegions.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Ville *</label>
                    <input required type="text" value={regForm.city} onChange={(e) => setRegForm({ ...regForm, city: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs" />
                  </div>
                </div>

                <p className="text-[11px] text-charbon/70 bg-creme/50 p-2.5 rounded-xl">
                  <strong>{regForm.region} :</strong> {selectedRegionInfo.localContextNote}
                </p>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-mousse/15 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Nom du gérant *</label>
                    <input required type="text" placeholder="Ex : Moussa Diop" value={regForm.ownerName} onChange={(e) => setRegForm({ ...regForm, ownerName: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Téléphone *</label>
                    <input required type="tel" placeholder="+221 77 XXX XX XX" value={regForm.phone} onChange={(e) => setRegForm({ ...regForm, phone: e.target.value, payerPhone: regForm.payerPhone || e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs font-mono" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Email *</label>
                    <input required type="email" placeholder="contact@monresto.sn" value={regForm.ownerEmail} onChange={(e) => setRegForm({ ...regForm, ownerEmail: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Mot de passe *</label>
                    <input required type="password" minLength={4} value={regForm.password} onChange={(e) => setRegForm({ ...regForm, password: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-mousse/15 space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  {subscriptionPlansSenegal.map(p => (
                    <button key={p.id} type="button" onClick={() => setRegForm({ ...regForm, plan: p.id })} className={`p-2.5 rounded-xl border text-left ${regForm.plan === p.id ? 'bg-mousse text-white border-mousse' : 'bg-creme/30 border-mousse/15'}`}>
                      <div className="font-bold text-xs">{p.name}</div>
                      <div className={`font-mono text-[11px] font-bold ${regForm.plan === p.id ? 'text-argile' : 'text-mousse'}`}>{formatFCFA(p.price)}</div>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'Wave', cls: 'bg-sky-500 text-white border-sky-500' },
                    { id: 'Orange Money', cls: 'bg-orange-500 text-white border-orange-500' },
                    { id: 'Free Money', cls: 'bg-red-600 text-white border-red-600' }
                  ].map(pm => (
                    <button key={pm.id} type="button" onClick={() => setRegForm({ ...regForm, paymentMethod: pm.id })} className={`py-2 px-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 ${regForm.paymentMethod === pm.id ? pm.cls : 'bg-white border-mousse/20'}`}>
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>{pm.id}</span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input required type="tel" placeholder="Numéro payeur (+221...)" value={regForm.payerPhone} onChange={(e) => setRegForm({ ...regForm, payerPhone: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs font-mono" />
                  <input required type="text" placeholder="Référence transfert (ex: TX-9012)" value={regForm.transactionReference} onChange={(e) => setRegForm({ ...regForm, transactionReference: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs font-mono" />
                </div>

                <p className="text-[11px] text-amber-800 bg-amber-50 p-2.5 rounded-xl border border-amber-200">
                  L'abonnement <strong>{selectedPlanObj.name} ({formatFCFA(selectedPlanObj.price)})</strong> est activé après confirmation réelle du paiement {regForm.paymentMethod}.
                </p>
              </div>

              <button type="submit" disabled={registerSubmitting} className="w-full py-3.5 rounded-full bg-argile text-white text-xs uppercase font-bold shadow-md">
                {registerSubmitting ? 'Création en cours...' : 'Créer mon restaurant & Envoyer le paiement'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
