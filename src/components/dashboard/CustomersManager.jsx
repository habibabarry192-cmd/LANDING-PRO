import React, { useState } from 'react';
import { useRestoPilot, formatFCFA } from '../../context/RestoPilotContext';
import { Users, Search, Phone, MapPin, MessageCircle } from 'lucide-react';

export default function CustomersManager() {
  const { customers } = useRestoPilot();
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.address || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="bg-creme-card p-6 rounded-3xl border border-mousse/15 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-charbon flex items-center gap-2">
            <Users className="w-6 h-6 text-argile" />
            <span>Mes Clients ({customers.length})</span>
          </h2>
          <p className="text-xs text-charbon/65 mt-1">
            Chaque client qui commande sur votre menu numérique est automatiquement enregistré avec ses coordonnées.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white px-3.5 py-2 rounded-2xl border border-mousse/15 w-full sm:w-72">
          <Search className="w-4 h-4 text-charbon/50" />
          <input
            type="text"
            placeholder="Rechercher nom, téléphone, quartier..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent text-xs w-full focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-mousse/20 text-xs text-charbon/55">
          Aucun client trouvé pour le moment.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(cust => {
            const cleanWa = (cust.phone || '').replace(/[^0-9]/g, '');
            return (
              <div key={cust.id} className="bg-white rounded-3xl p-5 border border-mousse/15 shadow-sm space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-base text-charbon">{cust.name}</h3>
                    <div className="text-xs font-mono text-mousse mt-0.5 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-argile" />
                      <span>{cust.phone}</span>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-creme text-mousse text-xs font-mono font-bold">
                    {cust.ordersCount} cmd
                  </span>
                </div>

                {cust.address && (
                  <div className="text-xs text-charbon/70 bg-creme/40 p-2.5 rounded-xl flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-argile flex-shrink-0 mt-0.5" />
                    <span>{cust.address}</span>
                  </div>
                )}

                <div className="pt-3 border-t border-mousse/10 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-charbon/55 block text-[11px]">Total commandé</span>
                    <span className="font-mono font-bold text-charbon">{formatFCFA(cust.totalSpent)}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${cust.phone}`}
                      className="px-3 py-1.5 rounded-xl bg-mousse/10 hover:bg-mousse text-mousse hover:text-white font-semibold transition-colors"
                    >
                      Appeler
                    </a>
                    {cleanWa && (
                      <a
                        href={`https://wa.me/${cleanWa}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-800 hover:text-white font-semibold flex items-center gap-1 transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
