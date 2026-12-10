import React, { useState } from 'react';
import { useRestoPilot, formatFCFA } from '../../context/RestoPilotContext';
import {
  ShoppingBag,
  Search,
  Phone,
  MapPin,
  Bike,
  CheckCircle2,
  CreditCard,
  RefreshCw,
  Clock
} from 'lucide-react';

export default function OrdersManager() {
  const {
    orders,
    drivers,
    updateOrderStatus,
    assignOrderDriver,
    settleOrder,
    refreshTenantState
  } = useRestoPilot();

  const [filterStatus, setFilterStatus] = useState('active');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredOrders = orders.filter(ord => {
    const q = searchQuery.toLowerCase();
    const matchSearch =
      ord.id.toLowerCase().includes(q) ||
      (ord.customerName || '').toLowerCase().includes(q) ||
      (ord.customerPhone || '').toLowerCase().includes(q);

    if (!matchSearch) return false;
    if (filterStatus === 'all') return true;
    if (filterStatus === 'active') return ord.status !== 'Servie';
    return ord.status === filterStatus;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'En attente':
        return 'bg-amber-100 text-amber-900 border-amber-300';
      case 'Acceptée':
        return 'bg-sky-100 text-sky-900 border-sky-300';
      case 'En préparation':
        return 'bg-argile/15 text-argile border-argile/30';
      case 'Prête':
        return 'bg-indigo-100 text-indigo-900 border-indigo-300';
      case 'Servie':
        return 'bg-emerald-100 text-emerald-900 border-emerald-300';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-creme-card p-6 rounded-3xl border border-mousse/15 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-charbon flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-argile" />
            <span>Commandes Reçues en Ligne</span>
          </h2>
          <p className="text-xs text-charbon/65 mt-1">
            Acceptez, préparez et marquez les commandes comme prêtes ou servies. Actualisation automatique toutes les 6 secondes.
          </p>
        </div>

        <button
          onClick={refreshTenantState}
          className="px-4 py-2.5 rounded-full bg-white border border-mousse/20 text-xs font-bold text-charbon hover:bg-creme flex items-center gap-2 self-start sm:self-center shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5 text-argile" />
          <span>Actualiser</span>
        </button>
      </div>

      {/* Filtres */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-mousse/15 shadow-sm">
        <div className="flex items-center gap-2 bg-creme/50 px-3 py-1.5 rounded-xl border border-mousse/10 flex-1 max-w-sm">
          <Search className="w-4 h-4 text-charbon/50" />
          <input
            type="text"
            placeholder="Rechercher par client, téléphone ou N°..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent text-xs w-full focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap text-xs">
          {[
            { id: 'active', label: 'À traiter' },
            { id: 'En attente', label: 'En attente' },
            { id: 'Acceptée', label: 'Acceptées' },
            { id: 'En préparation', label: 'En préparation' },
            { id: 'Prête', label: 'Prêtes' },
            { id: 'Servie', label: 'Servies' },
            { id: 'all', label: 'Toutes' }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilterStatus(f.id)}
              className={`px-3 py-1.5 rounded-xl border font-medium ${
                filterStatus === f.id ? 'bg-mousse text-white border-mousse' : 'bg-creme/40 text-charbon/75 border-mousse/10'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Liste des Commandes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredOrders.length === 0 ? (
          <div className="col-span-full py-16 text-center bg-white rounded-3xl border border-dashed border-mousse/20 space-y-2">
            <Clock className="w-10 h-10 text-mousse/30 mx-auto" />
            <h4 className="font-bold text-lg text-charbon">Aucune commande dans cette catégorie</h4>
            <p className="text-xs text-charbon/55">Partagez le lien de votre menu numérique pour recevoir des commandes.</p>
          </div>
        ) : (
          filteredOrders.map(ord => {
            const isPaid = ord.paymentStatus === 'Payée';
            return (
              <div key={ord.id} className="rounded-3xl bg-white border border-mousse/15 p-6 flex flex-col justify-between shadow-sm space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-charbon">#{ord.id}</span>
                      <h3 className="font-bold text-base text-charbon mt-0.5">{ord.customerName}</h3>
                      <a href={`tel:${ord.customerPhone}`} className="text-xs text-mousse font-mono flex items-center gap-1 hover:underline">
                        <Phone className="w-3 h-3 text-argile" />
                        {ord.customerPhone}
                      </a>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${getStatusBadge(ord.status)}`}>
                        {ord.status}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-creme text-charbon/80">
                        {ord.deliveryType}
                      </span>
                    </div>
                  </div>

                  {ord.customerAddress && (
                    <div className="text-xs text-charbon/75 bg-creme/40 p-2.5 rounded-xl flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-argile flex-shrink-0 mt-0.5" />
                      <span>{ord.customerAddress}</span>
                    </div>
                  )}

                  <div className="space-y-1.5 py-2.5 border-y border-mousse/10 text-xs">
                    {ord.items.map((it, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span><strong>{it.quantity}x</strong> {it.name}</span>
                        <span className="font-mono font-semibold">{formatFCFA(it.price * it.quantity)}</span>
                      </div>
                    ))}
                  </div>

                  {ord.notes && (
                    <div className="bg-amber-50 rounded-xl p-2.5 border border-amber-200 text-[11px] text-amber-900">
                      <strong>Note client :</strong> {ord.notes}
                    </div>
                  )}

                  {/* Assigner un livreur si Livraison */}
                  {ord.deliveryType === 'Livraison' && (
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-charbon/70 flex items-center gap-1">
                        <Bike className="w-3.5 h-3.5 text-argile" />
                        <span>Livreur assigné :</span>
                      </label>
                      <select
                        value={ord.driverId || ''}
                        onChange={(e) => assignOrderDriver(ord.id, e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-creme/30 border border-mousse/20 text-xs font-medium"
                      >
                        <option value="">-- Choisir un livreur --</option>
                        {drivers.map(d => (
                          <option key={d.id} value={d.id}>
                            {d.name} ({d.vehicle} • {d.status})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* Pied de carte : Total, Statuts, Paiement */}
                <div className="pt-3 border-t border-mousse/10 space-y-2.5">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-xs text-charbon/60">Total ({ord.paymentMethod}) :</span>
                    <span className="font-mono font-bold text-base text-charbon">{formatFCFA(ord.total)}</span>
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    {ord.status === 'En attente' && (
                      <button
                        onClick={() => updateOrderStatus(ord.id, 'Acceptée')}
                        className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold"
                      >
                        Accepter la commande
                      </button>
                    )}

                    {ord.status === 'Acceptée' && (
                      <button
                        onClick={() => updateOrderStatus(ord.id, 'En préparation')}
                        className="w-full py-2.5 rounded-xl bg-argile hover:bg-argile-hover text-white text-xs font-bold"
                      >
                        Passer en préparation
                      </button>
                    )}

                    {ord.status === 'En préparation' && (
                      <button
                        onClick={() => updateOrderStatus(ord.id, 'Prête')}
                        className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                      >
                        Marquer comme Prête
                      </button>
                    )}

                    {ord.status === 'Prête' && (
                      <button
                        onClick={() => updateOrderStatus(ord.id, 'Servie')}
                        className="w-full py-2.5 rounded-xl bg-mousse hover:bg-mousse-dark text-white text-xs font-bold"
                      >
                        Marquer Servie / Livrée
                      </button>
                    )}

                    {ord.status === 'Servie' && (
                      <div className="w-full py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold text-center flex items-center justify-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Commande terminée</span>
                      </div>
                    )}

                    {!isPaid ? (
                      <button
                        onClick={() => settleOrder(ord.id, ord.paymentMethod || 'Wave')}
                        className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Confirmer encaissement ({ord.paymentMethod})</span>
                      </button>
                    ) : (
                      <div className="text-center text-[11px] font-mono text-emerald-700 font-bold">
                        ✓ Payée via {ord.paymentMethod}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
