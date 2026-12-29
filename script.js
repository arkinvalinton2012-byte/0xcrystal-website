document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Accessible Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const siteNav = document.getElementById('site-nav');

  function setMenuOpen(isOpen) {
    if (!menuToggle || !siteNav) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    siteNav.classList.toggle('is-open', isOpen);
    document.body.classList.toggle('no-scroll', isOpen && window.innerWidth < 768);
  }

  menuToggle?.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    setMenuOpen(!expanded);
  });

  siteNav?.querySelectorAll('a, button').forEach((el) => {
    el.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setMenuOpen(false);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768) {
      setMenuOpen(false);
    }
  });

  /* ------------------------------------------------------------------------
     2. Active Nav Link Highlighting
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const observedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === id);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    observedSections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     3. Interactive Crystal Combo & Timing Lab
     ------------------------------------------------------------------------ */
  const COMBOS = {
    hit: {
      difficulty: 'LVL: CORE',
      ticks: '~9 TICKS',
      summary: 'Pop your opponent upward with a sword swing, slip obsidian under their landing tile, and detonate before they touch ground.',
      steps: [
        { key: 'LMB', title: 'Knock Up Swing', detail: 'Sprint-hit to lift target off flat terrain.', tick: 'T+0' },
        { key: 'SLOT 4', title: 'Place Obsidian', detail: 'Snap aim to the ground tile under their arc.', tick: 'T+3' },
        { key: 'SLOT 2', title: 'End Crystal', detail: 'Place on top face before their legs drop.', tick: 'T+6' },
        { key: 'LMB', title: 'Detonate', detail: 'Step back half a block to cut self-damage.', tick: 'T+9' }
      ],
      pingNotes: {
        low: 'Ping <40ms: Wait 1 extra tick after placing obby so the crystal packet stays clean.',
        mid: 'Ping 40–90ms: Click obby → crystal smoothly without double-tapping.',
        high: 'Ping 90ms+: Lead your knock-up slightly closer so the target stays inside blast range.'
      }
    },
    dtap: {
      difficulty: 'LVL: INTERMEDIATE',
      ticks: '~12 TICKS',
      summary: 'Convert a forced totem pop into an immediate follow-up detonation while their off-hand swap window is exposed.',
      steps: [
        { key: 'LMB', title: 'First Pop', detail: 'Break totem with your angled foot crystal.', tick: 'T+0' },
        { key: 'W+D', title: 'Micro-Strafe', detail: 'Close angle to block their defensive pearl back.', tick: 'T+4' },
        { key: 'SLOT 2', title: 'Re-Place Crystal', detail: 'Hold crosshair steady on the same obsidian edge.', tick: 'T+8' },
        { key: 'LMB', title: 'Second Detonate', detail: 'Punish slow re-totem before invuln settles.', tick: 'T+12' }
      ],
      pingNotes: {
        low: 'Ping <40ms: Time the second pop cleanly right as hit-reg clears.',
        mid: 'Ping 40–90ms: Track their hands; fire slightly earlier if they sprint sideways.',
        high: 'Ping 90ms+: Prefer safe angle over greed — confirm the first pop animated before committing.'
      }
    },
    anchor: {
      difficulty: 'LVL: INTERMEDIATE',
      ticks: '~10 TICKS',
      summary: 'Chain a single-charge respawn anchor with a glowstone tap and shielding block to halve self-damage in tight trades.',
      steps: [
        { key: 'SLOT 5', title: 'Drop Anchor', detail: 'Place offset on the opponent’s pressure side.', tick: 'T+0' },
        { key: 'SLOT 6', title: 'Charge Glowstone', detail: 'One single right-click — never overcharge.', tick: 'T+3' },
        { key: 'SLOT 3', title: 'Block Cover', detail: 'Sneak a slab/block at feet level between you.', tick: 'T+6' },
        { key: 'RMB', title: 'Trigger Blast', detail: 'Pop with any non-glowstone slot (totem or sword).', tick: 'T+10' }
      ],
      pingNotes: {
        low: 'Ping <40ms: Swap to cover block cleanly in the same breath as charging.',
        mid: 'Ping 40–90ms: Listen for the charge sound cue before swapping to detonate.',
        high: 'Ping 90ms+: Give glowstone 1 extra heartbeat so you don’t accidentally right-click twice.'
      }
    },
    pearl: {
      difficulty: 'LVL: ADVANCED',
      ticks: '~14 TICKS',
      summary: 'Read a panic pearl retreat, track the arc angle, and greet their landing zone with pre-placed obsidian pressure.',
      steps: [
        { key: 'READ', title: 'Spot Pearl Arc', detail: 'Watch hand windup and trajectory line immediately.', tick: 'T+0' },
        { key: 'SLOT 7', title: 'Counter-Pearl', detail: 'Throw low and straight slightly ahead of landing.', tick: 'T+4' },
        { key: 'SLOT 4', title: 'Pre-Place Obby', detail: 'Stage obsidian toward their natural cover side.', tick: 'T+10' },
        { key: 'LMB', title: 'Cut Escape', detail: 'Chain hit-crystal while they’re stuck in pearl cooldown.', tick: 'T+14' }
      ],
      pingNotes: {
        low: 'Ping <40ms: Aim tight to their landing block and contest instantly.',
        mid: 'Ping 40–90ms: Pre-aim the escape lane rather than chasing their exact shadow.',
        high: 'Ping 90ms+: Keep an extra block between you to avoid trading evenly on arrival.'
      }
    }
  };

  let activeComboKey = 'hit';
  let activePing = 'low';
  let playTimer = null;

  const comboTabs = document.querySelectorAll('.combo-tab');
  const pingBtns = document.querySelectorAll('.ping-btn');
  const comboDifficulty = document.getElementById('combo-difficulty');
  const comboTicks = document.getElementById('combo-ticks');
  const comboSummary = document.getElementById('combo-summary');
  const sequenceList = document.getElementById('sequence-list');
  const pingNote = document.getElementById('ping-note');
  const progressFill = document.getElementById('lab-progress-fill');
  const playBtn = document.getElementById('play-sequence-btn');

  function stopSequence() {
    if (playTimer) {
      window.clearInterval(playTimer);
      playTimer = null;
    }
    if (playBtn) {
      playBtn.disabled = false;
      playBtn.querySelector('span').textContent = 'Play Sequence';
    }
  }

  function renderCombo() {
    const combo = COMBOS[activeComboKey];
    if (!combo || !sequenceList) return;

    comboDifficulty.textContent = combo.difficulty;
    comboTicks.textContent = combo.ticks;
    comboSummary.textContent = combo.summary;
    pingNote.textContent = combo.pingNotes[activePing];
    progressFill.style.width = '0%';

    sequenceList.innerHTML = '';
    combo.steps.forEach((step, idx) => {
      const li = document.createElement('li');
      li.className = 'seq-step';
      li.dataset.index = String(idx);
      li.innerHTML = `
        <span class="seq-key">${step.key}</span>
        <span class="seq-text">
          <strong>${step.title}</strong>
          <span>${step.detail}</span>
        </span>
        <span class="seq-tick">${step.tick}</span>
      `;
      sequenceList.appendChild(li);
    });
  }

  comboTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      stopSequence();
      activeComboKey = tab.dataset.combo;
      comboTabs.forEach((t) => {
        const selected = t === tab;
        t.classList.toggle('is-active', selected);
        t.setAttribute('aria-selected', String(selected));
      });
      renderCombo();
    });
  });

  pingBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activePing = btn.dataset.ping;
      pingBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      if (pingNote) {
        pingNote.textContent = COMBOS[activeComboKey].pingNotes[activePing];
      }
    });
  });

  playBtn?.addEventListener('click', () => {
    stopSequence();
    const steps = Array.from(sequenceList.querySelectorAll('.seq-step'));
    if (!steps.length) return;

    if (prefersReducedMotion) {
      steps.forEach((s) => s.classList.add('is-active'));
      progressFill.style.width = '100%';
      return;
    }

    let stepIndex = 0;
    playBtn.disabled = true;
    playBtn.querySelector('span').textContent = 'Running...';

    const highlight = (index) => {
      steps.forEach((s, i) => s.classList.toggle('is-active', i === index));
      progressFill.style.width = `${((index + 1) / steps.length) * 100}%`;
    };

    highlight(0);
    playTimer = window.setInterval(() => {
      stepIndex += 1;
      if (stepIndex >= steps.length) {
        stopSequence();
        return;
      }
      highlight(stepIndex);
    }, 780);
  });

  renderCombo();

  /* ------------------------------------------------------------------------
     4. Curriculum Filter & Lesson Accordions
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const moduleCards = document.querySelectorAll('.module-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      moduleCards.forEach((card) => {
        const matches = filter === 'all' || card.dataset.category === filter;
        card.hidden = !matches;
        if (matches) {
          card.classList.add('is-visible');
        }
      });
    });
  });

  document.querySelectorAll('.module-toggle').forEach((toggle) => {
    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      const panel = document.getElementById(toggle.getAttribute('aria-controls'));
      toggle.setAttribute('aria-expanded', String(!expanded));
      toggle.querySelector('span').textContent = expanded ? 'Inspect lessons' : 'Hide lessons';
      if (panel) panel.hidden = expanded;
    });
  });

  /* ------------------------------------------------------------------------
     5. FAQ Accordion
     ------------------------------------------------------------------------ */
  const faqTriggers = document.querySelectorAll('.faq-trigger');
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      const panel = document.getElementById(trigger.getAttribute('aria-controls'));

      faqTriggers.forEach((other) => {
        if (other !== trigger) {
          other.setAttribute('aria-expanded', 'false');
          const otherPanel = document.getElementById(other.getAttribute('aria-controls'));
          if (otherPanel) otherPanel.hidden = true;
        }
      });

      trigger.setAttribute('aria-expanded', String(!expanded));
      if (panel) panel.hidden = expanded;
    });
  });

  /* ------------------------------------------------------------------------
     6. Preview Enrollment Modal
     ------------------------------------------------------------------------ */
  const modal = document.getElementById('enroll-modal');
  const modalClose = document.getElementById('modal-close');
  const modalDone = document.getElementById('modal-done-btn');
  const enrollForm = document.getElementById('enroll-form');
  const modalSuccess = document.getElementById('modal-success');
  const successMessage = document.getElementById('success-message');
  const modalSubmitBtn = document.getElementById('modal-submit-btn');
  const planRadios = enrollForm ? Array.from(enrollForm.querySelectorAll('input[name="plan"]')) : [];

  let lastTriggerEl = null;

  function updateModalPrice() {
    const selected = planRadios.find((r) => r.checked)?.value || 'pro';
    const price = selected === 'core' ? '$29' : '$59';
    if (modalSubmitBtn) {
      modalSubmitBtn.textContent = `Confirm Preview — ${price}`;
    }
  }

  function openModal(plan = 'pro', triggerEl = null) {
    if (!modal) return;
    lastTriggerEl = triggerEl;
    planRadios.forEach((r) => {
      r.checked = r.value === plan;
    });
    updateModalPrice();
    if (enrollForm) enrollForm.hidden = false;
    if (modalSuccess) modalSuccess.hidden = true;
    modal.hidden = false;
    document.body.classList.add('no-scroll');
    modal.querySelector('#enroll-ign')?.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove('no-scroll');
    lastTriggerEl?.focus();
  }

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openModal(btn.dataset.plan || 'pro', btn);
    });
  });

  planRadios.forEach((radio) => {
    radio.addEventListener('change', updateModalPrice);
  });

  modalClose?.addEventListener('click', closeModal);
  modalDone?.addEventListener('click', closeModal);

  modal?.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.hidden) {
      closeModal();
    }
  });

  enrollForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const selected = planRadios.find((r) => r.checked)?.value || 'pro';
    const planName = selected === 'core' ? 'Core Blueprint ($29)' : 'Pro Coaching Bundle ($59)';
    const ign = enrollForm.querySelector('#enroll-ign').value.trim();
    const email = enrollForm.querySelector('#enroll-email').value.trim();

    if (successMessage) {
      const playerLabel = ign ? `${ign} ` : '';
      successMessage.textContent = `Preview enrollment logged for ${playerLabel}(${email}) on ${planName}. No payment was processed.`;
    }
    enrollForm.hidden = true;
    modalSuccess.hidden = false;
  });

  /* ------------------------------------------------------------------------
     7. Subtle Scroll Reveals
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }
});
