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

const chatToggle = document.querySelector('.ai-chat-mockup');
if (chatToggle) {
  const panel = document.createElement('section');
  panel.id = 'ai-chat-panel';
  panel.className = 'ai-chat-panel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-labelledby', 'ai-chat-title');
  panel.innerHTML = `
    <header class="ai-chat-header">
      <div><strong id="ai-chat-title">Sun Diverse assistant</strong><small>AI powered by Cloudflare</small></div>
      <button type="button" class="ai-chat-close" aria-label="Close assistant">×</button>
    </header>
    <div class="ai-chat-messages" role="log" aria-label="Conversation" aria-live="polite"></div>
    <p class="ai-chat-status" role="status"></p>
    <form class="ai-chat-form">
      <label class="ai-chat-label" for="ai-chat-input">Your message</label>
      <div><input id="ai-chat-input" name="message" placeholder="Ask about our coatings…" maxlength="2000" required autocomplete="off" /><button type="submit">Send</button></div>
    </form>`;
  document.body.append(panel);
  const log = panel.querySelector('.ai-chat-messages');
  const form = panel.querySelector('form');
  const input = panel.querySelector('input');
  const send = form.querySelector('button');
  const status = panel.querySelector('.ai-chat-status');
  const history = [];
  let pending = false;

  function addMessage(role, content) {
    const message = document.createElement('p');
    message.className = `ai-chat-message ai-chat-message-${role}`;
    message.textContent = content;
    log.append(message);
    log.scrollTop = log.scrollHeight;
  }

  function setChatOpen(open) {
    panel.hidden = !open;
    chatToggle.setAttribute('aria-expanded', String(open));
    chatToggle.setAttribute('aria-label', open ? 'Close AI assistant' : 'Open AI assistant');
    if (open) input.focus();
    else chatToggle.focus();
  }

  addMessage('assistant', 'Hello! How can I help with your coatings or waterproofing project?');
  chatToggle.addEventListener('click', () => setChatOpen(panel.hidden));
  panel.querySelector('.ai-chat-close').addEventListener('click', () => setChatOpen(false));
  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setChatOpen(false);
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const content = input.value.trim();
    if (!content || pending) return;
    pending = true;
    send.disabled = true;
    input.value = '';
    addMessage('user', content);
    status.textContent = 'Thinking…';
    const messages = [...history.slice(-10), { role: 'user', content }];
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages }),
        signal: AbortSignal.timeout(30000),
      });
      const data = await response.json();
      if (!response.ok || typeof data.reply !== 'string') {
        throw new Error(data.error || 'The assistant is unavailable. Please try again or call 069 637 0582.');
      }
      history.push({ role: 'user', content }, { role: 'assistant', content: data.reply });
      addMessage('assistant', data.reply);
      status.textContent = '';
    } catch (error) {
      status.textContent = error instanceof SyntaxError || error.name === 'TimeoutError'
        ? 'The assistant is unavailable. Please try again or call 069 637 0582.'
        : error.message;
      input.value = content;
    } finally {
      pending = false;
      send.disabled = false;
      if (!panel.hidden) input.focus();
    }
  });
}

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
      : `No products found for “${searchTerm}”. Try Enduraplast, Peppermint or Cherry Red.`;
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
