/**
 * RESTOFLOW SÉNÉGAL — DONNÉES INITIALES (MENUS NUMÉRIQUES & COMMANDES EN LIGNE)
 * 14 Régions du Sénégal, photos culinaires, livreurs, clients et abonnements FCFA.
 */

export const SENEGAL_REGIONS = [
  'Dakar',
  'Diourbel',
  'Fatick',
  'Kaffrine',
  'Kaolack',
  'Kédougou',
  'Kolda',
  'Louga',
  'Matam',
  'Saint-Louis',
  'Sédhiou',
  'Tambacounda',
  'Thiès',
  'Ziguinchor'
];

export const REGIONAL_PROFILES = {
  Dakar: { chefLieu: 'Dakar', localContextNote: 'Commandes en ligne et livraisons rapides par scooter dans toute l’agglomération.' },
  Diourbel: { chefLieu: 'Diourbel', localContextNote: 'Adapté aux commandes familiales, plats du jour et retrait au restaurant.' },
  Fatick: { chefLieu: 'Fatick', localContextNote: 'Idéal pour partager votre menu aux clients de passage et habitants du Sine-Saloum.' },
  Kaffrine: { chefLieu: 'Kaffrine', localContextNote: 'Simple et rapide sur mobile pour recevoir les commandes par lien WhatsApp.' },
  Kaolack: { chefLieu: 'Kaolack', localContextNote: 'Parfait pour les restaurants, dibiteries et fast-foods du carrefour commercial.' },
  Kédougou: { chefLieu: 'Kédougou', localContextNote: 'Menu numérique clair pour commandes à emporter, sur place ou livraison locale.' },
  Kolda: { chefLieu: 'Kolda', localContextNote: 'Partage facile sur WhatsApp et Facebook pour développer votre clientèle locale.' },
  Louga: { chefLieu: 'Louga', localContextNote: 'Pensé pour les dibiteries et restaurants recevant leurs commandes directement sur téléphone.' },
  Matam: { chefLieu: 'Matam', localContextNote: 'Interface légère adaptée à la prise de commandes rapide en ligne.' },
  'Saint-Louis': { chefLieu: 'Saint-Louis', localContextNote: 'Adapté aux spécialités du fleuve, tables touristiques et livraisons en ville.' },
  Sédhiou: { chefLieu: 'Sédhiou', localContextNote: 'Menu numérique simple avec paiements mobiles locaux et espèces.' },
  Tambacounda: { chefLieu: 'Tambacounda', localContextNote: 'Idéal pour les voyageurs et clients locaux qui commandent avant d’arriver.' },
  Thiès: { chefLieu: 'Thiès', localContextNote: 'Gestion fluide des menus en ligne pour Thiès, Mbour et la Petite Côte.' },
  Ziguinchor: { chefLieu: 'Ziguinchor', localContextNote: 'Met en valeur les spécialités de Casamance avec photos et commande directe.' }
};

export const PAYMENT_METHODS_SENEGAL = [
  { id: 'Wave', label: 'Wave', color: 'bg-sky-500 text-white border-sky-400' },
  { id: 'Orange Money', label: 'Orange Money', color: 'bg-orange-500 text-white border-orange-400' },
  { id: 'Free Money', label: 'Free Money', color: 'bg-red-600 text-white border-red-500' },
  { id: 'Espèces', label: 'Espèces à la livraison / retrait', color: 'bg-emerald-600 text-white border-emerald-500' }
];

export const CURATED_DISH_PHOTOS = [
  { label: 'Riz & Poisson (Thiéboudienne)', url: 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?q=80&w=900&auto=format&fit=crop' },
  { label: 'Poulet Braisé / Yassa', url: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?q=80&w=900&auto=format&fit=crop' },
  { label: 'Grillades / Dibi d’Agneau', url: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=900&auto=format&fit=crop' },
  { label: 'Plat Mijoté / Mafé', url: 'https://images.unsplash.com/photo-1547592180-85f173990554?q=80&w=900&auto=format&fit=crop' },
  { label: 'Pastels / Beignets / Entrées', url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?q=80&w=900&auto=format&fit=crop' },
  { label: 'Burger / Fast-Food / Tacos', url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=900&auto=format&fit=crop' },
  { label: 'Dessert / Thiakry / Douceur', url: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?q=80&w=900&auto=format&fit=crop' },
  { label: 'Jus Frais (Bissap / Bouye)', url: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?q=80&w=900&auto=format&fit=crop' }
];

export const SUBSCRIPTION_PLANS_SENEGAL = [
  {
    id: 'Essentiel',
    name: 'Essentiel',
    price: 5000,
    currency: 'FCFA',
    period: 'mois',
    description: 'Idéal pour lancer votre menu numérique et recevoir vos premières commandes.',
    features: [
      'Lien unique partageable sur WhatsApp & Facebook',
      'Jusqu’à 25 plats avec photos, descriptions et prix',
      'Commandes clients en ligne sans compte client',
      'Base clients automatique (nom, téléphone, adresse)',
      'Suivi simple de vos ventes et marges'
    ]
  },
  {
    id: 'Professionnel',
    name: 'Professionnel',
    price: 10000,
    currency: 'FCFA',
    period: 'mois',
    popular: true,
    description: 'Le plus choisi : menu complet, livreurs et suivi avancé des marges.',
    features: [
      'Tout ce qui est dans Essentiel',
      'Plats et catégories illimités avec photos',
      'Gestion complète de vos propres livreurs',
      'Assignation des commandes aux livreurs',
      'Suivi des ventes et marges par plat',
      'Paiements Wave, Orange Money, Free Money & Espèces'
    ]
  },
  {
    id: 'Premium',
    name: 'Premium',
    price: 15000,
    currency: 'FCFA',
    period: 'mois',
    description: 'Pour les restaurants à fort volume, chaînes et multi-quartiers.',
    features: [
      'Tout ce qui est dans Professionnel',
      'Livreurs et commandes illimités',
      'Bannière personnalisée sur votre menu numérique',
      'Export simple de votre fichier clients',
      'Support prioritaire 7j/7 par WhatsApp'
    ]
  }
];

export const INITIAL_TENANTS = {
  'resto-01': {
    profile: {
      id: 'resto-01',
      slug: 'le-teranga-dakar',
      name: 'Le Teranga Dakar',
      region: 'Dakar',
      city: 'Dakar',
      locality: 'Almadies, Corniche Ouest',
      phone: '+221 77 645 12 34',
      cuisineType: 'Cuisine Sénégalaise & Grillades',
      description: 'Cuisine sénégalaise authentique préparée chaque matin avec des produits frais du terroir. Commandez en ligne et recevez chaud !',
      bannerUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1600&auto=format&fit=crop',
      plan: 'Professionnel',
      monthlyFee: 10000,
      subscriptionStatus: 'Actif'
    },
    owner: {
      id: 'usr-01',
      name: 'Mamadou Diop',
      email: 'direction@teranga-dakar.sn',
      phone: '+221 77 645 12 34',
      pin: '1111'
    },
    menuItems: [
      {
        id: 'sn-01',
        name: 'Thiéboudienne Penda Mbaye au Thiof',
        category: 'Plats',
        description: 'Riz rouge parfumé mijoté au bouillon de poisson frais, chou, manioc, carotte et sauce tamarin.',
        price: 4500,
        costPrice: 1600,
        imageUrl: 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?q=80&w=900&auto=format&fit=crop',
        available: true,
        popular: true
      },
      {
        id: 'sn-02',
        name: 'Yassa Poulet Fermier Braisé',
        category: 'Plats',
        description: 'Poulet mariné au citron vert et grillé au feu de bois, sauce aux oignons confits et riz blanc.',
        price: 3500,
        costPrice: 1200,
        imageUrl: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?q=80&w=900&auto=format&fit=crop',
        available: true,
        popular: true
      },
      {
        id: 'sn-03',
        name: 'Mafé de Bœuf aux Arachides',
        category: 'Plats',
        description: 'Viande de bœuf tendre mijotée dans une sauce onctueuse à la pâte d’arachide et patate douce.',
        price: 3200,
        costPrice: 1100,
        imageUrl: 'https://images.unsplash.com/photo-1547592180-85f173990554?q=80&w=900&auto=format&fit=crop',
        available: true,
        popular: false
      },
      {
        id: 'sn-04',
        name: 'Pastels au Thon & Sauce Tomate (x6)',
        category: 'Entrées',
        description: 'Beignets dorés farcis au thon épicé, servis chauds avec sauce oignons-piment.',
        price: 1500,
        costPrice: 450,
        imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?q=80&w=900&auto=format&fit=crop',
        available: true,
        popular: true
      },
      {
        id: 'sn-05',
        name: 'Thiakry Lait Caillé & Vanille',
        category: 'Desserts',
        description: 'Semoule de mil vapeur mélangée au lait caillé crémeux, vanille et muscade.',
        price: 1500,
        costPrice: 400,
        imageUrl: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?q=80&w=900&auto=format&fit=crop',
        available: true,
        popular: true
      },
      {
        id: 'sn-06',
        name: 'Jus Frais de Bissap Menthe (50cl)',
        category: 'Boissons',
        description: 'Infusion glacée de fleurs d’hibiscus du Sénégal, menthe fraîche et sucre de canne.',
        price: 1000,
        costPrice: 250,
        imageUrl: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?q=80&w=900&auto=format&fit=crop',
        available: true,
        popular: true
      }
    ],
    drivers: [
      { id: 'drv-01', name: 'Modou Fall', phone: '+221 77 410 22 33', vehicle: 'Scooter Jakarta', zone: 'Almadies / Ngor / Ouakam', status: 'Disponible', deliveriesCount: 14 },
      { id: 'drv-02', name: 'Ibrahima Kane', phone: '+221 76 520 88 99', vehicle: 'Moto 125cc', zone: 'Plateau / Mermoz / Sacré-Cœur', status: 'En livraison', deliveriesCount: 9 }
    ],
    customers: [
      { id: 'cust-01', name: 'Amina Mbaye', phone: '+221 77 321 45 67', address: 'Ngor Virage, Rue 4', ordersCount: 2, totalSpent: 11000 },
      { id: 'cust-02', name: 'Ousmane Diagne', phone: '+221 78 654 11 22', address: 'Mermoz Pyrotechnie', ordersCount: 1, totalSpent: 8000 }
    ],
    orders: [
      {
        id: 'CMD-1001',
        customerId: 'cust-01',
        customerName: 'Amina Mbaye',
        customerPhone: '+221 77 321 45 67',
        customerAddress: 'Ngor Virage, Rue 4',
        deliveryType: 'Livraison',
        driverId: 'drv-01',
        driverName: 'Modou Fall',
        status: 'En attente',
        paymentStatus: 'À encaisser',
        paymentMethod: 'Wave',
        notes: 'Merci de mettre du piment à part.',
        items: [
          { id: 'sn-01', name: 'Thiéboudienne Penda Mbaye au Thiof', price: 4500, costPrice: 1600, quantity: 2 },
          { id: 'sn-06', name: 'Jus Frais de Bissap Menthe (50cl)', price: 1000, costPrice: 250, quantity: 2 }
        ],
        total: 11000,
        totalCost: 3700,
        margin: 7300
      },
      {
        id: 'CMD-1002',
        customerId: 'cust-02',
        customerName: 'Ousmane Diagne',
        customerPhone: '+221 78 654 11 22',
        customerAddress: 'Mermoz Pyrotechnie',
        deliveryType: 'À emporter',
        driverId: null,
        driverName: null,
        status: 'Servie',
        paymentStatus: 'Payée',
        paymentMethod: 'Orange Money',
        notes: '',
        items: [
          { id: 'sn-02', name: 'Yassa Poulet Fermier Braisé', price: 3500, costPrice: 1200, quantity: 2 },
          { id: 'sn-06', name: 'Jus Frais de Bissap Menthe (50cl)', price: 1000, costPrice: 250, quantity: 1 }
        ],
        total: 8000,
        totalCost: 2650,
        margin: 5350
      }
    ]
  },

  'resto-02': {
    profile: {
      id: 'resto-02',
      slug: 'dibiterie-keur-cheikh',
      name: 'Dibiterie Keur Cheikh',
      region: 'Dakar',
      city: 'Dakar',
      locality: 'Médina, Avenue Blaise Diagne',
      phone: '+221 77 512 88 99',
      cuisineType: 'Dibiterie & Grillades au Feu de Bois',
      description: 'Le vrai goût du dibi d’agneau grillé au feu de bois, servi avec oignons marinés, moutarde et piment sec.',
      bannerUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1600&auto=format&fit=crop',
      plan: 'Essentiel',
      monthlyFee: 5000,
      subscriptionStatus: 'Actif'
    },
    owner: {
      id: 'usr-21',
      name: 'Cheikh Ndao',
      email: 'cheikh@keurcheikh-dibi.sn',
      phone: '+221 77 512 88 99',
      pin: '1111'
    },
    menuItems: [
      {
        id: 'db-01',
        name: 'Dibi d’Agneau Traditionnel (1 kg)',
        category: 'Plats',
        description: 'Agneau local grillé au feu de bois, servi dans du papier kraft avec oignons et moutarde.',
        price: 8000,
        costPrice: 4200,
        imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=900&auto=format&fit=crop',
        available: true,
        popular: true
      },
      {
        id: 'db-02',
        name: 'Portion Dibi d’Agneau (500g)',
        category: 'Plats',
        description: 'Demi-kilo de viande tendre grillée avec pain tapalapa et rondelles d’oignons.',
        price: 4000,
        costPrice: 2100,
        imageUrl: 'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?q=80&w=900&auto=format&fit=crop',
        available: true,
        popular: true
      },
      {
        id: 'db-03',
        name: 'Burger Dibi Maison & Frites',
        category: 'Plats',
        description: 'Pain moelleux garni de viande dibi grillée, oignons caramélisés et sauce moutarde.',
        price: 2500,
        costPrice: 950,
        imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=900&auto=format&fit=crop',
        available: true,
        popular: true
      }
    ],
    drivers: [
      { id: 'drv-21', name: 'Moussa Ba', phone: '+221 78 999 88 77', vehicle: 'Scooter Jakarta', zone: 'Médina / Fass / Gueule Tapée', status: 'Disponible', deliveriesCount: 11 }
    ],
    customers: [
      { id: 'cust-21', name: 'Pape Diouf', phone: '+221 77 450 90 10', address: 'Fass Delorme', ordersCount: 1, totalSpent: 8000 }
    ],
    orders: [
      {
        id: 'CMD-2001',
        customerId: 'cust-21',
        customerName: 'Pape Diouf',
        customerPhone: '+221 77 450 90 10',
        customerAddress: 'Fass Delorme',
        deliveryType: 'Livraison',
        driverId: 'drv-21',
        driverName: 'Moussa Ba',
        status: 'Prête',
        paymentStatus: 'À encaisser',
        paymentMethod: 'Wave',
        notes: 'Bien cuit svp',
        items: [
          { id: 'db-01', name: 'Dibi d’Agneau Traditionnel (1 kg)', price: 8000, costPrice: 4200, quantity: 1 }
        ],
        total: 8000,
        totalCost: 4200,
        margin: 3800
      }
    ]
  },

  'resto-03': {
    profile: {
      id: 'resto-03',
      slug: 'le-flamboyant-saint-louis',
      name: 'Le Flamboyant de Saint-Louis',
      region: 'Saint-Louis',
      city: 'Saint-Louis',
      locality: 'Île Sud, Rue Blaise Diagne',
      phone: '+221 77 333 22 11',
      cuisineType: 'Spécialités de Saint-Louis & Fleuve',
      description: 'Le berceau du Ceebu Jën Ndar et des poissons frais pêchés du fleuve Sénégal.',
      bannerUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1600&auto=format&fit=crop',
      plan: 'Premium',
      monthlyFee: 15000,
      subscriptionStatus: 'Actif'
    },
    owner: {
      id: 'usr-31',
      name: 'Awa Babacar Guèye',
      email: 'awa@flamboyant-sl.sn',
      phone: '+221 77 333 22 11',
      pin: '1111'
    },
    menuItems: [
      {
        id: 'sl-01',
        name: 'Ceebu Jën Saint-Louisien Authentique',
        category: 'Plats',
        description: 'Riz blanc ou rouge façon Ndar avec poisson frais, guedj et légumes du jardin.',
        price: 4000,
        costPrice: 1500,
        imageUrl: 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?q=80&w=900&auto=format&fit=crop',
        available: true,
        popular: true
      },
      {
        id: 'sl-02',
        name: 'Capitaine du Fleuve Grillé',
        category: 'Plats',
        description: 'Filet de capitaine grillé aux épices douces, servi avec bananes alloco.',
        price: 4500,
        costPrice: 1700,
        imageUrl: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?q=80&w=900&auto=format&fit=crop',
        available: true,
        popular: true
      }
    ],
    drivers: [
      { id: 'drv-31', name: 'Babacar Fall', phone: '+221 78 111 00 99', vehicle: 'Moto', zone: 'Île / Sor / Hydrobase', status: 'Disponible', deliveriesCount: 6 }
    ],
    customers: [],
    orders: []
  }
};
