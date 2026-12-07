/* Sun Diverse redesign: navigation, catalogue filter drawer, sort and quote form. */
(() => {
  const menuToggle = document.getElementById('menuToggle');
  const primaryNav = document.getElementById('primaryNav');

  if (menuToggle && primaryNav) {
    const setOpen = (open) => {
      primaryNav.classList.toggle('open', open);
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    };
    menuToggle.addEventListener('click', () => setOpen(!primaryNav.classList.contains('open')));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && primaryNav.classList.contains('open')) {
        setOpen(false);
        menuToggle.focus();
      }
    });
  }

  const filters = document.getElementById('filters');
  const filterOpen = document.querySelector('[data-filter-open]');
  const filterClose = document.querySelector('[data-filter-close]');
  if (filters && filterOpen) {
    const setFilters = (open) => {
      filters.classList.toggle('open', open);
      document.body.classList.toggle('filters-open', open);
      filterOpen.setAttribute('aria-expanded', String(open));
      if (open && filterClose) filterClose.focus();
      if (!open) filterOpen.focus();
    };
    filterOpen.addEventListener('click', () => setFilters(true));
    if (filterClose) filterClose.addEventListener('click', () => setFilters(false));
    filters.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') setFilters(false);
    });
  }

  // Sort submits on change (WooCommerce's script does the same; this covers pages without it).
  const sort = document.getElementById('sortProducts');
  if (sort && !window.jQuery) sort.addEventListener('change', () => sort.form.submit());

  // Projects page category filter (from the design's site.js).
  const projectFilters = document.querySelector('.project-filters');
  const projectCards = document.querySelectorAll('[data-project-category]');
  const projectCount = document.getElementById('project-count');
  if (projectFilters && projectCards.length) {
    projectFilters.hidden = false;
    projectFilters.addEventListener('click', (event) => {
      const button = event.target.closest('[data-project-filter]');
      if (!button) return;
      const category = button.dataset.projectFilter;
      let visible = 0;
      projectCards.forEach((card) => {
        card.hidden = category !== 'all' && card.dataset.projectCategory !== category;
        if (!card.hidden) visible += 1;
      });
      projectFilters.querySelectorAll('button').forEach((filter) => {
        filter.setAttribute('aria-pressed', String(filter === button));
      });
      if (projectCount) {
        projectCount.textContent = category === 'all'
          ? `Showing all ${visible} projects`
          : `Showing ${visible} projects · ${button.textContent}`;
      }
    });
  }

  // Product: gallery thumbs and click-to-zoom (from product.html).
  const gallery = document.getElementById('galleryMain');
  if (gallery) {
    gallery.addEventListener('click', () => gallery.classList.toggle('zoomed'));
    document.querySelectorAll('.gallery-thumb').forEach((thumb) => {
      thumb.addEventListener('click', () => {
        const img = gallery.querySelector('img');
        if (img) { img.src = thumb.dataset.image; img.removeAttribute('srcset'); }
        document.querySelectorAll('.gallery-thumb').forEach((t) => t.setAttribute('aria-current', String(t === thumb)));
      });
    });
  }

  // Product and cart: wrap WooCommerce's quantity input in the design's − / + control.
  let cartTimer;
  const wrapQuantities = () => document.querySelectorAll('.sdg-add-to-cart .quantity, .woocommerce-cart-form .quantity').forEach((wrap) => {
    const input = wrap.querySelector('input.qty');
    if (!input || input.type === 'hidden' || wrap.querySelector('.qty-control')) return;
    const control = document.createElement('div');
    control.className = 'qty-control';
    const minus = document.createElement('button');
    const plus = document.createElement('button');
    minus.type = plus.type = 'button';
    minus.textContent = '−';
    plus.textContent = '+';
    minus.setAttribute('aria-label', 'Decrease quantity');
    plus.setAttribute('aria-label', 'Increase quantity');
    input.replaceWith(control);
    control.append(minus, input, plus);
    const min = Number(input.min) || 1;
    const max = Number(input.max) || 999;
    const sync = () => {
      const v = Math.min(max, Math.max(min, Number(input.value) || min));
      minus.disabled = v <= min;
      plus.disabled = v >= max;
    };
    const step = (d) => {
      input.value = String(Math.min(max, Math.max(min, (Number(input.value) || min) + d)));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      sync();
    };
    minus.addEventListener('click', () => step(-1));
    plus.addEventListener('click', () => step(1));
    input.addEventListener('input', sync);
    sync();
    // Cart: apply a changed quantity without a separate "Update cart" click.
    const cartForm = input.closest('.woocommerce-cart-form');
    if (cartForm) {
      input.addEventListener('change', () => {
        clearTimeout(cartTimer);
        cartTimer = setTimeout(() => {
          const update = cartForm.querySelector('[name="update_cart"]');
          if (update) { update.disabled = false; update.click(); }
        }, 700);
      });
    }
  });
  wrapQuantities();
  // WooCommerce's cart.js swaps the cart form after an AJAX update.
  if (window.jQuery) window.jQuery(document.body).on('updated_wc_div updated_cart_totals', wrapQuantities);

  // Sign in: show / hide the password.
  document.querySelectorAll('.password-toggle[aria-controls]').forEach((toggle) => {
    const input = document.getElementById(toggle.getAttribute('aria-controls'));
    if (!input) return;
    toggle.addEventListener('click', () => {
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      toggle.setAttribute('aria-pressed', String(show));
      toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
  });

  const quoteForm = document.getElementById('quoteForm');
  if (quoteForm) {
    quoteForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!quoteForm.reportValidity()) return;

      const data = new FormData(quoteForm);
      const subject = `Website quote enquiry - ${data.get('service')}`;
      const body = [
        `Name: ${data.get('name')}`,
        `Phone: ${data.get('phone')}`,
        `Email: ${data.get('email')}`,
        `Service: ${data.get('service')}`,
        '',
        'Project details:',
        data.get('message') || 'Not provided',
      ].join('\n');

      const status = document.getElementById('formStatus');
      if (status) {
        status.textContent =
          'Opening your email application with the prepared quote enquiry. Please send the email to complete your request.';
      }
      window.location.href = `mailto:info@sundiversegroup.co.za?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }
})();
