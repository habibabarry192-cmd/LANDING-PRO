import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  SENEGAL_REGIONS,
  REGIONAL_PROFILES,
  PAYMENT_METHODS_SENEGAL,
  SUBSCRIPTION_PLANS_SENEGAL,
  CURATED_DISH_PHOTOS
} from '../data/initialData';

const RestoPilotContext = createContext();

export const formatAmount = (amount) => {
  if (typeof amount !== 'number') amount = parseFloat(amount) || 0;
  return Math.round(amount).toLocaleString('fr-FR');
};

export const formatFCFA = (amount) => {
  return `${formatAmount(amount)} FCFA`;
};

function detectPublicMenuSlugFromUrl() {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const qSlug = params.get('menu');
  if (qSlug) return qSlug;
  const pathMatch = window.location.pathname.match(/^\/menu\/([^/]+)/);
  if (pathMatch) return decodeURIComponent(pathMatch[1]);
  return null;
}

const EMPTY_STATE = {
  profile: {
    id: '',
    slug: '',
    name: 'Mon Restaurant',
    region: 'Dakar',
    city: 'Dakar',
    locality: '',
    phone: '',
    cuisineType: '',
    description: '',
    bannerUrl: '',
    plan: 'Essentiel',
    monthlyFee: 5000,
    subscriptionStatus: 'En attente de paiement',
    renewalDate: null
  },
  menuItems: [],
  drivers: [],
  customers: [],
  orders: [],
  subscriptionPayments: []
};

export function RestoPilotProvider({ children }) {
  const [authToken, setAuthToken] = useState(() => localStorage.getItem('rf_menu_token') || '');
  const [adminToken, setAdminToken] = useState(() => localStorage.getItem('rf_menu_admin_token') || '');
  const [authUser, setAuthUser] = useState(null);
  const [adminUser, setAdminUser] = useState(null);
  const [tenantState, setTenantState] = useState(EMPTY_STATE);
  const [demoMenus, setDemoMenus] = useState([]);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  const [publicMenuSlug, setPublicMenuSlug] = useState(() => detectPublicMenuSlugFromUrl());
  const [currentView, setCurrentViewState] = useState(() => {
    if (detectPublicMenuSlugFromUrl()) return 'public_menu';
    return localStorage.getItem('rf_menu_view') || 'landing';
  });
  const [currentTab, setCurrentTab] = useState(() => localStorage.getItem('rf_menu_tab') || 'orders');
  const [notification, setNotification] = useState(null);

  const showNotification = useCallback((message, type = 'success') => {
    if (!message) {
      setNotification(null);
      return;
    }
    setNotification({ message, type, id: Date.now() });
    setTimeout(() => {
      setNotification(prev => (prev && prev.message === message ? null : prev));
    }, 4500);
  }, []);

  const dismissNotification = () => setNotification(null);

  const setCurrentView = useCallback((view) => {
    setCurrentViewState(view);
    if (view !== 'public_menu') {
      localStorage.setItem('rf_menu_view', view);
      if (window.location.search.includes('menu=') || window.location.pathname.startsWith('/menu/')) {
        window.history.replaceState({}, '', '/');
      }
      setPublicMenuSlug(null);
    }
  }, []);

  const openPublicMenu = useCallback((slug) => {
    setPublicMenuSlug(slug);
    setCurrentViewState('public_menu');
    window.history.pushState({}, '', `/?menu=${encodeURIComponent(slug)}`);
  }, []);

  const getMenuShareUrl = useCallback((slug) => {
    if (typeof window === 'undefined' || !slug) return '';
    return `${window.location.origin}/?menu=${encodeURIComponent(slug)}`;
  }, []);

  useEffect(() => {
    localStorage.setItem('rf_menu_tab', currentTab);
  }, [currentTab]);

  useEffect(() => {
    const onPopState = () => {
      const slug = detectPublicMenuSlugFromUrl();
      if (slug) {
        setPublicMenuSlug(slug);
        setCurrentViewState('public_menu');
      } else {
        setPublicMenuSlug(null);
        setCurrentViewState(localStorage.getItem('rf_menu_view') || 'landing');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const apiRequest = useCallback(async (path, options = {}, customToken = null) => {
    const token = customToken !== null ? customToken : authToken;
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(path, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Erreur serveur (${res.status})`);
    }
    return data;
  }, [authToken]);

  const loadPublicConfig = useCallback(async () => {
    try {
      const cfg = await apiRequest('/api/public/config', { method: 'GET' }, '');
      setDemoMenus(cfg.demoMenus || []);
    } catch {
      // Ignore silent boot error
    }
  }, [apiRequest]);

  const restoreSessions = useCallback(async () => {
    setIsLoadingAuth(true);
    await loadPublicConfig();

    if (authToken) {
      try {
        const me = await apiRequest('/api/auth/me', { method: 'GET' }, authToken);
        if (me.user && me.user.role === 'proprietaire' && me.state) {
          setAuthUser(me.user);
          setTenantState(me.state);
        } else {
          localStorage.removeItem('rf_menu_token');
          setAuthToken('');
        }
      } catch {
        localStorage.removeItem('rf_menu_token');
        setAuthToken('');
        setAuthUser(null);
        setTenantState(EMPTY_STATE);
      }
    }

    if (adminToken) {
      try {
        const meAdmin = await apiRequest('/api/auth/me', { method: 'GET' }, adminToken);
        if (meAdmin.user && meAdmin.user.role === 'superadmin') {
          setAdminUser(meAdmin.user);
        } else {
          localStorage.removeItem('rf_menu_admin_token');
          setAdminToken('');
        }
      } catch {
        localStorage.removeItem('rf_menu_admin_token');
        setAdminToken('');
        setAdminUser(null);
      }
    }

    setIsLoadingAuth(false);
  }, [authToken, adminToken, apiRequest, loadPublicConfig]);

  useEffect(() => {
    restoreSessions();
  }, [restoreSessions]);

  // Rafraîchissement automatique pour recevoir en direct les commandes des clients
  const refreshTenantState = useCallback(async () => {
    if (!authToken) return;
    try {
      const state = await apiRequest('/api/tenant/state', { method: 'GET' });
      setTenantState(state);
    } catch {
      // ignore polling error
    }
  }, [authToken, apiRequest]);

  useEffect(() => {
    if (currentView !== 'dashboard' || !authToken) return;
    const timer = setInterval(refreshTenantState, 6000);
    return () => clearInterval(timer);
  }, [currentView, authToken, refreshTenantState]);

  // Auth Actions
  const loginRestaurant = async ({ email, password, pin, userId }) => {
    const res = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, pin, userId })
    }, '');
    localStorage.setItem('rf_menu_token', res.token);
    setAuthToken(res.token);
    setAuthUser(res.user);
    setTenantState(res.state);
    setCurrentTab('orders');
    showNotification(`Bienvenue ${res.user.name} !`, 'success');
    return res;
  };

  const registerRestaurant = async (payload) => {
    const res = await apiRequest('/api/public/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    }, '');
    localStorage.setItem('rf_menu_token', res.token);
    setAuthToken(res.token);
    setAuthUser(res.user);
    setTenantState(res.state);
    setCurrentTab('menu');
    setCurrentView('dashboard');
    await loadPublicConfig();
    showNotification('Restaurant créé ! Votre menu numérique est prêt et votre paiement est en attente de confirmation.', 'info');
    return res;
  };

  const logoutRestaurant = async () => {
    if (authToken) await apiRequest('/api/auth/logout', { method: 'POST' }, authToken).catch(() => {});
    localStorage.removeItem('rf_menu_token');
    setAuthToken('');
    setAuthUser(null);
    setTenantState(EMPTY_STATE);
    showNotification('Déconnexion effectuée', 'info');
  };

  const loginSuperAdmin = async ({ email, password }) => {
    const res = await apiRequest('/api/auth/superadmin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }, '');
    localStorage.setItem('rf_menu_admin_token', res.token);
    setAdminToken(res.token);
    setAdminUser(res.user);
    showNotification(`Bienvenue ${res.user.name}`, 'success');
    return res;
  };

  const logoutSuperAdmin = async () => {
    if (adminToken) await apiRequest('/api/auth/logout', { method: 'POST' }, adminToken).catch(() => {});
    localStorage.removeItem('rf_menu_admin_token');
    setAdminToken('');
    setAdminUser(null);
    setCurrentView('landing');
    showNotification('Déconnexion Admin effectuée', 'info');
  };

  const adminFetch = useCallback((path, options = {}) => {
    return apiRequest(path, options, adminToken);
  }, [apiRequest, adminToken]);

  // Menu Actions
  const addMenuItem = async (itemData) => {
    const res = await apiRequest('/api/menu', { method: 'POST', body: JSON.stringify(itemData) });
    setTenantState(res.state);
    showNotification(`Plat "${itemData.name}" ajouté à votre menu`, 'success');
  };

  const updateMenuItem = async (id, itemData) => {
    const res = await apiRequest(`/api/menu/${id}`, { method: 'PUT', body: JSON.stringify(itemData) });
    setTenantState(res.state);
    showNotification(`Plat "${itemData.name}" mis à jour`, 'success');
  };

  const toggleMenuItemAvailability = async (id) => {
    const res = await apiRequest(`/api/menu/${id}/toggle`, { method: 'PATCH' });
    setTenantState(res.state);
  };

  const deleteMenuItem = async (id) => {
    const res = await apiRequest(`/api/menu/${id}`, { method: 'DELETE' });
    setTenantState(res.state);
    showNotification('Plat supprimé du menu', 'warning');
  };

  // Order Actions
  const updateOrderStatus = async (orderId, status) => {
    const res = await apiRequest(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    setTenantState(res.state);
    showNotification(`Commande #${orderId} : ${status}`, 'info');
  };

  const assignOrderDriver = async (orderId, driverId) => {
    const res = await apiRequest(`/api/orders/${orderId}/driver`, {
      method: 'PATCH',
      body: JSON.stringify({ driverId })
    });
    setTenantState(res.state);
    showNotification(driverId ? 'Livreur assigné à la commande' : 'Livreur retiré', 'success');
  };

  const settleOrder = async (orderId, paymentMethod) => {
    const res = await apiRequest(`/api/orders/${orderId}/settle`, {
      method: 'POST',
      body: JSON.stringify({ paymentMethod })
    });
    setTenantState(res.state);
    showNotification(`Paiement confirmé (${paymentMethod})`, 'success');
  };

  // Driver Actions
  const addDriver = async (driverData) => {
    const res = await apiRequest('/api/drivers', { method: 'POST', body: JSON.stringify(driverData) });
    setTenantState(res.state);
    showNotification(`Livreur "${driverData.name}" ajouté`, 'success');
  };

  const updateDriverStatus = async (driverId, status) => {
    const res = await apiRequest(`/api/drivers/${driverId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    setTenantState(res.state);
  };

  const deleteDriver = async (driverId) => {
    const res = await apiRequest(`/api/drivers/${driverId}`, { method: 'DELETE' });
    setTenantState(res.state);
    showNotification('Livreur supprimé', 'warning');
  };

  // Profile & Subscription Actions
  const updateProfileSettings = async (profileFields) => {
    const res = await apiRequest('/api/profile', { method: 'PUT', body: JSON.stringify(profileFields) });
    setTenantState(res.state);
    showNotification('Informations du restaurant enregistrées', 'success');
  };

  const submitSubscriptionPayment = async ({ plan, paymentMethod, payerPhone, transactionReference }) => {
    const res = await apiRequest('/api/subscriptions/pay', {
      method: 'POST',
      body: JSON.stringify({ plan, paymentMethod, payerPhone, transactionReference })
    });
    setTenantState(res.state);
    showNotification(res.message, 'info');
    return res;
  };

  return (
    <RestoPilotContext.Provider
      value={{
        authToken,
        authUser,
        adminToken,
        adminUser,
        isLoadingAuth,
        isAuthenticated: Boolean(authUser && authToken),
        isAdminAuthenticated: Boolean(adminUser && adminToken),
        loginRestaurant,
        registerRestaurant,
        logoutRestaurant,
        loginSuperAdmin,
        logoutSuperAdmin,
        adminFetch,
        demoMenus,
        refreshTenantState,

        publicMenuSlug,
        openPublicMenu,
        getMenuShareUrl,
        currentView,
        setCurrentView,
        currentTab,
        setCurrentTab,

        formatAmount,
        formatFCFA,
        senegalRegions: SENEGAL_REGIONS,
        regionalProfiles: REGIONAL_PROFILES,
        paymentMethodsSenegal: PAYMENT_METHODS_SENEGAL,
        subscriptionPlansSenegal: SUBSCRIPTION_PLANS_SENEGAL,
        curatedDishPhotos: CURATED_DISH_PHOTOS,

        restaurantProfile: tenantState.profile,
        menuItems: tenantState.menuItems,
        drivers: tenantState.drivers,
        customers: tenantState.customers,
        orders: tenantState.orders,
        subscriptionPayments: tenantState.subscriptionPayments,

        addMenuItem,
        updateMenuItem,
        toggleMenuItemAvailability,
        deleteMenuItem,
        updateOrderStatus,
        assignOrderDriver,
        settleOrder,
        addDriver,
        updateDriverStatus,
        deleteDriver,
        updateProfileSettings,
        submitSubscriptionPayment,

        notification,
        showNotification,
        dismissNotification
      }}
    >
      {children}
    </RestoPilotContext.Provider>
  );
}

export function useRestoPilot() {
  const context = useContext(RestoPilotContext);
  if (!context) throw new Error('useRestoPilot must be used within a RestoPilotProvider');
  return context;
}
