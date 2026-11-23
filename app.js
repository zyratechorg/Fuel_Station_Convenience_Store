const $ = (s, root = document) => root.querySelector(s);
const body = document.body;

const savedTheme = localStorage.getItem('fuel-theme');
const savedDir = localStorage.getItem('fuel-dir');
if (savedTheme === 'dark') body.classList.add('dark');
if (savedDir === 'rtl') body.classList.add('rtl');

function refreshTools() {
  const isDark = body.classList.contains('dark');
  const isRtl = body.classList.contains('rtl');
  document.querySelectorAll('[data-theme]').forEach((btn) => {
    btn.textContent = isDark ? '☀ Light' : '◐ Dark';
    btn.setAttribute('aria-pressed', String(isDark));
  });
  document.querySelectorAll('[data-rtl]').forEach((btn) => {
    btn.textContent = isRtl ? 'LTR' : 'RTL';
    btn.setAttribute('aria-pressed', String(isRtl));
  });
}

document.querySelectorAll('[data-theme]').forEach((btn) => {
  btn.addEventListener('click', () => {
    body.classList.toggle('dark');
    localStorage.setItem('fuel-theme', body.classList.contains('dark') ? 'dark' : 'light');
    refreshTools();
  });
});

document.querySelectorAll('[data-rtl]').forEach((btn) => {
  btn.addEventListener('click', () => {
    body.classList.toggle('rtl');
    localStorage.setItem('fuel-dir', body.classList.contains('rtl') ? 'rtl' : 'ltr');
    refreshTools();
  });
});

refreshTools();

const menuBtn = $('[data-menu]');
const navLinks = $('.navlinks');
if (menuBtn && navLinks) {
  menuBtn.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a, button[data-open-cta]').forEach((item) => {
    item.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('click', (e) => {
    if (
      navLinks.classList.contains('open') &&
      !navLinks.contains(e.target) &&
      !menuBtn.contains(e.target)
    ) {
      navLinks.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 980 && navLinks.classList.contains('open')) {
      navLinks.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });
}

document.querySelectorAll('[data-year]').forEach((el) => {
  el.textContent = new Date().getFullYear();
});

const topBtn = $('[data-top]');
if (topBtn) {
  const toggleTopBtn = () => {
    topBtn.classList.toggle('show', window.scrollY > 180);
  };
  window.addEventListener('scroll', toggleTopBtn, { passive: true });
  toggleTopBtn();
  topBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

document.querySelectorAll('form[data-demo]').forEach((form) => {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = $('[data-message]', form);
    if (msg) {
      msg.textContent = form.dataset.success || 'Thanks! Your request has been submitted (demo).';
    }
  });
});

/* Interactive Quick Stop CTA Modal */
const ctaTriggers = document.querySelectorAll('[data-open-cta]');
if (ctaTriggers.length > 0) {
  const backdrop = document.createElement('div');
  backdrop.className = 'cta-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-labelledby', 'cta-modal-title');
  backdrop.innerHTML = `
    <div class="cta-modal">
      <div class="cta-modal-head">
        <div>
          <span class="tag" style="margin-bottom:8px">Instant Quick Stop</span>
          <h2 id="cta-modal-title">Plan your Waypoint+ stop</h2>
          <p>Select your station hub and service to get an instant express pass—no login needed.</p>
        </div>
        <button type="button" class="cta-close" data-close-cta aria-label="Close quick stop planner">×</button>
      </div>
      <form data-cta-form>
        <div class="field">
          <label for="cta-hub">Preferred Station Hub</label>
          <select id="cta-hub">
            <option>Highway Flagship Plaza</option>
            <option>City Center Express Market</option>
            <option>Airport Corridor Hub</option>
            <option>Harbor Tech Park Station</option>
            <option>Westside Express Travel Plaza</option>
          </select>
        </div>
        <div class="field">
          <label for="cta-service">Service or Perk</label>
          <select id="cta-service">
            <option>Express Fuel &amp; Car Wash Bundle ($5 Off)</option>
            <option>150 kW EV Fast Charge Bay</option>
            <option>Morning Coffee + Bakery Combo ($4.99)</option>
            <option>Store Pickup (Motor Oil / Travel Essentials)</option>
          </select>
        </div>
        <div class="field">
          <label for="cta-name">Driver Name or Vehicle Plate (optional)</label>
          <input id="cta-name" placeholder="e.g. Alex Morgan or TN-09-AB">
        </div>
        <button class="btn" type="submit" style="width:100%">Generate Instant Stop Pass ↗</button>
      </form>
      <div class="cta-pass-box" data-pass-result aria-live="polite"></div>
    </div>
  `;
  body.appendChild(backdrop);

  const closeBtn = $('[data-close-cta]', backdrop);
  const ctaForm = $('[data-cta-form]', backdrop);
  const passBox = $('[data-pass-result]', backdrop);
  const hubSelect = $('#cta-hub', backdrop);
  const serviceSelect = $('#cta-service', backdrop);
  const nameInput = $('#cta-name', backdrop);

  const openModal = (e) => {
    if (e) e.preventDefault();
    backdrop.classList.add('open');
    hubSelect.focus();
  };

  const closeModal = () => {
    backdrop.classList.remove('open');
  };

  ctaTriggers.forEach((trigger) => trigger.addEventListener('click', openModal));
  closeBtn.addEventListener('click', closeModal);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && backdrop.classList.contains('open')) {
      closeModal();
    }
  });

  ctaForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = 'WP-' + Math.floor(1000 + Math.random() * 9000);
    const label = nameInput.value.trim() ? ` for ${nameInput.value.trim()}` : '';
    passBox.innerHTML = `<strong>Pass Ready${label}!</strong><br>Show code at <span>${hubSelect.value}</span> for <span>${serviceSelect.value}</span>.<span class="cta-pass-code">${code}</span>`;
    passBox.classList.add('show');
  });
}

const FALLBACK_SVG =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="#1e293b"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#f8fafc" font-family="sans-serif" font-size="24">Waypoint+ Fuel &amp; Market</text></svg>'
  );

document.querySelectorAll('img').forEach((img) => {
  img.addEventListener('error', () => {
    if (!img.dataset.fallbackApplied) {
      img.dataset.fallbackApplied = 'true';
      img.src = FALLBACK_SVG;
    }
  });
});
