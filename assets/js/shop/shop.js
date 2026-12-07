(() => {
  'use strict';
  const { config } = window.SUN_SHOP;
  let products = window.SunDiverseData?.catalogue() || window.SUN_SHOP.products;
  const money = (value) => new Intl.NumberFormat('en-ZA', { style: 'currency', currency: config.currency, maximumFractionDigits: 0 }).format(value);
  const escapeHtml = (value = '') => String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[char]);
  const getProduct = (slugOrId) => products.find((p) => p.slug === slugOrId || p.id === slugOrId);
  const safeCart = () => { try { return JSON.parse(localStorage.getItem(config.storageKey)) || []; } catch { return []; } };
  let cart = safeCart();
  let renderCheckoutCart = () => {};
  const saveCart = () => {
    localStorage.setItem(config.storageKey, JSON.stringify(cart));
    renderCart();
    renderCheckoutCart();
  };
  const cartKey = (item) => `${item.productId}:${item.color}:${item.size}`;
  const subtotal = () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const toast = (message) => {
    let el = document.querySelector('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); }
    el.textContent = message; el.classList.add('show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 2400);
  };

  function addToCart(product, color, size, quantity) {
    if (!product || product.pricingMode !== 'retail') return;
    const sizeData = product.availableSizes.find((s) => s.value === size) || product.availableSizes[0];
    const item = { productId: product.id, color, size: sizeData.value, quantity: Math.max(1, Number(quantity) || 1), price: sizeData.price || product.retailPrice };
    const existing = cart.find((line) => cartKey(line) === cartKey(item));
    if (existing) existing.quantity += item.quantity; else cart.push(item);
    saveCart(); toast(`${product.name} added to cart.`); openCart();
  }

  function cartMarkup() {
    if (!cart.length) return `<div class="cart-empty"><i class="fa-solid fa-basket-shopping" aria-hidden="true"></i><strong>Your cart is ready when you are.</strong><p>Explore our standard colours and available products.</p><a class="btn btn-maroon" href="shop.html">Explore products</a></div>`;
    return cart.map((item) => {
      const product = getProduct(item.productId);
      if (!product) return `<article class="cart-line" data-cart-key="${escapeHtml(cartKey(item))}"><p>This product is no longer available.</p><button type="button" class="remove-line" data-cart-action="remove">Remove</button></article>`;
      const color = product.availableColors.find((c) => c.value === item.color)?.name || item.color;
      const size = product.availableSizes.find((s) => s.value === item.size)?.label || item.size;
      return `<article class="cart-line" data-cart-key="${escapeHtml(cartKey(item))}"><div class="cart-line-image"><img src="${product.images[0]}" alt=""></div><div class="cart-line-details"><h3>${escapeHtml(product.name)}</h3><p>${escapeHtml(color)} · ${escapeHtml(size)}</p><div class="qty-control"><button type="button" data-cart-action="minus" aria-label="Decrease quantity" ${item.quantity <= 1 ? 'disabled' : ''}>−</button><input type="number" min="1" max="999" step="1" value="${item.quantity}" inputmode="numeric" aria-label="Quantity"><button type="button" data-cart-action="plus" aria-label="Increase quantity">+</button></div></div><div class="cart-line-total"><strong>${money(item.price * item.quantity)}</strong><button type="button" class="remove-line" data-cart-action="remove" aria-label="Remove ${escapeHtml(product.name)}"><i class="fa-solid fa-trash-can"></i></button></div></article>`;
    }).join('');
  }

  function ensureCart() {
    if (document.querySelector('.cart-overlay')) return;
    document.body.insertAdjacentHTML('beforeend', `<div class="cart-overlay" id="cartOverlay" aria-hidden="true"><aside class="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cartTitle"><div class="cart-head"><h2 id="cartTitle">Your cart</h2><button class="icon-button" data-close-cart aria-label="Close cart"><i class="fa-solid fa-xmark"></i></button></div><div class="cart-lines"></div><div class="cart-foot"></div></aside></div>`);
    const overlay = document.getElementById('cartOverlay');
    overlay.addEventListener('click', (event) => { if (event.target === overlay || event.target.closest('[data-close-cart]')) closeCart(); });
    overlay.addEventListener('click', (event) => {
      const button = event.target.closest('[data-cart-action]'); if (!button) return;
      event.preventDefault();
      const line = button.closest('[data-cart-key]'); const item = cart.find((entry) => cartKey(entry) === line?.dataset.cartKey); if (!item) return;
      if (button.dataset.cartAction === 'plus') item.quantity = Math.min(999, item.quantity + 1);
      if (button.dataset.cartAction === 'minus') item.quantity = Math.max(1, item.quantity - 1);
      if (button.dataset.cartAction === 'remove') cart = cart.filter((entry) => entry !== item);
      saveCart();
    });
    overlay.addEventListener('change', (event) => {
      if (!event.target.matches('.qty-control input')) return;
      const item = cart.find((entry) => cartKey(entry) === event.target.closest('[data-cart-key]')?.dataset.cartKey);
      if (item) { item.quantity = Math.min(999, Math.max(1, parseInt(event.target.value, 10) || 1)); saveCart(); }
    });
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeCart(); });
  }
  function renderCart() {
    ensureCart();
    document.querySelectorAll('.cart-count').forEach((node) => { node.textContent = cart.reduce((n, item) => n + item.quantity, 0); node.hidden = !cart.length; });
    document.querySelector('.cart-lines').innerHTML = cartMarkup();
    document.querySelector('.cart-foot').innerHTML = cart.length ? `<div class="cart-subtotal"><span>Subtotal</span><strong>${money(subtotal())}</strong></div><a class="btn btn-maroon" href="checkout.html">Proceed to checkout <i class="fa-solid fa-arrow-right"></i></a><small>Delivery charges are confirmed before payment.</small>` : '';
  }
  function openCart() { ensureCart(); const overlay = document.getElementById('cartOverlay'); overlay.classList.add('open'); overlay.setAttribute('aria-hidden', 'false'); document.body.classList.add('drawer-open'); overlay.querySelector('[data-close-cart]').focus(); }
  function closeCart() { const overlay = document.getElementById('cartOverlay'); if (!overlay) return; overlay.classList.remove('open'); overlay.setAttribute('aria-hidden', 'true'); document.body.classList.remove('drawer-open'); }
  document.addEventListener('click', (event) => { if (event.target.closest('.cart-link')) { event.preventDefault(); openCart(); } });

  function card(product) {
    const price = product.retailPrice ? `<span class="price">${money(product.retailPrice)}</span><span class="price-note">VAT included</span>` : `<span class="price">Project priced</span><span class="price-note">Prepared to your requirements</span>`;
    return `<article class="shop-card"><a class="shop-card-media" href="product.html?product=${encodeURIComponent(product.slug)}"><img loading="lazy" src="${product.images[0]}" alt="${escapeHtml(product.name)}"><span class="product-badge">${product.pricingMode === 'retail' ? 'Buy online' : 'Quote only'}</span></a><div class="shop-card-copy"><span class="shop-card-kicker">${escapeHtml(product.category)}</span><h3><a href="product.html?product=${encodeURIComponent(product.slug)}">${escapeHtml(product.name)}</a></h3><p class="shop-card-desc">${escapeHtml(product.description)}</p><ul class="benefits">${product.features.slice(0, 3).map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul><div class="swatch-row" aria-label="Available colours">${product.availableColors.map((c) => `<span class="mini-swatch" style="background:${c.hex}" title="${escapeHtml(c.name)}"></span>`).join('')}</div><div class="card-bottom"><div>${price}</div><a class="card-action" href="${product.pricingMode === 'retail' ? `product.html?product=${encodeURIComponent(product.slug)}` : `quote.html?product=${encodeURIComponent(product.id)}`}">${product.pricingMode === 'retail' ? 'View product' : 'Request quote'} →</a></div></div></article>`;
  }

  function initShop() {
    const grid = document.getElementById('shopGrid'); if (!grid) return;
    const state = { search: new URLSearchParams(location.search).get('q') || '', category: [], environment: [], coating: [], availability: [], purchase: [], sort: 'name' };
    const search = document.getElementById('catalogueSearch'); search.value = state.search;
    for (const [filter, field] of [['category', 'category'], ['coating', 'coatingType']]) {
      const group = document.querySelector(`[data-filter="${filter}"]`)?.closest('.filter-group');
      if (!group) continue;
      group.querySelectorAll('.filter-option').forEach((option) => option.remove());
      const values = [...new Set(products.map((product) => product[field]).filter(Boolean))].sort();
      group.insertAdjacentHTML('beforeend', values.map((value) =>
        `<label class="filter-option"><input type="checkbox" data-filter="${filter}" value="${escapeHtml(value)}"> ${escapeHtml(value)}</label>`
      ).join(''));
    }
    function filtered() {
      let result = products.filter((p) => {
        const haystack = `${p.name} ${p.brand} ${p.category} ${p.description} ${p.features.join(' ')}`.toLowerCase();
        return (!state.search || haystack.includes(state.search.toLowerCase())) &&
          (!state.category.length || state.category.includes(p.category)) &&
          (!state.environment.length || state.environment.some((v) => p.environments.includes(v))) &&
          (!state.coating.length || state.coating.includes(p.coatingType)) &&
          (!state.availability.length || state.availability.some((v) => v === 'Custom' ? p.customColorAvailable : p.availableColors.length)) &&
          (!state.purchase.length || state.purchase.includes(p.pricingMode));
      });
      result.sort((a, b) => state.sort === 'price-low' ? (a.retailPrice ?? Infinity) - (b.retailPrice ?? Infinity) : state.sort === 'price-high' ? (b.retailPrice ?? -1) - (a.retailPrice ?? -1) : a.name.localeCompare(b.name));
      return result;
    }
    function render() {
      const result = filtered();
      grid.innerHTML = result.length ? result.map(card).join('') : `<div class="empty-results"><h3>No coatings match those filters.</h3><p>Clear your filters or request help with a project specification.</p><button class="btn btn-maroon" data-clear-filters>Clear filters</button></div>`;
      document.getElementById('resultCount').textContent = `${result.length} product${result.length === 1 ? '' : 's'}`;
      const active = Object.entries(state).filter(([key, value]) => Array.isArray(value) && value.length).flatMap(([key, values]) => values.map((v) => `<button class="filter-chip" data-remove-filter="${key}" data-value="${escapeHtml(v)}">${escapeHtml(v)} ×</button>`));
      document.getElementById('activeFilters').innerHTML = active.join('');
    }
    search.addEventListener('input', () => { state.search = search.value.trim(); render(); });
    document.getElementById('sortProducts').addEventListener('change', (e) => { state.sort = e.target.value; render(); });
    document.getElementById('filters').addEventListener('change', (event) => { const { filter, value } = event.target.dataset; if (!filter) return; state[filter] = [...document.querySelectorAll(`[data-filter="${filter}"]:checked`)].map((i) => i.value); render(); });
    document.addEventListener('click', (event) => {
      if (event.target.closest('[data-clear-filters]')) { Object.keys(state).forEach((key) => { if (Array.isArray(state[key])) state[key] = []; }); state.search = ''; search.value = ''; document.querySelectorAll('[data-filter]').forEach((i) => { i.checked = false; }); render(); }
      const chip = event.target.closest('[data-remove-filter]'); if (chip) { state[chip.dataset.removeFilter] = state[chip.dataset.removeFilter].filter((v) => v !== chip.dataset.value); document.querySelector(`[data-filter="${chip.dataset.removeFilter}"][value="${CSS.escape(chip.dataset.value)}"]`).checked = false; render(); }
      if (event.target.closest('[data-filter-open]')) document.getElementById('filters').classList.add('open');
      if (event.target.closest('[data-filter-close]')) document.getElementById('filters').classList.remove('open');
    });
    render();
  }

  function initProduct() {
    const root = document.getElementById('productDetail'); if (!root) return;
    const requested = new URLSearchParams(location.search).get('product');
    const product = requested ? getProduct(requested) : products[0];
    if (!product) {
      root.innerHTML = '<div class="empty-results"><h1>Product unavailable</h1><a href="shop.html">Browse the shop</a></div>';
      return;
    }
    document.title = `${product.name} | Enduraplast`;
    let selectedColor = product.availableColors[0].value, selectedSize = product.availableSizes[0].value, quantity = 1;
    const quoteUrl = () => `quote.html?product=${encodeURIComponent(product.id)}&color=${encodeURIComponent(selectedColor)}&size=${encodeURIComponent(selectedSize)}&quantity=${quantity}`;
    root.innerHTML = `<div class="breadcrumbs"><a href="shop.html">Shop</a> / ${escapeHtml(product.category)} / ${escapeHtml(product.name)}</div><div class="detail-main"><section><div class="gallery-main" id="galleryMain" title="Click to zoom"><img id="mainProductImage" src="${product.images[0]}" alt="${escapeHtml(product.name)}"></div><div class="gallery-thumbs">${product.images.map((img, i) => `<button class="gallery-thumb" data-image="${img}" aria-current="${i === 0}" aria-label="View image ${i + 1}"><img src="${img}" alt=""></button>`).join('')}</div></section><section class="detail-info"><span class="detail-brand">${escapeHtml(product.brand)} · ${escapeHtml(product.category)}</span><h1>${escapeHtml(product.name)}</h1><p class="detail-lead">${escapeHtml(product.description)}</p><ul class="detail-benefits">${product.features.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul><div class="selector"><div class="selector-head"><strong>Colour</strong><span id="selectedColour">${escapeHtml(product.availableColors[0].name)}</span></div><div class="colour-options">${product.availableColors.map((c, i) => `<button class="colour-option" style="background:${c.hex}" data-colour="${c.value}" data-image="${c.image || product.images[0]}" aria-label="${escapeHtml(c.name)}" aria-pressed="${i === 0}"></button>`).join('')}</div><button class="custom-colour-link" id="customColour">Can’t find your colour? Request a custom colour.</button></div><div class="selector"><div class="selector-head"><strong>Package size</strong><span>Choose a format</span></div><div class="size-options">${product.availableSizes.map((s, i) => `<button class="size-option" data-size="${s.value}" aria-pressed="${i === 0}">${escapeHtml(s.label)}</button>`).join('')}</div></div><div class="detail-price">${product.retailPrice ? `<strong id="detailTotal">${money(product.retailPrice)}</strong><small>VAT included · delivery excluded</small>` : `<strong>Prepared by quotation</strong><small>Pricing depends on project specification and quantity.</small>`}</div><div class="purchase-row"><div class="qty-control"><button id="qtyMinus" aria-label="Decrease quantity">−</button><input id="productQty" value="1" inputmode="numeric" aria-label="Quantity"><button id="qtyPlus" aria-label="Increase quantity">+</button></div><button class="btn btn-maroon" id="primaryPurchase">${product.pricingMode === 'retail' ? 'Add to cart' : 'Request a quote'}</button></div><a class="btn secondary-action" id="bulkQuote" href="${quoteUrl()}">Request bulk / project quote</a></section></div><div class="detail-lower spec-layout"><section><p class="section-kicker">PRODUCT INFORMATION</p><div class="accordion"><div class="accordion-item"><button class="accordion-trigger" aria-expanded="true">Product overview <span>−</span></button><div class="accordion-panel"><p>${escapeHtml(product.description)}</p><dl class="spec-list">${Object.entries(product.specifications).map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join('')}</dl></div></div><div class="accordion-item"><button class="accordion-trigger" aria-expanded="false">Recommended applications <span>+</span></button><div class="accordion-panel" hidden><p>${escapeHtml(product.applications.join(', '))}.</p></div></div><div class="accordion-item"><button class="accordion-trigger" aria-expanded="false">Surface preparation & application <span>+</span></button><div class="accordion-panel" hidden><p>Technical preparation and application guidance must be confirmed with Sun Diverse for the specific substrate and project conditions.</p></div></div><div class="accordion-item"><button class="accordion-trigger" aria-expanded="false">Coverage information <span>+</span></button><div class="accordion-panel" hidden><p>${product.coverage ? escapeHtml(product.coverage.display) + '. Actual spread depends on substrate and surface texture.' : 'Verified coverage information is not yet available for this product. Contact the technical team for an estimate.'}</p></div></div></div></section><section class="calculator"><p class="section-kicker">PROJECT PLANNING</p><h2>Coverage calculator</h2>${product.coverage ? `<p>Estimate buckets using the conservative verified spread rate of ${product.coverage.min} m² per bucket.</p><div class="calculator-grid"><div class="field"><label for="calcWidth">Width (m)</label><input id="calcWidth" type="number" min="0.1" step="0.1" value="4"></div><div class="field"><label for="calcHeight">Height (m)</label><input id="calcHeight" type="number" min="0.1" step="0.1" value="2.5"></div><div class="field"><label for="calcSurfaces">Surfaces</label><input id="calcSurfaces" type="number" min="1" step="1" value="1"></div><div class="field"><label for="calcCoats">Coats</label><input id="calcCoats" type="number" min="1" step="1" value="1"></div></div><div class="calc-result" id="calcResult"></div>` : `<div class="form-note">A calculator is unavailable because verified coverage has not been configured for this product.</div>`}</section></div>`;
    const productQty = root.querySelector('#productQty');
    const productMinus = root.querySelector('#qtyMinus');
    const productPlus = root.querySelector('#qtyPlus');
    [productMinus, productPlus].forEach((button) => { button.type = 'button'; });
    Object.assign(productQty, { type: 'number', min: '1', max: '999', step: '1', autocomplete: 'off' });
    const updatePrice = () => { const size = product.availableSizes.find((s) => s.value === selectedSize); const total = root.querySelector('#detailTotal'); if (total) total.textContent = money((size.price || product.retailPrice) * quantity); root.querySelector('#bulkQuote').href = quoteUrl(); productMinus.disabled = quantity <= 1; productPlus.disabled = quantity >= 999; };
    root.addEventListener('click', (event) => {
      const thumb = event.target.closest('[data-image].gallery-thumb'); if (thumb) { root.querySelector('#mainProductImage').src = thumb.dataset.image; root.querySelectorAll('.gallery-thumb').forEach((t) => t.setAttribute('aria-current', String(t === thumb))); }
      if (event.target.closest('#galleryMain')) root.querySelector('#galleryMain').classList.toggle('zoomed');
      const colour = event.target.closest('[data-colour]'); if (colour) { selectedColor = colour.dataset.colour; root.querySelectorAll('[data-colour]').forEach((b) => b.setAttribute('aria-pressed', String(b === colour))); const data = product.availableColors.find((c) => c.value === selectedColor); root.querySelector('#selectedColour').textContent = data.name; root.querySelector('#mainProductImage').src = colour.dataset.image; updatePrice(); }
      const size = event.target.closest('[data-size]'); if (size) { selectedSize = size.dataset.size; root.querySelectorAll('[data-size]').forEach((b) => b.setAttribute('aria-pressed', String(b === size))); updatePrice(); }
      if (event.target.closest('#qtyMinus')) { quantity = Math.max(1, quantity - 1); root.querySelector('#productQty').value = quantity; updatePrice(); }
      if (event.target.closest('#qtyPlus')) { quantity = Math.min(999, quantity + 1); root.querySelector('#productQty').value = quantity; updatePrice(); }
      if (event.target.closest('#customColour')) location.href = `${quoteUrl()}&custom=1`;
      if (event.target.closest('#primaryPurchase')) { if (product.pricingMode === 'retail') addToCart(product, selectedColor, selectedSize, quantity); else location.href = quoteUrl(); }
      const trigger = event.target.closest('.accordion-trigger'); if (trigger) { const panel = trigger.nextElementSibling; const open = trigger.getAttribute('aria-expanded') === 'true'; trigger.setAttribute('aria-expanded', String(!open)); trigger.querySelector('span').textContent = open ? '+' : '−'; panel.hidden = open; }
    });
    const commitProductQuantity = (event) => { quantity = Math.min(999, Math.max(1, parseInt(event.target.value, 10) || 1)); event.target.value = quantity; updatePrice(); };
    productQty.addEventListener('change', commitProductQuantity);
    productQty.addEventListener('keydown', (event) => { if (event.key === 'Enter') { event.preventDefault(); commitProductQuantity(event); productQty.blur(); } });
    updatePrice();
    if (product.coverage) { const calculate = () => { const vals = ['calcWidth','calcHeight','calcSurfaces','calcCoats'].map((id) => Math.max(.1, Number(root.querySelector(`#${id}`).value) || 1)); const area = vals.reduce((a,b) => a*b,1); root.querySelector('#calcResult').innerHTML = `<strong>${area.toFixed(1)} m² estimated area</strong><br>${Math.ceil(area / product.coverage.min)} bucket${Math.ceil(area / product.coverage.min) === 1 ? '' : 's'} estimated, using ${product.coverage.min} m² coverage per bucket.`; }; root.querySelectorAll('.calculator input').forEach((i) => i.addEventListener('input', calculate)); calculate(); }
  }

  function validateForm(form) {
    let valid = true; form.querySelectorAll('[required]').forEach((input) => { const error = input.closest('.field')?.querySelector('.field-error'); const ok = input.checkValidity(); if (error) error.textContent = ok ? '' : (input.validity.typeMismatch ? 'Enter a valid value.' : 'This field is required.'); if (!ok) valid = false; }); return valid;
  }
  function initQuote() {
    const form = document.getElementById('projectQuoteForm'); if (!form) return;
    const params = new URLSearchParams(location.search); const selected = getProduct(params.get('product')) || products[0];
    if (!selected) {
      form.innerHTML = '<p>No products are available for quotation. <a href="contact.html">Contact us about your project</a>.</p>';
      return;
    }
    const list = document.getElementById('quoteProducts'); let rows = [{ product: selected.id, quantity: Math.max(1, Number(params.get('quantity')) || 1) }];
    const renderRows = () => { list.innerHTML = rows.map((r, i) => `<div class="quote-product-row" data-row="${i}"><select class="select-control" aria-label="Product">${products.map((p) => `<option value="${p.id}" ${p.id === r.product ? 'selected' : ''}>${escapeHtml(p.name)}</option>`).join('')}</select><input class="select-control" type="number" min="1" value="${r.quantity}" aria-label="Estimated quantity"><button class="icon-button" type="button" data-remove-row aria-label="Remove product" ${rows.length === 1 ? 'disabled' : ''}><i class="fa-solid fa-trash-can"></i></button></div>`).join(''); };
    renderRows();
    document.getElementById('addQuoteProduct').addEventListener('click', () => { rows.push({ product: products[0].id, quantity: 1 }); renderRows(); });
    list.addEventListener('click', (e) => { const row = e.target.closest('[data-row]'); if (e.target.closest('[data-remove-row]') && rows.length > 1) { rows.splice(Number(row.dataset.row), 1); renderRows(); } });
    form.addEventListener('submit', async (event) => {
      event.preventDefault(); if (!validateForm(form)) { form.querySelector(':invalid')?.focus(); return; }
      rows = [...list.querySelectorAll('[data-row]')].map((row) => ({ product: row.querySelector('select').value, quantity: Math.max(1, Number(row.querySelector('input').value) || 1) }));
      const formData = new FormData(form);
      const submitButton = form.querySelector('[type="submit"]');
      submitButton.disabled = true; submitButton.textContent = 'Sending request…';
      let quote;
      try {
        const response = await fetch('/api/quotes', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify({
          customer: { name: formData.get('name'), company: formData.get('company'), email: formData.get('email'), phone: formData.get('phone'), type: formData.get('customerType') },
          location: formData.get('location'), products: rows.map((row) => ({ productId: row.product, quantity: row.quantity })),
          colour: formData.get('colour'), size: formData.get('size'), project: formData.get('project'), requirements: formData.get('requirements'),
        }) });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || 'The request could not be sent.');
        quote = result;
      } catch (error) {
        toast(error.message); submitButton.disabled = false; submitButton.textContent = 'Send quotation request →'; return;
      }
      submitButton.textContent = 'Request sent';
      const summary = ['ENDURAPLAST — QUOTATION REQUEST', `Reference: ${quote.id}`, '', `Customer: ${formData.get('name')}`, `Company: ${formData.get('company') || 'Not supplied'}`, `Email: ${formData.get('email')}`, `Contact: ${formData.get('phone')}`, `Customer type: ${formData.get('customerType')}`, `Project location: ${formData.get('location')}`, '', 'PRODUCTS', ...rows.map((r) => `• ${getProduct(r.product).name} — estimated quantity ${r.quantity}`), `Colour: ${formData.get('colour') || 'To be confirmed'}`, `Package size: ${formData.get('size') || 'To be confirmed'}`, '', `Project: ${formData.get('project')}`, `Additional requirements: ${formData.get('requirements') || 'None supplied'}`, '', 'This request was sent securely to Sun Diverse Group.'].join('\n');
      document.getElementById('quoteSummaryText').textContent = summary; document.getElementById('quoteResult').hidden = false; document.getElementById('quoteResult').scrollIntoView({ behavior: 'smooth' });
    });
    document.getElementById('copyQuote').addEventListener('click', async () => { await navigator.clipboard.writeText(document.getElementById('quoteSummaryText').textContent); toast('Quotation summary copied.'); });
    document.getElementById('downloadQuote').addEventListener('click', () => { const blob = new Blob([document.getElementById('quoteSummaryText').textContent], { type: 'text/plain' }); const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'sun-diverse-quote-request.txt'; link.click(); URL.revokeObjectURL(link.href); });
    if (params.get('custom')) document.querySelector('[name="colour"]').value = 'Custom colour — describe below';
    if (params.get('color')) document.querySelector('[name="colour"]').value = selected.availableColors.find((c) => c.value === params.get('color'))?.name || params.get('color');
    if (params.get('size')) document.querySelector('[name="size"]').value = selected.availableSizes.find((s) => s.value === params.get('size'))?.label || params.get('size');
  }

  function initCheckout() {
    const form = document.getElementById('checkoutForm'); if (!form) return;
    const returnParams = new URLSearchParams(location.search);
    const returnedOrder = returnParams.get('order');
    const paymentReturn = returnParams.get('payment');
    if (returnedOrder && ['success', 'pending', 'cancelled'].includes(paymentReturn)) {
      const heading = paymentReturn === 'cancelled' ? 'Payment cancelled' : paymentReturn === 'pending' ? 'Payment is pending' : 'Thank you — we are confirming payment';
      const detail = paymentReturn === 'cancelled'
        ? 'Your order has not been marked as paid. You can return to the shop and try again.'
        : 'Bob Pay has returned you to the store. We will update the order as soon as the secure payment notification is verified.';
      document.getElementById('checkoutMain').innerHTML = `<div class="confirmation"><i class="fa-solid ${paymentReturn === 'cancelled' ? 'fa-circle-xmark' : 'fa-circle-check'}"></i><h2>${heading}</h2><p>Order <strong>${escapeHtml(returnedOrder)}</strong>. ${detail}</p><p id="paymentStatus" role="status">Checking the latest status…</p><a class="btn btn-maroon" href="shop.html">Return to the shop</a></div>`;
      document.getElementById('checkoutAside').hidden = true;
      fetch(`/api/orders/${encodeURIComponent(returnedOrder)}/payment-status`, { headers: { accept: 'application/json' } })
        .then((response) => response.ok ? response.json() : Promise.reject(new Error('Status unavailable')))
        .then((result) => {
          document.getElementById('paymentStatus').textContent = result.paymentStatus === 'paid'
            ? (result.status === 'paid_stock_review' ? 'Payment confirmed. We need to review stock before fulfilling your order.' : 'Payment confirmed. Your order is now paid.')
            : `Current payment status: ${result.paymentStatus.replaceAll('_', ' ')}. Refresh to check again.`;
          if (result.paymentStatus !== 'paid') return;
          const key = `sun-checkout:${returnedOrder}`;
          if (sessionStorage.getItem(key) === JSON.stringify(cart.map(({ productId, color, size, quantity }) => ({ productId, color, size, quantity })))) {
            cart = [];
            saveCart();
          }
          sessionStorage.removeItem(key);
        })
        .catch(() => { document.getElementById('paymentStatus').textContent = 'We could not refresh the status. Please keep your order reference for support.'; });
      return;
    }
    if (!cart.length) { document.getElementById('checkoutMain').innerHTML = `<div class="cart-empty"><i class="fa-solid fa-basket-shopping"></i><h2>Your cart is empty</h2><a class="btn btn-maroon" href="shop.html">Continue shopping</a></div>`; document.getElementById('checkoutAside').hidden = true; return; }
    const customerStep = form.querySelector('[data-step="2"] .form-section');
    customerStep.querySelector('h2').insertAdjacentHTML('afterend',
      '<p id="checkoutAccountHint" class="form-note" aria-live="polite"><a href="login.html?next=checkout">Sign in</a> or <a href="signup.html?next=checkout">create an account</a> to use saved contact details. You can also continue as a guest.</p>');
    const edited = new Set();
    for (const name of ['name', 'email', 'phone']) {
      form.elements.namedItem(name).addEventListener('input', () => edited.add(name));
    }
    fetch('/api/auth/session', { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(5000) })
      .then((response) => response.ok ? response.json() : null)
      .then((result) => {
        const account = result?.account;
        if (!account) return;
        const details = { name: [account.firstName, account.lastName].filter(Boolean).join(' '), email: account.email, phone: account.phone };
        for (const [name, value] of Object.entries(details)) {
          const field = form.elements.namedItem(name);
          if (!edited.has(name) && !field.value && value) field.value = value;
        }
        document.getElementById('checkoutAccountHint').textContent = 'Signed in. Review your contact details and edit them for this order if needed.';
      })
      .catch(() => {});

    let step = 1;
    const button = document.getElementById('checkoutNext');
    const backButton = document.getElementById('checkoutBack');
    const cartReview = document.getElementById('checkoutCartMessage');
    cartReview.innerHTML = 'Review your quantities in the order summary. <button class="custom-colour-link cart-link" type="button">Edit cart</button>';
    renderCheckoutCart = () => {
      document.getElementById('checkoutSummary').innerHTML = cart.map((item) =>
        `<div class="summary-line"><span>${escapeHtml(getProduct(item.productId)?.name || 'Unavailable product')} × ${item.quantity}</span><strong>${money(item.price * item.quantity)}</strong></div>`
      ).join('') + `<div class="summary-line"><span>Delivery</span><strong>Not calculated</strong></div><div class="summary-total"><span>Subtotal</span><span>${money(subtotal())}</span></div>`;
      if (!cart.length) step = 1;
      button.disabled = !cart.length || cart.some((item) => !getProduct(item.productId));
      if (!cart.length) showStep();
    };
    const showStep = () => { document.querySelectorAll('.checkout-step').forEach((el) => { el.hidden = Number(el.dataset.step) !== step; }); document.querySelectorAll('.step').forEach((el, i) => el.classList.toggle('active', i < step)); document.getElementById('checkoutBack').hidden = step === 1 || step === 4; document.getElementById('checkoutNext').hidden = step === 4; document.getElementById('checkoutNext').textContent = step === 3 ? 'Pay securely with Bob Pay' : 'Continue'; };
    document.getElementById('checkoutNext').addEventListener('click', async () => {
      const current = document.querySelector(`.checkout-step[data-step="${step}"]`);
      if (step > 1 && step < 4 && !validateForm(current)) { current.querySelector(':invalid')?.focus(); return; }
      if (step !== 3) { step = Math.min(3, step + 1); showStep(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      const note = current.querySelector('.form-note');
      button.disabled = true; backButton.disabled = true;
      button.textContent = 'Opening Bob Pay…';
      try {
        const formData = new FormData(form);
        const items = cart.map(({ productId, color, size, quantity }) => ({ productId, color, size, quantity }));
        const response = await fetch('/api/checkout', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify({
          customer: { name: formData.get('name'), email: formData.get('email'), phone: formData.get('phone'), company: formData.get('company') },
          delivery: { street: formData.get('street'), city: formData.get('city'), province: formData.get('province'), postal: formData.get('postal'), instructions: formData.get('instructions') },
          items, reviewedTotal: Number(subtotal().toFixed(2)),
        }) });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.paymentUrl) throw new Error(result.error || 'Payment could not be started.');
        try { sessionStorage.setItem(`sun-checkout:${result.orderId}`, JSON.stringify(items)); } catch { /* Payment can proceed without cart cleanup. */ }
        location.assign(result.paymentUrl);
      } catch (error) {
        if (note) note.innerHTML = `<strong>Payment could not be started:</strong> ${escapeHtml(error.message)} Please try again.`;
        button.disabled = false; backButton.disabled = false; button.textContent = 'Pay securely with Bob Pay';
      }
    });
    document.getElementById('checkoutBack').addEventListener('click', () => { step = Math.max(1, step - 1); showStep(); });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (step < 3) button.click();
    });
    renderCheckoutCart();
    showStep();
  }

  document.querySelectorAll('.cart-link').forEach((button) => { if (!button.querySelector('.cart-count')) button.insertAdjacentHTML('beforeend', '<span class="cart-count" hidden>0</span>'); });
  async function initStorefront() {
    try {
      const response = await fetch('/api/products', { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(4000) });
      const catalogue = response.ok ? await response.json() : null;
      if (Array.isArray(catalogue)) products = catalogue;
    } catch { /* The bundled catalogue remains available for static previews. */ }
    for (const item of cart) {
      const product = getProduct(item.productId);
      const price = product?.availableSizes?.find((option) => option.value === item.size)?.price ?? product?.retailPrice;
      if (Number.isFinite(price)) item.price = price;
    }
    renderCart(); initShop(); initProduct(); initQuote(); initCheckout();
  }
  initStorefront();
})();
