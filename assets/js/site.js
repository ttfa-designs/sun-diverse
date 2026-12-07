const menuToggle = document.getElementById('menuToggle');
const primaryNav = document.getElementById('primaryNav');
if (menuToggle && primaryNav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = primaryNav.classList.toggle('open');
    const menuIcon = menuToggle.querySelector('i');

    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');

    if (menuIcon) {
      menuIcon.classList.toggle('fa-bars', !isOpen);
      menuIcon.classList.toggle('fa-xmark', isOpen);
    }
  });

  primaryNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      primaryNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');

      const menuIcon = menuToggle.querySelector('i');
      if (menuIcon) {
        menuIcon.classList.remove('fa-xmark');
        menuIcon.classList.add('fa-bars');
      }
    });
  });
}

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

const featureCards = document.querySelector('.features');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (featureCards && 'IntersectionObserver' in window && !prefersReducedMotion) {
  featureCards.classList.add('scroll-animation-ready');

  const featureObserver = new IntersectionObserver(
    ([entry]) => {
      featureCards.classList.toggle('scroll-animation-visible', entry.isIntersecting);
    },
    { threshold: 0.15 },
  );

  featureObserver.observe(featureCards);
}

const productSearch = document.querySelector('.navbar-search');
const productCards = document.querySelectorAll('.product-grid .product-card');
const productSearchStatus = document.getElementById('productSearchStatus');

if (productSearch && productCards.length && productSearchStatus) {
  const searchInput = productSearch.querySelector('input[name="q"]');
  const searchTerm = new URLSearchParams(window.location.search).get('q')?.trim() ?? '';

  if (searchInput && searchTerm) {
    searchInput.value = searchTerm;
    const normalizedTerm = searchTerm.toLocaleLowerCase();
    let matchCount = 0;

    productCards.forEach((card) => {
      const matches = card.textContent.toLocaleLowerCase().includes(normalizedTerm);
      card.hidden = !matches;
      if (matches) matchCount += 1;
    });

    productSearchStatus.hidden = false;
    productSearchStatus.textContent = matchCount
      ? `${matchCount} product${matchCount === 1 ? '' : 's'} found for “${searchTerm}”.`
      : `No products found for “${searchTerm}”. Try Gamazine, Peppermint, Cherry Red or Glamour Coat.`;
  }
}

const quoteForm = document.getElementById('quoteForm');
if (quoteForm) {
  const requestedService = new URLSearchParams(window.location.search).get('service');
  const serviceSelect = quoteForm.querySelector('[name="service"]');
  if (requestedService && serviceSelect && [...serviceSelect.options].some((option) => option.value === requestedService)) {
    serviceSelect.value = requestedService;
  }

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
    const formStatus = document.getElementById('formStatus');

    if (formStatus) {
      formStatus.textContent =
        'Opening your email application with the prepared quote enquiry. Please send the email to complete your request.';
    }

    window.location.href = `mailto:info@sundiversegroup.co.za?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}

const projectFilters = document.querySelector('.project-filters');
const projectCards = document.querySelectorAll('[data-project-category]');
const projectCount = document.getElementById('project-count');
if (projectFilters && projectCards.length) {
  projectFilters.hidden = false;
  projectFilters.addEventListener('click', (event) => {
    const button = event.target.closest('[data-project-filter]');
    if (!button) return;

    const category = button.dataset.projectFilter;
    let visibleCount = 0;
    projectCards.forEach((card) => {
      card.hidden = category !== 'all' && card.dataset.projectCategory !== category;
      if (!card.hidden) visibleCount += 1;
    });
    projectFilters.querySelectorAll('button').forEach((filter) => {
      filter.setAttribute('aria-pressed', String(filter === button));
    });
    if (projectCount) {
      projectCount.textContent = category === 'all'
        ? `Showing all ${visibleCount} projects`
        : `Showing ${visibleCount} projects · ${button.textContent}`;
    }
  });
}

document.querySelectorAll('.nav-utilities').forEach((utilities) => {
  if (utilities.querySelector('.account-link')) return;

  const accountLink = document.createElement('a');
  accountLink.className = 'account-link';
  accountLink.href = 'login.html';
  accountLink.setAttribute('aria-label', 'Sign in to your account');
  accountLink.title = 'Sign in';
  accountLink.innerHTML = '<i class="fa-regular fa-user" aria-hidden="true"></i>';

  const cartLink = utilities.querySelector('.cart-link');
  utilities.insertBefore(accountLink, cartLink);
});
