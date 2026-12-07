(() => {
  "use strict";

  const data = window.SunDiverseData;
  if (!data) return;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [
    ...root.querySelectorAll(selector),
  ];
  const escapeHtml = (value = "") =>
    String(value).replace(
      /[&<>'"]/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          "'": "&#39;",
          '"': "&quot;",
        })[char],
    );
  const money = (value = 0) =>
    new Intl.NumberFormat("en-ZA", {
      style: "currency",
      currency: data.getSettings().currency || "ZAR",
      maximumFractionDigits: 0,
    }).format(Number(value) || 0);
  const shortDate = (value) =>
    new Intl.DateTimeFormat("en-ZA", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(value));
  const relativeDate = (value) => {
    const days = Math.floor(
      (Date.now() - new Date(value).getTime()) / 86400000,
    );
    if (days <= 0) return "Today";
    if (days === 1) return "Yesterday";
    return `${days} days ago`;
  };
  const slugify = (value) =>
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  const statusBadge = (status) =>
    `<span class="status-badge status-${escapeHtml(status)}">${escapeHtml(status)}</span>`;
  const toast = (message) => {
    const node = $("#adminToast");
    node.textContent = message;
    node.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => node.classList.remove("show"), 2600);
  };

  const state = {
    view: "dashboard",
    search: { products: "", orders: "", customers: "" },
    status: { products: "all", orders: "all" },
  };

  const iconForMetric = {
    revenue: "fa-sack-dollar",
    orders: "fa-bag-shopping",
    quotes: "fa-file-lines",
    customers: "fa-user-group",
  };
  const metricCard = (label, value, foot, icon, positive = false) =>
    `<article class="metric-card"><div class="metric-top"><span>${escapeHtml(label)}</span><span class="metric-icon"><i class="fa-solid ${iconForMetric[icon]}"></i></span></div><strong class="metric-value">${escapeHtml(value)}</strong><span class="metric-foot${positive ? " positive" : ""}">${escapeHtml(foot)}</span></article>`;

  function showApp() {
    $("#adminLogin").hidden = true;
    $("#adminApp").hidden = false;
    renderAll();
  }

  function showLogin() {
    $("#adminApp").hidden = true;
    $("#adminLogin").hidden = false;
  }

  function navigate(view) {
    state.view = view;
    $$(".admin-view").forEach((panel) =>
      panel.classList.toggle("is-active", panel.dataset.viewPanel === view),
    );
    $$(".nav-item[data-view]").forEach((item) =>
      item.classList.toggle("is-active", item.dataset.view === view),
    );
    $("#sidebar").classList.remove("is-open");
    if (location.hash !== `#${view}`)
      history.replaceState(null, "", `#${view}`);
    if (view === "dashboard") renderDashboard();
    if (view === "products") renderProducts();
    if (view === "orders") renderOrders();
    if (view === "quotes") renderQuotes();
    if (view === "customers") renderCustomers();
    if (view === "analytics") renderAnalytics();
    if (view === "settings") renderSettings();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderDashboard() {
    const orders = data.getOrders();
    const quotes = data.getQuotes();
    const customers = data.getCustomers();
    const revenue = orders
      .filter((order) => order.status !== "cancelled")
      .reduce((sum, order) => sum + Number(order.total || 0), 0);
    $("#metricGrid").innerHTML = [
      metricCard(
        "Order value",
        money(revenue),
        `${orders.length} recorded order${orders.length === 1 ? "" : "s"}`,
        "revenue",
        true,
      ),
      metricCard(
        "Active orders",
        String(
          orders.filter(
            (order) => !["completed", "cancelled"].includes(order.status),
          ).length,
        ),
        "Awaiting fulfilment",
        "orders",
      ),
      metricCard(
        "Open quotes",
        String(
          quotes.filter(
            (quote) => !["approved", "declined"].includes(quote.status),
          ).length,
        ),
        `${quotes.filter((quote) => quote.status === "new").length} new requests`,
        "quotes",
      ),
      metricCard(
        "Customers",
        String(customers.length),
        "Across sales and quotes",
        "customers",
      ),
    ].join("");

    const today = new Date();
    const chartValues = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (6 - index));
      const next = new Date(date);
      next.setDate(next.getDate() + 1);
      return orders
        .filter((order) => {
          const createdAt = new Date(order.createdAt);
          return (
            order.status !== "cancelled" &&
            createdAt >= date &&
            createdAt < next
          );
        })
        .reduce((sum, order) => sum + Number(order.total || 0), 0);
    });
    const max = Math.max(...chartValues, 1);
    $("#chartTotal").textContent = money(revenue);
    $("#chartTrend").textContent = "Last 7 days";
    $("#revenueChart").innerHTML = chartValues
      .map(
        (value, index) =>
          `<div class="chart-column"><div class="chart-bar" title="${money(value)}" style="height:${Math.max(3, (value / max) * 100)}%"></div><small>${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index]}</small></div>`,
      )
      .join("");

    const activities = [
      ...orders
        .slice(0, 2)
        .map((order) => ({
          icon: "fa-bag-shopping",
          title: `${order.id} received from ${order.customer.name}`,
          meta: `${money(order.total)} · ${relativeDate(order.createdAt)}`,
          date: order.createdAt,
        })),
      ...quotes
        .slice(0, 2)
        .map((quote) => ({
          icon: "fa-file-lines",
          title: `${quote.id} requested by ${quote.customer.name}`,
          meta: `${quote.location} · ${relativeDate(quote.createdAt)}`,
          date: quote.createdAt,
        })),
    ]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 4);
    $("#activityList").innerHTML = activities
      .map(
        (item) =>
          `<div class="activity-item"><span class="activity-icon"><i class="fa-solid ${item.icon}"></i></span><div><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.meta)}</span></div></div>`,
      )
      .join("");

    $("#dashboardOrders").innerHTML = orders
      .slice(0, 4)
      .map(
        (order) =>
          `<tr><td><strong>${escapeHtml(order.id)}</strong></td><td>${escapeHtml(order.customer.name)}</td><td><strong>${money(order.total)}</strong></td><td>${statusBadge(order.status)}</td></tr>`,
      )
      .join("");
    const threshold = Number(data.getSettings().lowStockThreshold) || 8;
    const lowStock = data
      .getProducts()
      .filter(
        (product) =>
          product.stock !== null &&
          Number(product.stock) <= threshold &&
          product.status !== "archived",
      );
    $("#lowStockList").innerHTML = lowStock.length
      ? lowStock
          .map(
            (product) =>
              `<div class="stock-item"><div><strong>${escapeHtml(product.name)}</strong><small>${escapeHtml(product.sku)} · threshold ${threshold}</small></div><span class="stock-value">${product.stock} left</span></div>`,
          )
          .join("")
      : '<div class="empty-state">All stocked products are above the threshold.</div>';
  }

  function filteredProducts() {
    const query = state.search.products.toLowerCase();
    return data.getProducts().filter((product) => {
      const matchesQuery =
        !query ||
        `${product.name} ${product.sku} ${product.category}`
          .toLowerCase()
          .includes(query);
      return (
        matchesQuery &&
        (state.status.products === "all" ||
          product.status === state.status.products)
      );
    });
  }

  function renderProducts() {
    const products = filteredProducts();
    $("#productCount").textContent =
      `${products.length} product${products.length === 1 ? "" : "s"}`;
    $("#productsTable").innerHTML = products.length
      ? products
          .map(
            (product) =>
              `<tr><td><div class="table-product"><img src="${escapeHtml(product.images?.[0] || "Logo.png")}" alt=""><div><strong>${escapeHtml(product.name)}</strong><small>${escapeHtml(product.brand)}</small></div></div></td><td>${escapeHtml(product.sku || "—")}</td><td>${escapeHtml(product.category)}</td><td>${product.pricingMode === "retail" ? money(product.retailPrice) : "Quote only"}</td><td>${product.stock === null || product.stock === undefined ? "Not tracked" : `${product.stock} units`}</td><td>${statusBadge(product.status || "published")}</td><td><button class="table-action" data-product-menu="${escapeHtml(product.id)}" aria-label="Edit ${escapeHtml(product.name)}"><i class="fa-solid fa-ellipsis"></i></button></td></tr>`,
          )
          .join("")
      : '<tr><td colspan="7"><div class="empty-state">No products match these filters.</div></td></tr>';
  }

  function renderOrders() {
    const query = state.search.orders.toLowerCase();
    const orders = data.getOrders().filter((order) => {
      const matchesQuery =
        !query ||
        `${order.id} ${order.customer.name} ${order.customer.email}`
          .toLowerCase()
          .includes(query);
      return (
        matchesQuery &&
        (state.status.orders === "all" || order.status === state.status.orders)
      );
    });
    $("#orderCount").textContent =
      `${orders.length} order${orders.length === 1 ? "" : "s"}`;
    $("#ordersTable").innerHTML = orders.length
      ? orders
          .map(
            (order) =>
              `<tr><td><strong>${escapeHtml(order.id)}</strong></td><td>${shortDate(order.createdAt)}</td><td><strong>${escapeHtml(order.customer.name)}</strong><br><span class="muted">${escapeHtml(order.customer.email)}</span></td><td>${order.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0)}</td><td><strong>${money(order.total)}</strong></td><td>${statusBadge(order.status)}</td><td><button class="table-action" data-order-detail="${escapeHtml(order.id)}" aria-label="View ${escapeHtml(order.id)}"><i class="fa-solid fa-arrow-right"></i></button></td></tr>`,
          )
          .join("")
      : '<tr><td colspan="7"><div class="empty-state">No orders match these filters.</div></td></tr>';
  }

  function renderQuotes() {
    const columns = [
      { key: "new", label: "New requests" },
      { key: "reviewing", label: "Reviewing" },
      { key: "quoted", label: "Quoted" },
      { key: "approved", label: "Approved" },
    ];
    const quotes = data.getQuotes();
    $("#quotePipeline").innerHTML = columns
      .map((column) => {
        const items = quotes.filter((quote) => quote.status === column.key);
        return `<section class="pipeline-column"><div class="pipeline-heading">${column.label}<span>${items.length}</span></div>${items.map((quote) => `<article class="quote-card" data-quote-detail="${escapeHtml(quote.id)}" tabindex="0"><div class="quote-card__top"><strong>${escapeHtml(quote.id)}</strong><span>${relativeDate(quote.createdAt)}</span></div><h3>${escapeHtml(quote.customer.name)}</h3><p>${escapeHtml(quote.project)}</p><div class="quote-card__meta"><span>${escapeHtml(quote.location)}</span><span>${quote.products.reduce((sum, product) => sum + Number(product.quantity || 0), 0)} units</span></div></article>`).join("") || '<div class="empty-state">No requests</div>'}</section>`;
      })
      .join("");
  }

  function renderCustomers() {
    const query = state.search.customers.toLowerCase();
    const customers = data
      .getCustomers()
      .filter(
        (customer) =>
          !query ||
          `${customer.name} ${customer.email} ${customer.company || ""}`
            .toLowerCase()
            .includes(query),
      );
    $("#customerCount").textContent =
      `${customers.length} customer${customers.length === 1 ? "" : "s"}`;
    $("#customersTable").innerHTML = customers.length
      ? customers
          .map(
            (customer) =>
              `<tr><td><strong>${escapeHtml(customer.name)}</strong></td><td>${escapeHtml(customer.email)}<br><span class="muted">${escapeHtml(customer.phone || "")}</span></td><td>${escapeHtml(customer.company || "—")}</td><td>${customer.orders}</td><td>${customer.quotes}</td><td><strong>${money(customer.value)}</strong></td><td>${shortDate(customer.lastActivity)}</td></tr>`,
          )
          .join("")
      : '<tr><td colspan="7"><div class="empty-state">No customers match this search.</div></td></tr>';
  }

  function renderAnalytics() {
    const orders = data
      .getOrders()
      .filter((order) => order.status !== "cancelled");
    const products = data.getProducts();
    const revenue = orders.reduce(
      (sum, order) => sum + Number(order.total || 0),
      0,
    );
    const units = orders
      .flatMap((order) => order.items)
      .reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    const average = orders.length ? revenue / orders.length : 0;
    const quoteRate = data.getQuotes().length
      ? (data.getQuotes().filter((quote) => quote.status === "approved")
          .length /
          data.getQuotes().length) *
        100
      : 0;
    $("#analyticsMetrics").innerHTML = [
      metricCard("Order value", money(revenue), "Recorded activity", "revenue"),
      metricCard("Units ordered", String(units), "Across all orders", "orders"),
      metricCard(
        "Average order",
        money(average),
        "Excluding cancelled",
        "customers",
      ),
      metricCard(
        "Quote approval",
        `${quoteRate.toFixed(0)}%`,
        "Approved requests",
        "quotes",
      ),
    ].join("");

    const productRows = products
      .map((product) => {
        const productItems = orders
          .flatMap((order) => order.items)
          .filter((item) => item.productId === product.id);
        return {
          name: product.name,
          units: productItems.reduce(
            (sum, item) => sum + Number(item.quantity || 0),
            0,
          ),
          value: productItems.reduce(
            (sum, item) =>
              sum + Number(item.quantity || 0) * Number(item.price || 0),
            0,
          ),
        };
      })
      .sort((a, b) => b.value - a.value);
    const maxProduct = Math.max(...productRows.map((row) => row.value), 1);
    $("#productPerformance").innerHTML = productRows
      .map(
        (row) =>
          `<div class="performance-row"><div class="performance-copy"><strong>${escapeHtml(row.name)}</strong><span>${row.units} units · ${money(row.value)}</span></div><div class="progress-track"><div class="progress-fill" style="width:${(row.value / maxProduct) * 100}%"></div></div></div>`,
      )
      .join("");

    const provinces = Object.entries(
      orders.reduce((map, order) => {
        const province = order.delivery?.province || "Unspecified";
        map[province] = (map[province] || 0) + Number(order.total || 0);
        return map;
      }, {}),
    ).sort((a, b) => b[1] - a[1]);
    const maxProvince = Math.max(...provinces.map((entry) => entry[1]), 1);
    $("#provincePerformance").innerHTML =
      provinces
        .map(
          ([province, value]) =>
            `<div class="performance-row"><div class="performance-copy"><strong>${escapeHtml(province)}</strong><span>${money(value)}</span></div><div class="progress-track"><div class="progress-fill" style="width:${(value / maxProvince) * 100}%"></div></div></div>`,
        )
        .join("") || '<div class="empty-state">No location data yet.</div>';
  }

  function renderSettings() {
    const settings = data.getSettings();
    const form = $("#settingsForm");
    Object.entries(settings).forEach(([key, value]) => {
      const input = form.elements[key];
      if (!input) return;
      if (input.type === "checkbox") input.checked = Boolean(value);
      else input.value = value;
    });
  }

  function renderNavCounts() {
    $("#orderNavCount").textContent =
      data
        .getOrders()
        .filter((order) => ["new", "processing"].includes(order.status))
        .length || "";
    $("#quoteNavCount").textContent =
      data.getQuotes().filter((quote) => quote.status === "new").length || "";
  }

  function renderAll() {
    renderNavCounts();
    navigate(
      location.hash.slice(1) &&
        $(`[data-view-panel="${location.hash.slice(1)}"]`)
        ? location.hash.slice(1)
        : state.view,
    );
  }

  function openProduct(product = null) {
    const dialog = $("#productDialog");
    const form = $("#productForm");
    form.reset();
    $("#productDialogTitle").textContent = product
      ? "Edit product"
      : "Add product";
    const defaults = product || {
      status: "published",
      pricingMode: "retail",
      brand: "Sun Diverse Group",
      category: "Enduraplast",
      coatingType: "Enduraplast",
      finish: "Textured",
      environments: ["Interior", "Exterior"],
      features: [],
      images: ["assets/images/Enduroplast Cherry Red Coating Bucket.png"],
      availableSizes: [{ label: "25 kg", value: "25kg", price: 0 }],
      availableColors: [
        { name: "Classic White", value: "classic-white", hex: "#e9e7de" },
      ],
    };
    const fields = {
      id: defaults.id || "",
      createdAt: defaults.createdAt || "",
      name: defaults.name || "",
      sku: defaults.sku || "",
      slug: defaults.slug || "",
      brand: defaults.brand || "",
      category: defaults.category || "",
      coatingType: defaults.coatingType || "",
      finish: defaults.finish || "",
      pricingMode: defaults.pricingMode || "retail",
      retailPrice: defaults.retailPrice ?? "",
      stock: defaults.stock ?? "",
      status: defaults.status || "published",
      image: defaults.images?.[0] || "",
      description: defaults.description || "",
      features: (defaults.features || []).join(", "),
      environments: (defaults.environments || []).join(", "),
      sizeLabel: defaults.availableSizes?.[0]?.label || "25 kg",
      colorName: defaults.availableColors?.[0]?.name || "Classic White",
      colorHex: defaults.availableColors?.[0]?.hex || "#e9e7de",
    };
    Object.entries(fields).forEach(([key, value]) => {
      const field = form.elements.namedItem(key);
      if (!field) return;
      if (field.tagName === "SELECT" && value && ![...field.options].some((option) => option.value === value)) {
        field.add(new Option(value, value));
      }
      field.value = value;
    });
    dialog.showModal();
  }

  function saveProduct(form) {
    const values = Object.fromEntries(new FormData(form));
    const existing = values.id ? data.getProduct(values.id) : null;
    const price =
      values.pricingMode === "retail" ? Number(values.retailPrice || 0) : null;
    const colorValue = slugify(values.colorName || "colour");
    const product = {
      ...(existing || {}),
      id: values.id || slugify(values.name),
      createdAt: values.createdAt || undefined,
      name: values.name.trim(),
      sku: values.sku.trim(),
      slug: slugify(values.slug || values.name),
      brand: values.brand.trim(),
      category: values.category,
      description: values.description.trim(),
      images: [values.image.trim(), ...(existing?.images || []).slice(1)],
      features: values.features
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      applications: existing?.applications || [
        "Interior walls",
        "Exterior walls",
      ],
      surfaceTypes: existing?.surfaceTypes || [
        "Prepared plaster",
        "Prepared masonry",
      ],
      specifications: existing?.specifications || {
        "Pack size": values.sizeLabel,
        Finish: values.finish,
      },
      coverage: existing?.coverage || null,
      finish: values.finish.trim(),
      environments: values.environments
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      coatingType: values.coatingType.trim(),
      availableSizes: [
        {
          label: values.sizeLabel.trim(),
          value: slugify(values.sizeLabel),
          ...(price !== null ? { price } : {}),
        },
      ],
      availableColors: [
        {
          name: values.colorName.trim(),
          value: colorValue,
          hex: values.colorHex,
          image: values.image.trim(),
        },
      ],
      customColorAvailable: existing?.customColorAvailable ?? true,
      retailPrice: price,
      pricingMode: values.pricingMode,
      bulkQuoteAvailable: true,
      minimumOrderQuantity: 1,
      stock: values.stock === "" ? null : Number(values.stock),
      status: values.status,
    };
    data.saveProduct(product);
    $("#productDialog").close();
    renderProducts();
    renderNavCounts();
    toast(existing ? "Product updated." : "Product added to the catalogue.");
  }

  function openOrder(id) {
    const order = data.getOrders().find((item) => item.id === id);
    if (!order) return;
    $("#detailDialogContent").innerHTML =
      `<div class="detail-content"><div class="dialog-heading" style="margin:-24px -24px 20px"><div><p class="eyebrow">Order</p><h2>${escapeHtml(order.id)}</h2></div><button class="icon-button" data-close-detail aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div><p>Placed ${shortDate(order.createdAt)} by ${escapeHtml(order.customer.name)}.</p><div class="detail-list"><div class="detail-row"><span>Customer</span><strong>${escapeHtml(order.customer.name)}<br>${escapeHtml(order.customer.email)}<br>${escapeHtml(order.customer.phone || "")}</strong></div><div class="detail-row"><span>Delivery</span><strong>${escapeHtml([order.delivery?.street, order.delivery?.city, order.delivery?.province, order.delivery?.postal].filter(Boolean).join(", "))}</strong></div>${order.items.map((item) => `<div class="detail-row"><span>${item.quantity} × product</span><strong>${escapeHtml(item.name)} · ${money(item.price * item.quantity)}</strong></div>`).join("")}<div class="detail-row"><span>Total</span><strong>${money(order.total)}</strong></div><div class="detail-row"><span>Status</span><select class="detail-select" data-order-status="${escapeHtml(order.id)}">${["new", "processing", "ready", "completed", "cancelled"].map((status) => `<option value="${status}" ${status === order.status ? "selected" : ""}>${status[0].toUpperCase() + status.slice(1)}</option>`).join("")}</select></div></div></div>`;
    $("#detailDialog").showModal();
  }

  function openQuote(id) {
    const quote = data.getQuotes().find((item) => item.id === id);
    if (!quote) return;
    $("#detailDialogContent").innerHTML =
      `<div class="detail-content"><div class="dialog-heading" style="margin:-24px -24px 20px"><div><p class="eyebrow">Quote request</p><h2>${escapeHtml(quote.id)}</h2></div><button class="icon-button" data-close-detail aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div><p>${escapeHtml(quote.project)}</p><div class="detail-list"><div class="detail-row"><span>Customer</span><strong>${escapeHtml(quote.customer.name)}<br>${escapeHtml(quote.customer.email)}<br>${escapeHtml(quote.customer.phone || "")}</strong></div><div class="detail-row"><span>Company / type</span><strong>${escapeHtml(quote.customer.company || "—")}<br>${escapeHtml(quote.customer.type || "")}</strong></div><div class="detail-row"><span>Location</span><strong>${escapeHtml(quote.location || "—")}</strong></div><div class="detail-row"><span>Products</span><strong>${quote.products.map((product) => `${escapeHtml(product.name)} × ${product.quantity}`).join("<br>")}</strong></div><div class="detail-row"><span>Requirements</span><strong>${escapeHtml(quote.requirements || "None supplied")}</strong></div><div class="detail-row"><span>Status</span><select class="detail-select" data-quote-status="${escapeHtml(quote.id)}">${["new", "reviewing", "quoted", "approved", "declined"].map((status) => `<option value="${status}" ${status === quote.status ? "selected" : ""}>${status[0].toUpperCase() + status.slice(1)}</option>`).join("")}</select></div></div></div>`;
    $("#detailDialog").showModal();
  }

  function download(filename, contents, type = "text/plain") {
    const url = URL.createObjectURL(new Blob([contents], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  function csv(rows) {
    return rows
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");
  }

  const adminLoginForm = $("#adminLoginForm");
  const adminSubmit = adminLoginForm.querySelector('[type="submit"]');
  const loginError = $("#loginError");
  const adminRequest = (action, body) => fetch(`/api/auth/admin/${action}`, body === undefined ? {} : {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

  adminLoginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (adminSubmit.disabled) return;
    const values = Object.fromEntries(new FormData(adminLoginForm));
    adminSubmit.disabled = true;
    loginError.textContent = "";
    try {
      const response = await adminRequest("login", values);
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.account?.role !== "admin") {
        throw new Error(result.error || "Open the admin page through the Node server to sign in.");
      }
      adminLoginForm.reset();
      showApp();
    } catch (error) {
      loginError.textContent = error.message;
    } finally {
      adminSubmit.disabled = false;
    }
  });
  $("[data-password-toggle]").addEventListener("click", (event) => {
    const input = event.currentTarget.previousElementSibling;
    input.type = input.type === "password" ? "text" : "password";
    event.currentTarget.querySelector("i").className =
      input.type === "password"
        ? "fa-regular fa-eye"
        : "fa-regular fa-eye-slash";
  });
  $("#signOut").addEventListener("click", async (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    try {
      const response = await adminRequest("logout", {});
      if (!response.ok) throw new Error();
      showLogin();
    } catch {
      toast("Sign-out failed. Please try again.");
    } finally {
      button.disabled = false;
    }
  });
  $("#adminMenu").addEventListener("click", () =>
    $("#sidebar").classList.toggle("is-open"),
  );

  document.addEventListener("click", (event) => {
    const navigation = event.target.closest("[data-view]");
    if (navigation) navigate(navigation.dataset.view);
    const shortcut = event.target.closest("[data-view-shortcut]");
    if (shortcut) navigate(shortcut.dataset.viewShortcut);
    if (event.target.closest("[data-new-product]")) openProduct();
    const productButton = event.target.closest("[data-product-menu]");
    if (productButton)
      openProduct(data.getProduct(productButton.dataset.productMenu));
    const orderButton = event.target.closest("[data-order-detail]");
    if (orderButton) openOrder(orderButton.dataset.orderDetail);
    const quoteButton = event.target.closest("[data-quote-detail]");
    if (quoteButton) openQuote(quoteButton.dataset.quoteDetail);
    if (event.target.closest("[data-close-dialog]") && !$("#productDialog").hasAttribute("aria-busy"))
      $("#productDialog").close();
    if (event.target.closest("[data-close-detail]")) $("#detailDialog").close();
  });

  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      $("#globalSearch").focus();
    }
    const quoteCard = event.target.closest?.("[data-quote-detail]");
    if (quoteCard && ["Enter", " "].includes(event.key)) {
      event.preventDefault();
      openQuote(quoteCard.dataset.quoteDetail);
    }
  });

  $$("[data-table-search]").forEach((input) =>
    input.addEventListener("input", () => {
      state.search[input.dataset.tableSearch] = input.value.trim();
      if (input.dataset.tableSearch === "products") renderProducts();
      if (input.dataset.tableSearch === "orders") renderOrders();
      if (input.dataset.tableSearch === "customers") renderCustomers();
    }),
  );
  $$("[data-status-filter]").forEach((select) =>
    select.addEventListener("change", () => {
      state.status[select.dataset.statusFilter] = select.value;
      if (select.dataset.statusFilter === "products") renderProducts();
      if (select.dataset.statusFilter === "orders") renderOrders();
    }),
  );

  $("#globalSearch").addEventListener("input", (event) => {
    const query = event.target.value.trim();
    if (!query) return;
    if (
      state.view === "products" ||
      state.view === "orders" ||
      state.view === "customers"
    ) {
      state.search[state.view] = query;
      const input = $(`[data-table-search="${state.view}"]`);
      if (input) input.value = query;
      if (state.view === "products") renderProducts();
      if (state.view === "orders") renderOrders();
      if (state.view === "customers") renderCustomers();
    }
  });

  const productForm = $("#productForm");
  const imagePath = productForm.elements.namedItem("image");
  imagePath.closest("label").insertAdjacentHTML("afterend", `
    <label class="field-span-2">Upload product image
      <input id="productImageFile" type="file" accept="image/jpeg,image/png,image/webp,image/gif">
      <small>Up to 8 MB. Images are compressed automatically on save.</small>
    </label>
    <p id="productImageStatus" class="field-span-2 form-error" role="status"></p>
  `);
  const imageFile = $("#productImageFile");
  const imageStatus = $("#productImageStatus");
  const productDialog = $("#productDialog");
  productDialog.addEventListener("close", () => { imageStatus.textContent = ""; });
  productDialog.addEventListener("cancel", (event) => {
    if (productDialog.hasAttribute("aria-busy")) event.preventDefault();
  });

  productForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = productForm.querySelector('[type="submit"]');
    if (button.disabled) return;
    const file = imageFile.files[0];
    imagePath.required = !file;
    if (!productForm.reportValidity()) return;
    if (!file) return saveProduct(productForm);
    button.disabled = true;
    productDialog.setAttribute("aria-busy", "true");
    imageStatus.textContent = "Compressing and uploading image…";
    try {
      const body = new FormData();
      body.set("image", file);
      const id = productForm.elements.namedItem("id").value;
      if (id) body.set("productId", id);
      const response = await fetch("/api/admin/images", { method: "POST", body });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.url) throw new Error(result.error || "The image could not be uploaded.");
      imagePath.value = result.url;
      saveProduct(productForm);
      toast(result.attached ? "Compressed image updated in the storefront." : "Compressed image saved to the local product.");
    } catch (error) {
      imageStatus.textContent = error.message;
    } finally {
      productDialog.removeAttribute("aria-busy");
      button.disabled = false;
    }
  });
  $("#detailDialog").addEventListener("change", (event) => {
    if (event.target.matches("[data-order-status]")) {
      data.updateOrderStatus(
        event.target.dataset.orderStatus,
        event.target.value,
      );
      renderOrders();
      renderDashboard();
      renderNavCounts();
      toast("Order status updated.");
    }
    if (event.target.matches("[data-quote-status]")) {
      data.updateQuoteStatus(
        event.target.dataset.quoteStatus,
        event.target.value,
      );
      renderQuotes();
      renderDashboard();
      renderNavCounts();
      toast("Quote status updated.");
    }
  });

  $("#settingsForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    data.saveSettings({
      businessName: form.businessName.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      currency: form.currency.value,
      lowStockThreshold: Number(form.lowStockThreshold.value),
      orderNotifications: form.orderNotifications.checked,
      quoteNotifications: form.quoteNotifications.checked,
    });
    $("#settingsStatus").textContent = "Settings saved.";
    renderDashboard();
    toast("Settings saved locally.");
  });
  $("#exportBackup").addEventListener("click", () =>
    download(
      "sun-diverse-backup.json",
      JSON.stringify(data.exportAll(), null, 2),
      "application/json",
    ),
  );
  $("#importBackup").addEventListener("change", async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      data.importAll(JSON.parse(await file.text()));
      renderAll();
      toast("Backup imported successfully.");
    } catch (error) {
      toast(error.message || "Could not import this backup.");
    }
    event.target.value = "";
  });
  $("#resetData").addEventListener("click", () => {
    if (
      !confirm(
        "Reset all locally stored products, orders, quotes and settings?",
      )
    )
      return;
    data.resetData();
    location.reload();
  });
  $("#exportOrders").addEventListener("click", () =>
    download(
      "sun-diverse-orders.csv",
      csv([
        ["Order", "Date", "Customer", "Email", "Total", "Status"],
        ...data
          .getOrders()
          .map((order) => [
            order.id,
            order.createdAt,
            order.customer.name,
            order.customer.email,
            order.total,
            order.status,
          ]),
      ]),
      "text/csv",
    ),
  );
  $("#exportQuotes").addEventListener("click", () =>
    download(
      "sun-diverse-quotes.csv",
      csv([
        ["Quote", "Date", "Customer", "Email", "Location", "Project", "Status"],
        ...data
          .getQuotes()
          .map((quote) => [
            quote.id,
            quote.createdAt,
            quote.customer.name,
            quote.customer.email,
            quote.location,
            quote.project,
            quote.status,
          ]),
      ]),
      "text/csv",
    ),
  );
  $("#notificationButton").addEventListener("click", () =>
    toast(
      `${data.getOrders().filter((order) => order.status === "new").length} new orders · ${data.getQuotes().filter((quote) => quote.status === "new").length} new quote requests`,
    ),
  );

  window.addEventListener("sun-data-change", renderNavCounts);
  adminSubmit.disabled = true;
  adminRequest("session")
    .then((response) => response.ok ? response.json() : null)
    .then((result) => { if (result?.account?.role === "admin") showApp(); })
    .catch(() => {})
    .finally(() => { adminSubmit.disabled = false; });
})();
