import React, { useState } from 'react';
import { useRestoPilot, formatFCFA } from '../../context/RestoPilotContext';
import {
  BookOpen,
  Plus,
  Search,
  Edit3,
  Trash2,
  Image,
  X
} from 'lucide-react';

export default function MenuManager() {
  const {
    menuItems,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleMenuItemAvailability,
    curatedDishPhotos,
    restaurantProfile
  } = useRestoPilot();

  const [activeCategory, setActiveCategory] = useState('Tous');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    category: 'Plats',
    description: '',
    price: '',
    costPrice: '',
    imageUrl: curatedDishPhotos[0]?.url || '',
    available: true
  });

  const categories = ['Tous', 'Plats', 'Entrées', 'Desserts', 'Boissons'];

  const filteredItems = menuItems.filter(item => {
    const matchCat = activeCategory === 'Tous' || item.category === activeCategory;
    const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const openCreateModal = () => {
    setEditingItemId(null);
    setFormData({
      name: '',
      category: 'Plats',
      description: '',
      price: '',
      costPrice: '',
      imageUrl: curatedDishPhotos[0]?.url || '',
      available: true
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItemId(item.id);
    setFormData({
      name: item.name,
      category: item.category,
      description: item.description || '',
      price: String(item.price),
      costPrice: String(item.costPrice || 0),
      imageUrl: item.imageUrl || curatedDishPhotos[0]?.url || '',
      available: Boolean(item.available)
    });
    setModalOpen(true);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormData(prev => ({ ...prev, imageUrl: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price) return;

    if (editingItemId) {
      await updateMenuItem(editingItemId, formData);
    } else {
      await addMenuItem(formData);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-creme-card p-6 rounded-3xl border border-mousse/15 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-charbon flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-argile" />
            <span>Mon Menu Numérique — {restaurantProfile.name}</span>
          </h2>
          <p className="text-xs text-charbon/65 mt-1">
            Ajoutez, modifiez ou supprimez vos plats avec photos et prix. Chaque changement apparaît immédiatement sur votre lien client.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="btn-magnetic px-5 py-3 rounded-full bg-argile text-white text-xs font-bold shadow-md flex items-center gap-2 self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter un plat</span>
        </button>
      </div>

      {/* Recherche et Catégories */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-mousse/15 shadow-sm">
        <div className="flex items-center gap-2 bg-creme/50 px-3 py-1.5 rounded-xl border border-mousse/10 flex-1 max-w-sm">
          <Search className="w-4 h-4 text-charbon/50" />
          <input
            type="text"
            placeholder="Rechercher un plat..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent text-xs w-full focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap text-xs">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-xl border font-medium ${
                activeCategory === cat ? 'bg-mousse text-white border-mousse' : 'bg-creme/40 text-charbon/75 border-mousse/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grille Plats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map(item => {
          const marginVal = item.price - (item.costPrice || 0);
          const marginPct = item.price > 0 ? Math.round((marginVal / item.price) * 100) : 0;

          return (
            <div key={item.id} className={`rounded-3xl bg-white border overflow-hidden shadow-sm flex flex-col justify-between ${!item.available ? 'opacity-65' : 'border-mousse/15'}`}>
              <div>
                <div className="relative h-44 bg-creme-card overflow-hidden">
                  <img
                    src={item.imageUrl || curatedDishPhotos[0]?.url}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 text-white text-[10px] font-semibold">
                    {item.category}
                  </span>
                  <button
                    onClick={() => toggleMenuItemAvailability(item.id)}
                    className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold border shadow-sm ${
                      item.available
                        ? 'bg-emerald-500 text-white border-emerald-400'
                        : 'bg-amber-500 text-white border-amber-400'
                    }`}
                  >
                    {item.available ? 'Disponible' : 'Épuisé'}
                  </button>
                </div>

                <div className="p-5 space-y-2">
                  <h3 className="font-bold text-base text-charbon">{item.name}</h3>
                  <p className="text-xs text-charbon/65 line-clamp-2">{item.description || 'Aucune description.'}</p>
                </div>
              </div>

              <div className="px-5 pb-5 space-y-3">
                <div className="grid grid-cols-3 gap-2 text-center bg-creme/50 rounded-2xl p-2.5 border border-mousse/10 text-xs">
                  <div>
                    <span className="text-[10px] text-charbon/55 block">Prix client</span>
                    <span className="font-mono font-bold text-charbon">{formatFCFA(item.price)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-charbon/55 block">Coût plat</span>
                    <span className="font-mono text-charbon/70">{formatFCFA(item.costPrice || 0)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-emerald-700 block">Marge</span>
                    <span className="font-mono font-bold text-emerald-700">{marginPct}%</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={() => openEditModal(item)}
                    className="flex-1 py-2 rounded-xl bg-mousse/10 hover:bg-mousse text-mousse hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Modifier</span>
                  </button>
                  <button
                    onClick={() => deleteMenuItem(item.id)}
                    className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 transition-colors"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Ajouter / Modifier un Plat */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charbon/75 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-lg p-6 shadow-2xl space-y-4 my-8 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-mousse/10 pb-3">
              <h3 className="font-bold text-xl text-charbon">
                {editingItemId ? 'Modifier le plat' : 'Ajouter un plat au menu'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="w-8 h-8 rounded-full bg-charbon/5 flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Nom du plat *</label>
                <input
                  required
                  type="text"
                  placeholder="Ex : Thiéboudienne au Thiof"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Catégorie</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs"
                  >
                    <option value="Plats">Plats</option>
                    <option value="Entrées">Entrées</option>
                    <option value="Desserts">Desserts</option>
                    <option value="Boissons">Boissons</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Prix de vente (FCFA) *</label>
                  <input
                    required
                    type="number"
                    min="100"
                    step="50"
                    placeholder="3500"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Coût revient (FCFA)</label>
                  <input
                    type="number"
                    min="0"
                    step="50"
                    placeholder="1200"
                    value={formData.costPrice}
                    onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-creme/30 border border-mousse/20 text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea
                  rows="2"
                  placeholder="Ingrédients, accompagnement..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-creme/30 border border-mousse/20 text-xs"
                />
              </div>

              {/* Photo du plat (Galerie rapide + Lien URL + Import depuis téléphone) */}
              <div className="space-y-2 bg-creme/40 p-3.5 rounded-2xl border border-mousse/10">
                <label className="block text-xs font-semibold text-charbon flex items-center gap-1.5">
                  <Image className="w-3.5 h-3.5 text-argile" />
                  <span>Photo du plat</span>
                </label>

                {formData.imageUrl && (
                  <img src={formData.imageUrl} alt="Aperçu" className="w-full h-32 object-cover rounded-xl border border-mousse/15" />
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Lien URL de la photo..."
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-white border border-mousse/20 text-[11px]"
                  />
                  <label className="px-3 py-2 rounded-xl bg-white border border-mousse/20 text-[11px] font-semibold text-center cursor-pointer hover:bg-creme">
                    Choisir depuis mon téléphone/PC
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                  </label>
                </div>

                <div className="flex gap-1.5 overflow-x-auto pt-1 pb-1">
                  {curatedDishPhotos.map(p => (
                    <button
                      key={p.url}
                      type="button"
                      onClick={() => setFormData({ ...formData, imageUrl: p.url })}
                      className={`flex-shrink-0 w-14 h-14 rounded-xl overflow-hidden border-2 ${
                        formData.imageUrl === p.url ? 'border-argile' : 'border-transparent'
                      }`}
                      title={p.label}
                    >
                      <img src={p.url} alt={p.label} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <button type="submit" className="w-full py-3 rounded-full bg-argile text-white text-xs font-bold shadow-md">
                {editingItemId ? 'Enregistrer les modifications' : 'Ajouter au menu'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
