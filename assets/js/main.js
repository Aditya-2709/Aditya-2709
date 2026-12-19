window.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.FOUNDER_REDUCED_MOTION = prefersReducedMotion;

  /* -------------------------------------------------------------------------
     1. MOBILE MENU TOGGLE
     ------------------------------------------------------------------------- */
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.toggle('hidden');
      mobileBtn.setAttribute('aria-expanded', String(!isHidden));
    });
    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* -------------------------------------------------------------------------
     2. COMMAND PALETTE (CTRL+K / CMD+K)
     ------------------------------------------------------------------------- */
  const cmdModal = document.getElementById('cmd-modal');
  const cmdOpenBtn = document.getElementById('cmd-open-btn');
  const cmdCloseBtn = document.getElementById('cmd-close-btn');
  const cmdInput = document.getElementById('cmd-input');
  const cmdItems = document.querySelectorAll('.cmd-item');

  function openCmd() {
    if (!cmdModal) return;
    cmdModal.classList.add('open');
    if (cmdInput) {
      cmdInput.value = '';
      cmdItems.forEach((i) => i.classList.remove('hidden'));
      setTimeout(() => cmdInput.focus(), 30);
    }
  }

  function closeCmd() {
    if (cmdModal) cmdModal.classList.remove('open');
  }

  if (cmdOpenBtn) cmdOpenBtn.addEventListener('click', openCmd);
  if (cmdCloseBtn) cmdCloseBtn.addEventListener('click', closeCmd);
  if (cmdModal) {
    cmdModal.addEventListener('click', (e) => {
      if (e.target === cmdModal) closeCmd();
    });
  }
  if (cmdInput) {
    cmdInput.addEventListener('input', (e) => {
      const q = e.target.value.trim().toLowerCase();
      cmdItems.forEach((item) => {
        item.classList.toggle('hidden', q !== '' && !item.textContent.toLowerCase().includes(q));
      });
    });
  }

  /* -------------------------------------------------------------------------
     3. SCROLL PROGRESS BAR, REVEAL OBSERVER & ANIMATED STAT COUNTERS
     ------------------------------------------------------------------------- */
  const scrollProgress = document.getElementById('scroll-progress');
  function updateScrollBar() {
    const top = window.scrollY;
    const height = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress && height > 0) {
      scrollProgress.style.width = `${(top / height) * 100}%`;
    }
  }
  window.addEventListener('scroll', updateScrollBar, { passive: true });
  updateScrollBar();

  const revealNodes = document.querySelectorAll('.reveal-node');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -28px 0px' }
    );
    revealNodes.forEach((node) => revealObserver.observe(node));
  } else {
    revealNodes.forEach((node) => node.classList.add('is-visible'));
  }

  const counters = document.querySelectorAll('.counter-val');
  counters.forEach((counter) => {
    const target = parseInt(counter.getAttribute('data-target') || '0', 10);
    if (prefersReducedMotion) {
      counter.textContent = String(target);
      return;
    }
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 35));
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        counter.textContent = String(target);
        clearInterval(timer);
      } else {
        counter.textContent = String(current);
      }
    }, 32);
  });

  /* -------------------------------------------------------------------------
     4. DEEP-DIVE MODALS (ARSENIC & PAPER AI)
     ------------------------------------------------------------------------- */
  const openModalBtns = document.querySelectorAll('[data-open-modal]');
  const closeModalBtns = document.querySelectorAll('[data-close-modal]');
  const backdrops = document.querySelectorAll('.modal-backdrop');

  openModalBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const modalId = btn.getAttribute('data-open-modal');
      const modal = document.getElementById(modalId);
      if (modal) modal.classList.add('open');
    });
  });

  function closeAllModals() {
    backdrops.forEach((m) => m.classList.remove('open'));
  }

  closeModalBtns.forEach((btn) => btn.addEventListener('click', closeAllModals));
  backdrops.forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeAllModals();
    });
  });

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdModal && !cmdModal.classList.contains('open')) openCmd();
      else closeCmd();
    } else if (e.key === 'Escape') {
      closeAllModals();
    }
  });

  /* -------------------------------------------------------------------------
     5. CONFIGURABLE LINKS, TERMINAL COMMAND COPY & CONTACT TERMINAL FORM
     ------------------------------------------------------------------------- */
  const cfg = window.FOUNDER_CONFIG || {};
  function applyConfigurableSlot(slotId, url, isMail) {
    const slot = document.getElementById(slotId);
    if (!slot) return;
    const clean = (url || '').trim();
    if (clean) {
      const href = isMail && !clean.startsWith('mailto:') ? `mailto:${clean}` : clean;
      slot.innerHTML = `<a href="${href}" ${isMail ? '' : 'target="_blank" rel="noopener noreferrer"'} class="text-phosphor-light hover:underline underline-offset-4 break-all">${clean} ↗</a>`;
    } else {
      slot.innerHTML = `<span class="text-mist/70">[CONFIGURABLE — SET IN assets/js/site-config.js]</span>`;
    }
  }
  applyConfigurableSlot('slot-linkedin', cfg.linkedinUrl, false);
  applyConfigurableSlot('slot-email', cfg.email, true);

  const copyCmdBtn = document.getElementById('copy-terminal-cmd');
  const copyCmdBadge = document.getElementById('copy-cmd-badge');
  if (copyCmdBtn && copyCmdBadge) {
    copyCmdBtn.addEventListener('click', () => {
      const temp = document.createElement('input');
      temp.value = 'npx connect-algothix --founder aditya';
      document.body.appendChild(temp);
      temp.select();
      try {
        document.execCommand('copy');
        copyCmdBadge.textContent = 'COPIED ✓';
        setTimeout(() => {
          copyCmdBadge.textContent = 'COPY CMD';
        }, 2200);
      } catch (err) {
        copyCmdBadge.textContent = 'COPIED';
      }
      document.body.removeChild(temp);
    });
  }

  const contactForm = document.getElementById('terminal-contact-form');
  const terminalFeedback = document.getElementById('terminal-feedback');
  if (contactForm && terminalFeedback) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const sender = document.getElementById('contact-name').value.trim();
      const email = document.getElementById('contact-email').value.trim();
      const subject = document.getElementById('contact-subject').value;
      const message = document.getElementById('contact-message').value.trim();

      if (!sender || !email || !message) {
        terminalFeedback.classList.remove('hidden');
        terminalFeedback.textContent = '[ERR_400] Please provide sender name, return email, and message payload.';
        return;
      }

      terminalFeedback.classList.remove('hidden');
      const targetEmail = (cfg.email || '').trim();
      const mailtoLink = `mailto:${targetEmail}?subject=${encodeURIComponent(`[ADITYA // ${subject}] from ${sender}`)}&body=${encodeURIComponent(`From: ${sender} (${email})

${message}`)}`;
      terminalFeedback.innerHTML = `[ACK_200] Transmission formatted from <strong>${sender}</strong> under <em>${subject}</em>. <a href="${mailtoLink}" class="underline text-crisp ml-1">Launch Mail Client ↗</a>`;
      contactForm.reset();
    });
  }

  /* -------------------------------------------------------------------------
     6. INTERACTIVE 2D DOT-MATRIX CURSOR & CLICK RIPPLE CANVAS
     ------------------------------------------------------------------------- */
  const dotCanvas = document.getElementById('interactive-dot-canvas');
  if (!dotCanvas) return;
  const ctx = dotCanvas.getContext('2d');
  let w = 0;
  let h = 0;
  const mouse = { x: -9999, y: -9999, active: false };
  const ripples = [];

  function resizeCanvas() {
    w = dotCanvas.width = window.innerWidth;
    h = dotCanvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
      mouse.x = e.touches[0].clientX;
      mouse.y = e.touches[0].clientY;
      mouse.active = true;
    }
  }, { passive: true });

  window.addEventListener('click', (e) => {
    if (prefersReducedMotion) return;
    ripples.push({ x: e.clientX, y: e.clientY, r: 0, maxR: 340, alpha: 0.75 });
  });

  function renderDotField() {
    ctx.clearRect(0, 0, w, h);

    for (let i = ripples.length - 1; i >= 0; i--) {
      ripples[i].r += 7.5;
      ripples[i].alpha *= 0.965;
      if (ripples[i].r > ripples[i].maxR || ripples[i].alpha < 0.02) {
        ripples.splice(i, 1);
      }
    }

    const spacing = w < 640 ? 32 : 28;
    const cols = Math.ceil(w / spacing);
    const rows = Math.ceil(h / spacing);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * spacing + spacing * 0.5;
        const y = r * spacing + spacing * 0.5;

        let radius = 1.05;
        let alpha = 0.13;
        let emerald = false;

        if (mouse.active && !prefersReducedMotion) {
          const dx = x - mouse.x;
          const dy = y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 165) {
            const f = 1 - dist / 165;
            radius += f * 1.9;
            alpha += f * 0.45;
            emerald = true;
          }
        }

        for (let k = 0; k < ripples.length; k++) {
          const rp = ripples[k];
          const dx = x - rp.x;
          const dy = y - rp.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const diff = Math.abs(dist - rp.r);
          if (diff < 28) {
            const wave = (1 - diff / 28) * rp.alpha;
            radius += wave * 2.2;
            alpha += wave * 0.55;
            emerald = true;
          }
        }

        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = emerald
          ? `rgba(52, 211, 153, ${Math.min(alpha, 0.85)})`
          : `rgba(244, 247, 245, ${alpha})`;
        ctx.fill();
      }
    }
    requestAnimationFrame(renderDotField);
  }
  renderDotField();
});
