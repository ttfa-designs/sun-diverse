(() => {
  'use strict';

  let snapshot;

  async function request(path, method = 'GET', body) {
    const response = await fetch(`/api/admin${path}`, {
      method,
      headers: body === undefined ? {} : { 'content-type': 'application/json' },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 401) window.dispatchEvent(new Event('sun-admin-expired'));
      throw new Error(result.error || 'Could not reach the live store data.');
    }
    return result;
  }

  async function update(collection, path, method, body) {
    const record = await request(path, method, body);
    if (!snapshot) return record;
    const index = snapshot[collection].findIndex((item) => item.id === record.id);
    if (index < 0) snapshot[collection].unshift(record);
    else snapshot[collection][index] = record;
    return record;
  }

  window.SunAdminData = {
    async refresh() { snapshot = await request('/dashboard'); },
    clear() { snapshot = undefined; },
    getProducts: () => snapshot?.products || [],
    getProduct: (id) => snapshot?.products.find((product) => product.id === id) || null,
    getOrders: () => snapshot?.orders || [],
    getQuotes: () => snapshot?.quotes || [],
    getSettings: () => snapshot?.settings || {},
    saveProduct: (id, product) => update('products', id ? `/products/${encodeURIComponent(id)}` : '/products', id ? 'PUT' : 'POST', product),
    updateOrderStatus: (id, status) => update('orders', `/orders/${encodeURIComponent(id)}/status`, 'PATCH', { status }),
    updateQuoteStatus: (id, status) => update('quotes', `/quotes/${encodeURIComponent(id)}/status`, 'PATCH', { status }),
    async saveSettings(input) {
      const settings = await request('/settings', 'PUT', input);
      if (snapshot) snapshot.settings = settings;
    },
    getCustomers() {
      const customers = new Map();
      const add = (contact, createdAt) => {
        const key = contact?.email?.trim().toLowerCase();
        if (!key) return null;
        if (!customers.has(key)) customers.set(key, { ...contact, email: key, orders: 0, quotes: 0, value: 0, lastActivity: createdAt });
        const customer = customers.get(key);
        if (new Date(createdAt) > new Date(customer.lastActivity)) customer.lastActivity = createdAt;
        if (contact.company && !customer.company) customer.company = contact.company;
        return customer;
      };
      for (const account of snapshot?.accounts || []) {
        add({ name: [account.firstName, account.lastName].filter(Boolean).join(' '), email: account.email, phone: account.phone }, account.createdAt);
      }
      for (const order of snapshot?.orders || []) {
        const customer = add(order.customer, order.createdAt);
        if (!customer) continue;
        customer.orders += 1;
        if (order.payment?.status === 'paid') customer.value += Number(order.total) || 0;
      }
      for (const quote of snapshot?.quotes || []) {
        const customer = add(quote.customer, quote.createdAt);
        if (customer) customer.quotes += 1;
      }
      return [...customers.values()].sort((a, b) => new Date(b.lastActivity) - new Date(a.lastActivity));
    },
    exportAll() { return { version: 1, exportedAt: new Date().toISOString(), ...snapshot }; },
  };
})();
