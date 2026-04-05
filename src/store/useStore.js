import { create } from 'zustand';
import { generateTransactions, CATEGORIES, DEFAULT_BUDGETS } from '../data/mockData';

const STORAGE_KEY = 'financeflow_state';

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('Failed to load from localStorage:', e);
  }
  return null;
}

function saveToStorage(state) {
  try {
    const toSave = {
      transactions: state.transactions,
      role: state.role,
      theme: state.theme,
      budgets: state.budgets,
      categories: state.categories,
      filters: state.filters,
      sortBy: state.sortBy,
      sortOrder: state.sortOrder,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch (e) {
    console.warn('Failed to save to localStorage:', e);
  }
}

const saved = loadFromStorage();

const useStore = create((set, get) => ({
  // --- Transactions ---
  transactions: saved?.transactions || generateTransactions(120),

  addTransaction: (txn) => set(state => {
    const updated = { ...state, transactions: [txn, ...state.transactions] };
    saveToStorage(updated);
    return { transactions: updated.transactions };
  }),

  updateTransaction: (id, data) => set(state => {
    const transactions = state.transactions.map(t => t.id === id ? { ...t, ...data } : t);
    const updated = { ...state, transactions };
    saveToStorage(updated);
    return { transactions };
  }),

  deleteTransaction: (id) => set(state => {
    const transactions = state.transactions.filter(t => t.id !== id);
    const updated = { ...state, transactions };
    saveToStorage(updated);
    return { transactions };
  }),

  bulkDeleteTransactions: (ids) => set(state => {
    const transactions = state.transactions.filter(t => !ids.includes(t.id));
    const updated = { ...state, transactions };
    saveToStorage(updated);
    return { transactions };
  }),

  // --- Role ---
  role: saved?.role || 'admin',
  setRole: (role) => set(state => {
    const updated = { ...state, role };
    saveToStorage(updated);
    return { role, selectedTransactions: [] };
  }),

  // --- Theme ---
  theme: saved?.theme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
  toggleTheme: () => set(state => {
    const theme = state.theme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    const updated = { ...state, theme };
    saveToStorage(updated);
    return { theme };
  }),

  // --- Filters ---
  filters: saved?.filters || {
    type: 'all',
    categories: [],
    dateFrom: '',
    dateTo: '',
    amountMin: '',
    amountMax: '',
  },
  setFilters: (filters) => set(state => {
    const updated = { ...state, filters };
    saveToStorage(updated);
    return { filters, currentPage: 1 };
  }),
  resetFilters: () => set(state => {
    const filters = { type: 'all', categories: [], dateFrom: '', dateTo: '', amountMin: '', amountMax: '' };
    const updated = { ...state, filters };
    saveToStorage(updated);
    return { filters, searchQuery: '', currentPage: 1 };
  }),

  // --- Search ---
  searchQuery: '',
  setSearchQuery: (searchQuery) => set({ searchQuery, currentPage: 1 }),

  // --- Sort ---
  sortBy: saved?.sortBy || 'date',
  sortOrder: saved?.sortOrder || 'desc',
  setSort: (sortBy, sortOrder) => set(state => {
    const updated = { ...state, sortBy, sortOrder };
    saveToStorage(updated);
    return { sortBy, sortOrder };
  }),

  // --- Pagination ---
  currentPage: 1,
  itemsPerPage: 12,
  setCurrentPage: (currentPage) => set({ currentPage }),

  // --- Grouping ---
  groupBy: 'none',
  setGroupBy: (groupBy) => set({ groupBy }),

  // --- Selection ---
  selectedTransactions: [],
  toggleSelectTransaction: (id) => set(state => {
    const selected = state.selectedTransactions.includes(id)
      ? state.selectedTransactions.filter(i => i !== id)
      : [...state.selectedTransactions, id];
    return { selectedTransactions: selected };
  }),
  selectAllTransactions: (ids) => set({ selectedTransactions: ids }),
  clearSelection: () => set({ selectedTransactions: [] }),

  // --- Modal ---
  modal: { type: null, data: null },
  openModal: (type, data = null) => set({ modal: { type, data } }),
  closeModal: () => set({ modal: { type: null, data: null } }),

  // --- Budgets ---
  budgets: saved?.budgets || DEFAULT_BUDGETS,
  setBudget: (categoryId, amount) => set(state => {
    const budgets = { ...state.budgets, [categoryId]: amount };
    const updated = { ...state, budgets };
    saveToStorage(updated);
    return { budgets };
  }),

  // --- Categories ---
  categories: saved?.categories || CATEGORIES,
  addCategory: (category) => set(state => {
    const categories = [...state.categories, category];
    const updated = { ...state, categories };
    saveToStorage(updated);
    return { categories };
  }),
  updateCategory: (id, data) => set(state => {
    const categories = state.categories.map(c => c.id === id ? { ...c, ...data } : c);
    const updated = { ...state, categories };
    saveToStorage(updated);
    return { categories };
  }),

  // --- Toasts ---
  toasts: [],
  addToast: (toast) => set(state => {
    const id = Date.now() + Math.random();
    const newToast = { id, duration: 4000, ...toast };
    return { toasts: [...state.toasts, newToast] };
  }),
  removeToast: (id) => set(state => ({
    toasts: state.toasts.filter(t => t.id !== id),
  })),

  // --- Loading ---
  loading: {},
  setLoading: (key, value) => set(state => ({
    loading: { ...state.loading, [key]: value },
  })),

  // --- Error ---
  errors: {},
  setError: (key, error) => set(state => ({
    errors: { ...state.errors, [key]: error },
  })),
  clearError: (key) => set(state => ({
    errors: { ...state.errors, [key]: null },
  })),

  // --- Sidebar ---
  sidebarOpen: false,
  toggleSidebar: () => set(state => ({ sidebarOpen: !state.sidebarOpen })),
  closeSidebar: () => set({ sidebarOpen: false }),

  // --- Reset ---
  resetAll: () => {
    localStorage.removeItem(STORAGE_KEY);
    const transactions = generateTransactions(120);
    set({
      transactions,
      role: 'admin',
      filters: { type: 'all', categories: [], dateFrom: '', dateTo: '', amountMin: '', amountMax: '' },
      searchQuery: '',
      sortBy: 'date',
      sortOrder: 'desc',
      currentPage: 1,
      groupBy: 'none',
      selectedTransactions: [],
      budgets: DEFAULT_BUDGETS,
      categories: CATEGORIES,
      modal: { type: null, data: null },
    });
  },
}));

export default useStore;
