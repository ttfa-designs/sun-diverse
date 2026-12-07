/*
 * Sun Diverse local data adapter.
 *
 * The UI only talks to window.SunDiverseData. For production, replace this file
 * with an adapter exposing the same methods and backed by an authenticated API.
 */
(() => {
  'use strict';

  const KEYS = {
    products: 'sun-diverse-admin-products-v1',
    catalogueVersion: 'sun-diverse-catalogue-version',
    orders: 'sun-diverse-admin-orders-v1',
    quotes: 'sun-diverse-admin-quotes-v1',
    settings: 'sun-diverse-admin-settings-v1',
    session: 'sun-diverse-admin-session-v1',
  };

  const clone = (value) => JSON.parse(JSON.stringify(value));
  const read = (key, fallback) => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? clone(fallback);
    } catch {
      return clone(fallback);
    }
  };
  const write = (key, value) => {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent('sun-data-change', { detail: { key } }));
    return clone(value);
  };
  const uid = (prefix) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const isoNow = () => new Date().toISOString();

  const baseProducts = () => (window.SUN_SHOP?.products || []).map((product, index) => ({
    ...clone(product),
    sku: product.sku || `SDG-${String(index + 1).padStart(3, '0')}`,
    stock: product.pricingMode === 'retail' ? [18, 7, 24][index % 3] : null,
    status: 'published',
    createdAt: '2026-09-01T08:00:00.000Z',
    updatedAt: '2026-10-20T08:00:00.000Z',
  }));

  const initialOrders = [];
  const initialQuotes = [];

  const defaultSettings = {
    businessName: 'Sun Diverse Group',
    email: 'info@sundiversegroup.co.za',
    phone: '069 637 0582',
    lowStockThreshold: 8,
    currency: 'ZAR',
    orderNotifications: true,
    quoteNotifications: true,
  };

  // Migrate saved stock once, keeping prices, inventory, custom products and order history.
  const products = () => {
    const defaults = baseProducts();
    const saved = read(KEYS.products, defaults);
    const version = window.SUN_SHOP?.config.catalogueVersion;
    if (read(KEYS.catalogueVersion, null) === version) return saved;

    const retiredIds = new Set(['enduroplast-white', 'glamour-coat-grey', 'granite-textured']);
    const defaultIds = new Set(defaults.map((product) => product.id));
    const updated = defaults.map((product) => {
      const existing = saved.find((item) => item.id === product.id);
      if (!existing) return product;
      return {
        ...product, ...existing,
        name: product.name, slug: product.slug, category: product.category,
        description: product.description, images: product.images,
        features: product.features, specifications: product.specifications,
        coverage: product.coverage, coatingType: product.coatingType,
        availableColors: product.availableColors,
        availableSizes: product.availableSizes.map((size) => ({
          ...size,
          ...(existing.pricingMode === 'retail' ? { price: existing.retailPrice } : {}),
        })),
      };
    });
    const additional = saved.filter((product) => !defaultIds.has(product.id)).map((product) =>
      retiredIds.has(product.id) ? { ...product, status: 'archived' } : product
    );
    const catalogue = [...updated, ...additional];
    localStorage.setItem(KEYS.products, JSON.stringify(catalogue));
    localStorage.setItem(KEYS.catalogueVersion, JSON.stringify(version));
    return catalogue;
  };
  const orders = () => read(KEYS.orders, initialOrders);
  const quotes = () => read(KEYS.quotes, initialQuotes);

  const service = {
    keys: { ...KEYS },
    catalogue() {
      return products().filter((product) => product.status !== 'draft' && product.status !== 'archived');
    },
    getProducts: products,
    getProduct(id) { return products().find((product) => product.id === id || product.slug === id) || null; },
    saveProduct(input) {
      const list = products();
      const now = isoNow();
      const product = { ...clone(input), id: input.id || uid('product'), createdAt: input.createdAt || now, updatedAt: now };
      const index = list.findIndex((item) => item.id === product.id);
      if (index >= 0) list[index] = product; else list.unshift(product);
      write(KEYS.products, list);
      return clone(product);
    },
    archiveProduct(id) {
      const list = products();
      const product = list.find((item) => item.id === id);
      if (product) { product.status = 'archived'; product.updatedAt = isoNow(); write(KEYS.products, list); }
      return clone(product || null);
    },
    getOrders: orders,
    createOrder(input) {
      const list = orders();
      const next = Math.max(1048, ...list.map((item) => Number(String(item.id).replace(/\D/g, '')) || 0)) + 1;
      const order = { ...clone(input), id: `SD-${next}`, createdAt: isoNow(), status: 'new', payment: 'pending' };
      const inventory = products();
      order.items.forEach((item) => {
        const product = inventory.find((entry) => entry.id === item.productId);
        if (product && product.stock !== null && product.stock !== undefined) {
          product.stock = Math.max(0, Number(product.stock) - Number(item.quantity || 0));
          product.updatedAt = isoNow();
        }
      });
      write(KEYS.products, inventory);
      list.unshift(order); write(KEYS.orders, list); return clone(order);
    },
    updateOrderStatus(id, status) {
      const list = orders(); const order = list.find((item) => item.id === id);
      if (order) { order.status = status; order.updatedAt = isoNow(); write(KEYS.orders, list); }
      return clone(order || null);
    },
    getQuotes: quotes,
    createQuote(input) {
      const list = quotes();
      const next = Math.max(2031, ...list.map((item) => Number(String(item.id).replace(/\D/g, '')) || 0)) + 1;
      const quote = { ...clone(input), id: `QT-${next}`, createdAt: isoNow(), status: 'new' };
      list.unshift(quote); write(KEYS.quotes, list); return clone(quote);
    },
    updateQuoteStatus(id, status) {
      const list = quotes(); const quote = list.find((item) => item.id === id);
      if (quote) { quote.status = status; quote.updatedAt = isoNow(); write(KEYS.quotes, list); }
      return clone(quote || null);
    },
    getCustomers() {
      const map = new Map();
      [...orders(), ...quotes()].forEach((record) => {
        const customer = record.customer || {};
        if (!customer.email) return;
        const existing = map.get(customer.email) || { ...customer, orders: 0, quotes: 0, value: 0, lastActivity: record.createdAt };
        if (record.id.startsWith('SD-')) { existing.orders += 1; existing.value += Number(record.total) || 0; }
        if (record.id.startsWith('QT-')) existing.quotes += 1;
        if (new Date(record.createdAt) > new Date(existing.lastActivity)) existing.lastActivity = record.createdAt;
        map.set(customer.email, existing);
      });
      return [...map.values()].sort((a, b) => new Date(b.lastActivity) - new Date(a.lastActivity));
    },
    getSettings() { return read(KEYS.settings, defaultSettings); },
    saveSettings(settings) { return write(KEYS.settings, { ...defaultSettings, ...settings }); },
    getSession() { return read(KEYS.session, null); },
    signIn(email, password) {
      if (email.toLowerCase() !== 'admin@sundiverse.co.za' || password !== 'admin123') return null;
      const session = { email, name: 'Administrator', role: 'Owner', signedInAt: isoNow() };
      write(KEYS.session, session); return clone(session);
    },
    signOut() { localStorage.removeItem(KEYS.session); },
    exportAll() {
      return { version: 1, exportedAt: isoNow(), products: products(), orders: orders(), quotes: quotes(), settings: service.getSettings() };
    },
    importAll(payload) {
      if (!payload || payload.version !== 1 || !Array.isArray(payload.products)) throw new Error('Unsupported backup file.');
      write(KEYS.products, payload.products);
      if (Array.isArray(payload.orders)) write(KEYS.orders, payload.orders);
      if (Array.isArray(payload.quotes)) write(KEYS.quotes, payload.quotes);
      if (payload.settings) write(KEYS.settings, payload.settings);
    },
    resetData() { Object.values(KEYS).forEach((key) => localStorage.removeItem(key)); },
  };

  window.SunDiverseData = service;
})();
