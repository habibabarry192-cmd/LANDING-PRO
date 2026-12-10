import React, { useEffect, useState, useCallback } from 'react';
import { useRestoPilot, formatFCFA } from '../../context/RestoPilotContext';
import {
  MapPin,
  Phone,
  Search,
  ShoppingBag,
  Plus,
  Minus,
  X,
  CheckCircle2,
  Clock,
  Truck,
  Smartphone,
  DollarSign,
  RefreshCw,
  ArrowLeft,
  Utensils
} from 'lucide-react';

export default function PublicMenuView() {
  const { publicMenuSlug, setCurrentView, showNotification } = useRestoPilot();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);

  // Formulaire commande sans compte
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [deliveryType, setDeliveryType] = useState('Livraison');
  const [paymentMethod, setPaymentMethod] = useState('Wave');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Commande confirmée + suivi statut
  const [placedOrder, setPlacedOrder] = useState(null);
  const [trackingLoading, setTrackingLoading] = useState(false);

  const loadMenu = useCallback(async () => {
    if (!publicMenuSlug) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/public/menu/${encodeURIComponent(publicMenuSlug)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Menu introuvable.');
      setRestaurant(data.restaurant);
      setMenuItems(data.menuItems || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [publicMenuSlug]);

  useEffect(() => {
    loadMenu();
  }, [loadMenu]);

  const categories = ['Tous', ...Array.from(new Set(menuItems.map(m => m.category)))];

  const filteredItems = menuItems.filter(item => {
    const matchCat = selectedCategory === 'Tous' || item.category === selectedCategory;
    const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const getCartQty = (itemId) => cart.find(c => c.id === itemId)?.quantity || 0;

  const updateCart = (item, delta) => {
    if (!item.available && delta > 0) return;
    setCart(prev => {
      const existing = prev.find(c => c.id === item.id);
      if (existing) {
        const nextQty = existing.quantity + delta;
        if (nextQty <= 0) return prev.filter(c => c.id !== item.id);
        return prev.map(c => c.id === item.id ? { ...c, quantity: nextQty } : c);
      }
      if (delta > 0) return [...prev, { ...item, quantity: 1 }];
      return prev;
    });
  };

  const totalCount = cart.reduce((s, c) => s + c.quantity, 0);
  const totalAmount = cart.reduce((s, c) => s + c.price * c.quantity, 0);

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/public/menu/${encodeURIComponent(publicMenuSlug)}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerAddress,
          deliveryType,
          paymentMethod,
          notes,
          items: cart.map(c => ({ id: c.id, quantity: c.quantity }))
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Impossible de valider la commande.');

      setPlacedOrder(data.order);
      setCart([]);
      setCartOpen(false);
      showNotification(`Commande #${data.order.id} envoyée au restaurant !`, 'success');
    } catch (err) {
      showNotification(err.message, 'warning');
    } finally {
      setSubmitting(false);
    }
  };

  const refreshOrderStatus = async () => {
    if (!placedOrder) return;
    setTrackingLoading(true);
    try {
      const res = await fetch(`/api/public/orders/${encodeURIComponent(placedOrder.id)}`);
      const data = await res.json();
      if (res.ok && data.order) {
        setPlacedOrder(prev => ({ ...prev, ...data.order }));
      }
    } finally {
      setTrackingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-creme flex items-center justify-center font-sans text-sm text-charbon/70">
        Chargement du menu numérique...
      </div>
    );
  }

  if (error || !restaurant) {
    return (
      <div className="min-h-screen bg-creme flex flex-col items-center justify-center p-6 text-center space-y-4 font-sans">
        <Utensils className="w-12 h-12 text-argile/50" />
        <h1 className="text-xl font-bold text-charbon">Menu introuvable</h1>
        <p className="text-sm text-charbon/65 max-w-md">{error || 'Ce lien de menu numérique ne correspond à aucun restaurant.'}</p>
        <button
          onClick={() => setCurrentView('landing')}
          className="px-6 py-3 rounded-full bg-mousse text-white text-xs font-bold"
        >
          Découvrir RestoFlow
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-creme text-charbon font-sans pb-28">
      {/* Bannière Restaurant */}
      <div className="relative h-56 sm:h-72 w-full bg-charbon overflow-hidden">
        <img
          src={restaurant.bannerUrl || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1600&auto=format&fit=crop'}
          alt={restaurant.name}
          className="w-full h-full object-cover brightness-[0.6]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charbon via-charbon/40 to-transparent" />

        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
          <button
            onClick={() => setCurrentView('landing')}
            className="px-3 py-1.5 rounded-full bg-black/45 backdrop-blur-md text-white text-xs font-medium flex items-center gap-1.5 border border-white/15 hover:bg-black/65"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>RestoFlow</span>
          </button>

          <span className="px-3 py-1 rounded-full bg-emerald-500/90 text-white text-[11px] font-bold shadow-sm">
            ● Commandes en ligne ouvertes
          </span>
        </div>

        <div className="absolute bottom-5 left-4 right-4 max-w-5xl mx-auto text-white space-y-1.5">
          <span className="text-xs font-mono uppercase tracking-wider text-argile font-bold">
            {restaurant.cuisineType}
          </span>
          <h1 className="text-2xl sm:text-4xl font-bold leading-tight">{restaurant.name}</h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-creme/85 pt-0.5">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-argile" />
              {restaurant.locality ? `${restaurant.locality}, ` : ''}{restaurant.city} ({restaurant.region})
            </span>
            {restaurant.phone && (
              <a href={`tel:${restaurant.phone}`} className="flex items-center gap-1 hover:text-white underline">
                <Phone className="w-3.5 h-3.5 text-argile" />
                {restaurant.phone}
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Corps du Menu */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {restaurant.description && (
          <p className="text-xs sm:text-sm text-charbon/75 bg-white p-4 rounded-2xl border border-mousse/15 shadow-sm">
            {restaurant.description}
          </p>
        )}

        {/* Suivi si le client vient de passer une commande */}
        {placedOrder && (
          <div className="bg-emerald-50 border-2 border-emerald-400 rounded-3xl p-6 space-y-4 shadow-md animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 flex-shrink-0" />
                <div>
                  <span className="text-xs font-mono font-bold text-emerald-800 uppercase">
                    Commande envoyée sans compte • #{placedOrder.id}
                  </span>
                  <h2 className="text-lg font-bold text-charbon">
                    Merci {placedOrder.customerName} ! Votre commande est transmise au restaurant.
                  </h2>
                </div>
              </div>

              <button
                onClick={refreshOrderStatus}
                disabled={trackingLoading}
                className="px-4 py-2 rounded-full bg-white border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-1.5 self-start sm:self-center shadow-sm"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${trackingLoading ? 'animate-spin' : ''}`} />
                <span>Actualiser le suivi</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white rounded-2xl p-4 border border-emerald-200 text-xs">
              <div>
                <span className="text-charbon/55 block">Statut actuel</span>
                <span className="font-bold text-argile text-sm">{placedOrder.status}</span>
              </div>
              <div>
                <span className="text-charbon/55 block">Mode</span>
                <span className="font-bold text-charbon">{placedOrder.deliveryType}</span>
              </div>
              <div>
                <span className="text-charbon/55 block">Total</span>
                <span className="font-mono font-bold text-charbon">{formatFCFA(placedOrder.total)}</span>
              </div>
              <div>
                <span className="text-charbon/55 block">Livreur</span>
                <span className="font-bold text-charbon">{placedOrder.driverName || 'En attribution'}</span>
              </div>
            </div>
          </div>
        )}

        {/* Barre de recherche + Catégories */}
        <div className="sticky top-2 z-20 bg-creme/95 backdrop-blur-md py-2 space-y-3">
          <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl border border-mousse/20 shadow-sm">
            <Search className="w-4 h-4 text-charbon/50" />
            <input
              type="text"
              placeholder="Rechercher un plat, une grillade, un jus..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent text-xs sm:text-sm w-full focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                  selectedCategory === cat
                    ? 'bg-mousse text-white border-mousse shadow-sm'
                    : 'bg-white text-charbon/75 border-mousse/15 hover:bg-creme-card'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grille des Plats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map(item => {
            const qty = getCartQty(item.id);
            return (
              <div
                key={item.id}
                className={`rounded-3xl bg-white border border-mousse/15 overflow-hidden shadow-sm flex flex-col justify-between transition-all hover:shadow-md ${
                  !item.available ? 'opacity-65' : ''
                }`}
              >
                <div>
                  <div className="relative h-44 w-full bg-creme-card overflow-hidden">
                    <img
                      src={item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=900&auto=format&fit=crop'}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-sm text-white text-[10px] font-semibold">
                      {item.category}
                    </span>
                    {!item.available && (
                      <div className="absolute inset-0 bg-charbon/60 flex items-center justify-center">
                        <span className="px-3 py-1 rounded-full bg-amber-500 text-white text-xs font-bold">
                          Momentanément épuisé
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 space-y-2">
                    <h3 className="font-bold text-base text-charbon leading-snug">{item.name}</h3>
                    <p className="text-xs text-charbon/65 line-clamp-2 leading-relaxed">
                      {item.description || 'Préparé frais sur commande.'}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3">
                  <span className="font-mono font-extrabold text-base text-mousse">
                    {formatFCFA(item.price)}
                  </span>

                  {item.available && (
                    qty === 0 ? (
                      <button
                        onClick={() => updateCart(item, 1)}
                        className="px-4 py-2 rounded-full bg-argile hover:bg-argile-hover text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Ajouter</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 bg-creme rounded-full p-1 border border-mousse/20">
                        <button
                          onClick={() => updateCart(item, -1)}
                          className="w-7 h-7 rounded-full bg-white text-charbon flex items-center justify-center shadow-sm font-bold"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono font-bold text-xs w-5 text-center">{qty}</span>
                        <button
                          onClick={() => updateCart(item, 1)}
                          className="w-7 h-7 rounded-full bg-argile text-white flex items-center justify-center shadow-sm font-bold"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Barre Panier Flottante */}
      {totalCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-30 flex justify-center pointer-events-none">
          <button
            onClick={() => setCartOpen(true)}
            className="pointer-events-auto w-full max-w-xl py-4 px-6 rounded-full bg-mousse text-white shadow-2xl flex items-center justify-between border border-mousse-light hover:bg-mousse-dark transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-argile text-white font-mono font-bold text-xs flex items-center justify-center">
                {totalCount}
              </div>
              <span className="font-bold text-sm">Voir mon panier &amp; Commander</span>
            </div>
            <span className="font-mono font-extrabold text-base text-argile">
              {formatFCFA(totalAmount)}
            </span>
          </button>
        </div>
      )}

      {/* Modal Panier & Commande Sans Compte */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-charbon/75 backdrop-blur-sm p-0 sm:p-4 animate-fadeIn">
          <div className="bg-white w-full sm:max-w-lg rounded-t-[2rem] sm:rounded-[2rem] max-h-[92vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-mousse/10 pb-3">
              <div>
                <h3 className="font-bold text-xl text-charbon flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-argile" />
                  <span>Finaliser ma commande</span>
                </h3>
                <p className="text-xs text-charbon/60">Aucun compte requis • Directement vers {restaurant.name}</p>
              </div>
              <button onClick={() => setCartOpen(false)} className="w-8 h-8 rounded-full bg-charbon/5 flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Articles du panier */}
            <div className="space-y-2.5 max-h-44 overflow-y-auto pr-1">
              {cart.map(item => (
                <div key={item.id} className="flex items-center justify-between text-xs bg-creme/40 p-3 rounded-2xl">
                  <div className="pr-2">
                    <div className="font-semibold text-charbon">{item.name}</div>
                    <div className="font-mono text-charbon/60">{formatFCFA(item.price)}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateCart(item, -1)} className="w-6 h-6 rounded-full bg-white border flex items-center justify-center">-</button>
                    <span className="font-mono font-bold w-4 text-center">{item.quantity}</span>
                    <button onClick={() => updateCart(item, 1)} className="w-6 h-6 rounded-full bg-argile text-white flex items-center justify-center">+</button>
                  </div>
                </div>
              ))}
            </div>

            {/* Coordonnées client sans inscription */}
            <form onSubmit={handleSubmitOrder} className="space-y-3.5 border-t border-mousse/10 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-charbon/80 mb-1">Votre Nom *</label>
                  <input
                    required
                    type="text"
                    placeholder="Ex : Fatou Diop"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charbon/80 mb-1">Téléphone *</label>
                  <input
                    required
                    type="tel"
                    placeholder="+221 77 XXX XX XX"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charbon/80 mb-1">Comment souhaitez-vous recevoir votre commande ?</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Livraison', 'À emporter', 'Sur place'].map(mode => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setDeliveryType(mode)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold border ${
                        deliveryType === mode ? 'bg-mousse text-white border-mousse' : 'bg-white text-charbon/75 border-mousse/20'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {deliveryType === 'Livraison' && (
                <div>
                  <label className="block text-xs font-semibold text-charbon/80 mb-1">Quartier / Adresse de livraison *</label>
                  <input
                    required
                    type="text"
                    placeholder="Ex : Sacré-Cœur 3, près de la boulangerie..."
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-charbon/80 mb-1">Moyen de paiement souhaité</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['Wave', 'Orange Money', 'Free Money', 'Espèces'].map(pm => (
                    <button
                      key={pm}
                      type="button"
                      onClick={() => setPaymentMethod(pm)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold border ${
                        paymentMethod === pm ? 'bg-argile text-white border-argile' : 'bg-white text-charbon/75 border-mousse/20'
                      }`}
                    >
                      {pm}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charbon/80 mb-1">Précision (optionnel)</label>
                <input
                  type="text"
                  placeholder="Ex : Peu de piment, bien chaud..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-mousse/10">
                <span className="text-sm font-bold text-charbon">Total à payer :</span>
                <span className="font-mono font-extrabold text-xl text-argile">{formatFCFA(totalAmount)}</span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-full bg-argile hover:bg-argile-hover text-white font-bold text-xs uppercase tracking-wider shadow-lg"
              >
                {submitting ? 'Envoi en cours...' : `Commander maintenant (${formatFCFA(totalAmount)})`}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
