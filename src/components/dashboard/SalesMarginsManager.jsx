import React from 'react';
import { useRestoPilot, formatFCFA } from '../../context/RestoPilotContext';
import { TrendingUp, Award, CreditCard, ShoppingBag } from 'lucide-react';

export default function SalesMarginsManager() {
  const { orders, restaurantProfile } = useRestoPilot();

  const validOrders = orders;
  const paidOrders = orders.filter(o => o.paymentStatus === 'Payée');

  const totalSales = validOrders.reduce((s, o) => s + (o.total || 0), 0);
  const totalCost = validOrders.reduce((s, o) => s + (o.totalCost || 0), 0);
  const totalMargin = validOrders.reduce((s, o) => s + (o.margin ?? (o.total - (o.totalCost || 0))), 0);
  const marginPct = totalSales > 0 ? Math.round((totalMargin / totalSales) * 100) : 0;

  // Top plats & marges
  const dishMap = {};
  validOrders.forEach(o => {
    (o.items || []).forEach(it => {
      if (!dishMap[it.name]) {
        dishMap[it.name] = { name: it.name, qty: 0, sales: 0, margin: 0 };
      }
      const q = it.quantity || 1;
      const s = (it.price || 0) * q;
      const c = (it.costPrice || 0) * q;
      dishMap[it.name].qty += q;
      dishMap[it.name].sales += s;
      dishMap[it.name].margin += s - c;
    });
  });
  const topDishes = Object.values(dishMap).sort((a, b) => b.sales - a.sales);

  const paymentSummary = ['Wave', 'Orange Money', 'Free Money', 'Espèces'].map(method => ({
    method,
    count: validOrders.filter(o => o.paymentMethod === method).length,
    amount: validOrders.filter(o => o.paymentMethod === method).reduce((s, o) => s + o.total, 0)
  }));

  return (
    <div className="space-y-6">
      <div className="bg-creme-card p-6 rounded-3xl border border-mousse/15 shadow-sm">
        <h2 className="text-2xl font-bold text-charbon flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-argile" />
          <span>Ventes &amp; Marges — {restaurantProfile.name}</span>
        </h2>
        <p className="text-xs text-charbon/65 mt-1">
          Suivez simplement ce que vous vendez, le coût de préparation de vos plats et votre marge brute.
        </p>
      </div>

      {/* 4 indicateurs simples */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-mousse/15 shadow-sm">
          <span className="text-xs text-charbon/60">Total des Ventes</span>
          <div className="text-2xl font-mono font-bold text-charbon mt-1">{formatFCFA(totalSales)}</div>
          <span className="text-[11px] text-charbon/60 mt-1 block">{validOrders.length} commande(s)</span>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-mousse/15 shadow-sm">
          <span className="text-xs text-charbon/60">Coût des Plats Vendus</span>
          <div className="text-2xl font-mono font-bold text-charbon/80 mt-1">{formatFCFA(totalCost)}</div>
          <span className="text-[11px] text-charbon/60 mt-1 block">Selon coût indiqué sur chaque plat</span>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-mousse/15 shadow-sm">
          <span className="text-xs text-charbon/60">Marge Brute Générée</span>
          <div className="text-2xl font-mono font-bold text-emerald-700 mt-1">{formatFCFA(totalMargin)}</div>
          <span className="text-[11px] text-emerald-700 font-semibold mt-1 block">Taux moyen : {marginPct}%</span>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-mousse/15 shadow-sm">
          <span className="text-xs text-charbon/60">Commandes Encaissées</span>
          <div className="text-2xl font-mono font-bold text-argile mt-1">{paidOrders.length} / {validOrders.length}</div>
          <span className="text-[11px] text-charbon/60 mt-1 block">Suivi des règlements</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Marges par plat */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-mousse/15 shadow-sm space-y-4">
          <h3 className="font-bold text-base text-charbon flex items-center gap-2">
            <Award className="w-5 h-5 text-argile" />
            <span>Ventes &amp; Marges par Plat</span>
          </h3>

          {topDishes.length === 0 ? (
            <div className="py-10 text-center text-xs text-charbon/55 bg-creme/30 rounded-2xl">
              Aucune vente enregistrée pour le moment.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-creme-card border-b border-mousse/10 text-[11px] font-mono uppercase text-charbon/60">
                  <tr>
                    <th className="py-2.5 px-3">Plat</th>
                    <th className="py-2.5 px-3">Qté</th>
                    <th className="py-2.5 px-3">Ventes</th>
                    <th className="py-2.5 px-3 text-right">Marge</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mousse/10">
                  {topDishes.map(d => (
                    <tr key={d.name}>
                      <td className="py-3 px-3 font-semibold text-charbon">{d.name}</td>
                      <td className="py-3 px-3 font-mono">{d.qty}</td>
                      <td className="py-3 px-3 font-mono">{formatFCFA(d.sales)}</td>
                      <td className="py-3 px-3 font-mono font-bold text-emerald-700 text-right">{formatFCFA(d.margin)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Par mode de paiement */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-mousse/15 shadow-sm space-y-4">
          <h3 className="font-bold text-base text-charbon flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-mousse" />
            <span>Répartition des Paiements Clients</span>
          </h3>

          <div className="space-y-3">
            {paymentSummary.map(p => (
              <div key={p.method} className="p-3.5 rounded-2xl bg-creme/40 border border-mousse/10 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-charbon block">{p.method}</span>
                  <span className="text-[11px] text-charbon/55">{p.count} commande(s)</span>
                </div>
                <span className="font-mono font-bold text-sm text-charbon">{formatFCFA(p.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
