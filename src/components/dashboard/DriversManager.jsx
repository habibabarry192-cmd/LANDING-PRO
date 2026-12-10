import React, { useState } from 'react';
import { useRestoPilot } from '../../context/RestoPilotContext';
import { Bike, Plus, Phone, MapPin, Trash2, X } from 'lucide-react';

export default function DriversManager() {
  const { drivers, addDriver, updateDriverStatus, deleteDriver } = useRestoPilot();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    vehicle: 'Scooter Jakarta',
    zone: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone) return;
    await addDriver(form);
    setForm({ name: '', phone: '', vehicle: 'Scooter Jakarta', zone: '' });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-creme-card p-6 rounded-3xl border border-mousse/15 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-charbon flex items-center gap-2">
            <Bike className="w-6 h-6 text-argile" />
            <span>Mes Livreurs ({drivers.length})</span>
          </h2>
          <p className="text-xs text-charbon/65 mt-1">
            Ajoutez vos livreurs propres au restaurant et assignez-les directement aux commandes en livraison.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="btn-magnetic px-5 py-3 rounded-full bg-argile text-white text-xs font-bold shadow-md flex items-center gap-2 self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter un livreur</span>
        </button>
      </div>

      {drivers.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-mousse/20 text-xs text-charbon/55">
          Aucun livreur enregistré. Cliquez sur « Ajouter un livreur ».
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {drivers.map(drv => (
            <div key={drv.id} className="bg-white rounded-3xl p-5 border border-mousse/15 shadow-sm space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-base text-charbon">{drv.name}</h3>
                  <a href={`tel:${drv.phone}`} className="text-xs font-mono text-mousse flex items-center gap-1 mt-0.5 hover:underline">
                    <Phone className="w-3 h-3 text-argile" />
                    {drv.phone}
                  </a>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                  drv.status === 'Disponible'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : drv.status === 'En livraison'
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-gray-100 text-gray-600 border-gray-200'
                }`}>
                  {drv.status}
                </span>
              </div>

              <div className="text-xs text-charbon/75 space-y-1 bg-creme/40 p-3 rounded-2xl">
                <div><strong>Moyen :</strong> {drv.vehicle}</div>
                {drv.zone && (
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-argile" />
                    <span>{drv.zone}</span>
                  </div>
                )}
                <div><strong>Livraisons effectuées :</strong> {drv.deliveriesCount}</div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-mousse/10">
                <select
                  value={drv.status}
                  onChange={(e) => updateDriverStatus(drv.id, e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl bg-creme/40 border border-mousse/20 text-xs font-semibold"
                >
                  <option value="Disponible">Disponible</option>
                  <option value="En livraison">En livraison</option>
                  <option value="Hors service">Hors service</option>
                </select>
                <button
                  onClick={() => deleteDriver(drv.id)}
                  className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600"
                  title="Supprimer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charbon/75 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-mousse/10 pb-3">
              <h3 className="font-bold text-xl text-charbon">Nouveau Livreur</h3>
              <button onClick={() => setModalOpen(false)} className="w-8 h-8 rounded-full bg-charbon/5 flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Nom complet *</label>
                <input required type="text" placeholder="Ex : Abdou Ndiaye" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Téléphone *</label>
                <input required type="tel" placeholder="+221 77 XXX XX XX" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs font-mono" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Véhicule</label>
                  <select value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs">
                    <option value="Scooter Jakarta">Scooter Jakarta</option>
                    <option value="Moto">Moto</option>
                    <option value="Vélo">Vélo</option>
                    <option value="Voiture">Voiture</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Zone habituelle</label>
                  <input type="text" placeholder="Ex : Plateau / Médina" value={form.zone} onChange={(e) => setForm({ ...form, zone: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs" />
                </div>
              </div>
              <button type="submit" className="w-full py-3 rounded-full bg-argile text-white text-xs font-bold">
                Enregistrer le livreur
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
