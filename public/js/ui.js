import { ICON_PATHS } from './data.js';

export function createIconEl(name, cls = 'w-3.5 h-3.5') {
  const svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svgEl.setAttribute('viewBox', '0 0 24 24');
  svgEl.setAttribute('fill', 'none');
  svgEl.setAttribute('stroke', 'currentColor');
  svgEl.setAttribute('stroke-width', '1.8');
  svgEl.setAttribute('stroke-linecap', 'round');
  svgEl.setAttribute('stroke-linejoin', 'round');
  svgEl.setAttribute('class', cls);
  svgEl.setAttribute('aria-hidden', 'true');
  svgEl.innerHTML = ICON_PATHS[name] || '';
  return svgEl;
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// ---------------- Sliding Pill Segmented Controls ----------------
const trackedSegmented = new Set();
let segmentedResizeObserver = null;

export function updateSegmentedGroup(container) {
  if (!container) return;
  let indicator = container.querySelector(':scope > .segmented-indicator');
  if (!indicator) {
    indicator = document.createElement('span');
    indicator.className = 'segmented-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    container.prepend(indicator);
  }

  const activeEl = container.querySelector(
    '[aria-pressed="true"], [aria-selected="true"], [data-active="true"]'
  );

  if (!activeEl || activeEl.offsetWidth === 0) {
    indicator.style.opacity = '0';
    return;
  }

  indicator.style.opacity = '1';
  indicator.style.width = `${activeEl.offsetWidth}px`;
  indicator.style.transform = `translateX(${activeEl.offsetLeft}px)`;
}

export function refreshAllSegmentedControls() {
  trackedSegmented.forEach(container => {
    if (document.body.contains(container)) {
      updateSegmentedGroup(container);
    } else {
      trackedSegmented.delete(container);
    }
  });
}

export function initSegmentedControls(root = document) {
  const containers = root.querySelectorAll('[data-segmented]');
  if (!segmentedResizeObserver && typeof ResizeObserver !== 'undefined') {
    segmentedResizeObserver = new ResizeObserver(() => {
      refreshAllSegmentedControls();
    });
  }

  containers.forEach(container => {
    if (!trackedSegmented.has(container)) {
      trackedSegmented.add(container);
      if (segmentedResizeObserver) {
        segmentedResizeObserver.observe(container);
      }
    }
    updateSegmentedGroup(container);
  });

  if (!window.__segmentedResizeBound) {
    window.__segmentedResizeBound = true;
    window.addEventListener('resize', () => {
      requestAnimationFrame(refreshAllSegmentedControls);
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => requestAnimationFrame(refreshAllSegmentedControls));
    }
  }
}

// ---------------- Dynamic Island Toast Notifications ----------------
let toastTimer = null;

export function showToast(message, variant = 'info') {
  const root = document.getElementById('toast-root');
  if (!root || !message) return;

  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }

  root.textContent = '';

  const pill = document.createElement('div');
  pill.setAttribute('role', 'status');
  pill.setAttribute('aria-live', 'polite');

  const toneCls = variant === 'error'
    ? 'bg-[#FF3B30] text-white border-[#FF3B30]/40'
    : variant === 'success'
      ? 'bg-[#1D1D1F] text-white dark:bg-[#F5F5F7] dark:text-[#1D1D1F] border-white/15'
      : 'bg-[#1D1D1F]/95 text-white dark:bg-[#2C2C2E]/95 dark:text-white border-white/15';

  pill.className = `dynamic-toast pointer-events-auto inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold shadow-2xl border backdrop-blur-xl ${toneCls}`;

  const iconWrap = document.createElement('span');
  iconWrap.className = variant === 'success'
    ? 'inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#34C759] text-white shrink-0'
    : variant === 'error'
      ? 'inline-flex items-center justify-center w-4 h-4 rounded-full bg-white/20 text-white shrink-0'
      : 'inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#007AFF] text-white shrink-0';
  iconWrap.appendChild(createIconEl(variant === 'error' ? 'x' : 'check', 'w-2.5 h-2.5'));

  const textEl = document.createElement('span');
  textEl.textContent = message;

  pill.appendChild(iconWrap);
  pill.appendChild(textEl);
  root.appendChild(pill);

  toastTimer = setTimeout(() => {
    pill.classList.add('leaving');
    setTimeout(() => {
      if (root.contains(pill)) root.removeChild(pill);
    }, 220);
  }, 2800);
}

// ---------------- URL Deep-Linking & Share ----------------
export function readUrlState(store = null) {
  try {
    const params = new URLSearchParams(window.location.search);
    const day = params.get('day');
    const leg = params.get('leg');
    const stop = params.get('stop');
    if (store) {
      if (day && store.getDayById(day)) return { type: 'day', id: day };
      if (leg && store.getLegById(leg)) return { type: 'leg', id: leg };
      if (stop && store.getStopById(stop)) return { type: 'stop', id: stop };
    } else {
      if (day) return { type: 'day', id: day };
      if (leg) return { type: 'leg', id: leg };
      if (stop) return { type: 'stop', id: stop };
    }
  } catch {
    // Ignore malformed URL parameters
  }
  return null;
}

export function writeUrlState({ day = null, leg = null, stop = null }) {
  try {
    const url = new URL(window.location.href);
    url.searchParams.delete('day');
    url.searchParams.delete('leg');
    url.searchParams.delete('stop');
    if (day) url.searchParams.set('day', day);
    else if (leg) url.searchParams.set('leg', leg);
    else if (stop) url.searchParams.set('stop', stop);

    const next = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState(null, '', next);
  } catch {
    // Ignore history API restrictions
  }
}

export async function copyShareUrl() {
  const shareUrl = window.location.href;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Enlace directo copiado', 'success');
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const input = document.createElement('input');
    input.value = shareUrl;
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();
    document.execCommand('copy');
    document.body.removeChild(input);
    showToast('Enlace directo copiado', 'success');
    return true;
  } catch {
    showToast('No se pudo copiar el enlace', 'error');
    return false;
  }
}

// ---------------- Modal Accessibility (Scroll Lock, Focus Trap, Restore) ----------------
const openModalStack = [];
const modalFocusState = new WeakMap();

function getFocusableElements(container) {
  if (!container) return [];
  const selectors = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
  ].join(', ');
  return Array.from(container.querySelectorAll(selectors)).filter(
    el => el.offsetParent !== null && !el.closest('.hidden')
  );
}

export function openModalA11y(modalEl, initialFocusEl = null) {
  if (!modalEl) return;
  const existingIdx = openModalStack.indexOf(modalEl);
  if (existingIdx !== -1) {
    openModalStack.splice(existingIdx, 1);
  }
  const existingState = modalFocusState.get(modalEl);
  if (existingState?.trapHandler) {
    modalEl.removeEventListener('keydown', existingState.trapHandler);
  }

  const prevFocused = existingState?.prevFocused || document.activeElement;
  const trapHandler = (e) => {
    if (e.key !== 'Tab') return;
    const focusables = getFocusableElements(modalEl);
    if (focusables.length === 0) {
      e.preventDefault();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first || !modalEl.contains(document.activeElement)) {
        e.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last || !modalEl.contains(document.activeElement)) {
      e.preventDefault();
      first.focus();
    }
  };

  modalEl.addEventListener('keydown', trapHandler);
  modalFocusState.set(modalEl, { prevFocused, trapHandler });
  openModalStack.push(modalEl);
  document.body.style.overflow = 'hidden';

  requestAnimationFrame(() => {
    if (initialFocusEl && modalEl.contains(initialFocusEl) && initialFocusEl.offsetParent !== null) {
      initialFocusEl.focus();
      return;
    }
    const focusables = getFocusableElements(modalEl);
    if (focusables[0]) focusables[0].focus();
  });
}

export function closeModalA11y(modalEl) {
  if (!modalEl) return;
  const idx = openModalStack.indexOf(modalEl);
  if (idx !== -1) openModalStack.splice(idx, 1);

  const st = modalFocusState.get(modalEl);
  if (st?.trapHandler) {
    modalEl.removeEventListener('keydown', st.trapHandler);
  }
  modalFocusState.delete(modalEl);

  if (openModalStack.length === 0) {
    document.body.style.overflow = '';
  }

  const target = st?.prevFocused;
  if (target && typeof target.focus === 'function' && document.contains(target)) {
    requestAnimationFrame(() => target.focus());
  }
}

// ---------------- Keyboard Shortcuts Modal ----------------
export function toggleShortcutsModal(force) {
  const modal = document.getElementById('shortcuts-modal');
  if (!modal) return;
  const shouldOpen = typeof force === 'boolean' ? force : modal.classList.contains('hidden');
  modal.classList.toggle('hidden', !shouldOpen);
  if (shouldOpen) {
    const closeBtn = document.getElementById('shortcuts-close');
    openModalA11y(modal, closeBtn);
  } else {
    closeModalA11y(modal);
  }
}

export function initShortcutsModal() {
  const modal = document.getElementById('shortcuts-modal');
  const openBtn = document.getElementById('nav-shortcuts');
  const closeBtn = document.getElementById('shortcuts-close');
  if (!modal) return;

  if (openBtn) {
    openBtn.addEventListener('click', () => toggleShortcutsModal(true));
  }
  if (closeBtn) {
    closeBtn.addEventListener('click', () => toggleShortcutsModal(false));
  }
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      toggleShortcutsModal(false);
    }
  });
}

// ---------------- Scroll-Spy for Sticky Navbar ----------------
export function initScrollSpy() {
  const mapSection = document.getElementById('map-section');
  const commentsSection = document.getElementById('comments-section');
  const navTrack = document.getElementById('nav-jumpers');
  const navMapLink = document.getElementById('nav-link-map');
  const navCommentsLink = document.getElementById('nav-link-comments');

  if (!mapSection || !commentsSection || !navTrack || !navMapLink || !navCommentsLink) return;

  let activeSection = 'map';

  function setNavActive(target) {
    if (activeSection === target) return;
    activeSection = target;

    const mapActive = target === 'map';
    navMapLink.setAttribute('data-active', mapActive ? 'true' : 'false');
    navCommentsLink.setAttribute('data-active', mapActive ? 'false' : 'true');

    navMapLink.className = `apple-btn inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs ${
      mapActive
        ? 'font-semibold text-[#1D1D1F] dark:text-white'
        : 'font-medium text-[#6E6E73] dark:text-[#98989D] hover:text-[#1D1D1F] dark:hover:text-white'
    }`;
    navCommentsLink.className = `apple-btn inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs ${
      !mapActive
        ? 'font-semibold text-[#1D1D1F] dark:text-white'
        : 'font-medium text-[#6E6E73] dark:text-[#98989D] hover:text-[#1D1D1F] dark:hover:text-white'
    }`;

    updateSegmentedGroup(navTrack);
  }

  if (typeof IntersectionObserver !== 'undefined') {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          if (entry.target === commentsSection && entry.intersectionRatio >= 0.25) {
            setNavActive('comments');
          } else if (entry.target === mapSection && entry.intersectionRatio >= 0.25) {
            setNavActive('map');
          }
        });
      },
      { threshold: [0.25, 0.5] }
    );
    observer.observe(mapSection);
    observer.observe(commentsSection);
  }
}

// ---------------- Mobile Draggable Bottom Sheet (< 1024px) ----------------
export function initBottomSheet() {
  const sheet = document.getElementById('side-sheet');
  const handle = document.getElementById('sheet-handle');
  if (!sheet || !handle) return;

  const SNAPS = ['collapsed', 'half', 'full'];
  let currentSnapIndex = 0;

  function isMobileLayout() {
    return window.innerWidth < 1024;
  }

  function snapOffsetPx(snapName) {
    const sheetHeight = sheet.offsetHeight || Math.round(window.innerHeight * 0.78);
    if (snapName === 'full') return 0;
    if (snapName === 'half') return Math.round(sheetHeight * 0.44);
    return Math.max(0, sheetHeight - 122);
  }

  function applySnap(snapIndex, animate = true) {
    currentSnapIndex = Math.max(0, Math.min(SNAPS.length - 1, snapIndex));
    if (!isMobileLayout()) {
      sheet.style.removeProperty('--sheet-translate');
      sheet.classList.remove('dragging');
      return;
    }
    if (!animate) sheet.classList.add('dragging');
    const offset = snapOffsetPx(SNAPS[currentSnapIndex]);
    sheet.style.setProperty('--sheet-translate', `${offset}px`);
    sheet.dataset.sheetState = SNAPS[currentSnapIndex];
    handle.setAttribute('aria-expanded', currentSnapIndex > 0 ? 'true' : 'false');
    if (!animate) {
      requestAnimationFrame(() => sheet.classList.remove('dragging'));
    }
  }

  let dragStartY = null;
  let dragStartOffset = 0;
  let moved = false;

  handle.addEventListener('keydown', (e) => {
    if (!isMobileLayout()) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      applySnap((currentSnapIndex + 1) % SNAPS.length, true);
    }
  });

  handle.addEventListener('pointerdown', (e) => {
    if (!isMobileLayout()) return;
    dragStartY = e.clientY;
    dragStartOffset = snapOffsetPx(SNAPS[currentSnapIndex]);
    moved = false;
    sheet.classList.add('dragging');
    if (handle.setPointerCapture) {
      try { handle.setPointerCapture(e.pointerId); } catch {}
    }
  });

  handle.addEventListener('pointermove', (e) => {
    if (dragStartY === null || !isMobileLayout()) return;
    const dy = e.clientY - dragStartY;
    if (Math.abs(dy) > 4) moved = true;
    const maxOffset = snapOffsetPx('collapsed');
    const clamped = Math.max(0, Math.min(maxOffset, dragStartOffset + dy));
    sheet.style.setProperty('--sheet-translate', `${clamped}px`);
  });

  function finishDrag(e) {
    if (dragStartY === null) return;
    const dy = e.clientY - dragStartY;
    const endOffset = snapOffsetPx(SNAPS[currentSnapIndex]) + dy;
    dragStartY = null;
    sheet.classList.remove('dragging');

    if (!moved) {
      applySnap((currentSnapIndex + 1) % SNAPS.length, true);
      return;
    }

    let bestIndex = 0;
    let bestDist = Infinity;
    SNAPS.forEach((name, idx) => {
      const dist = Math.abs(endOffset - snapOffsetPx(name));
      if (dist < bestDist) {
        bestDist = dist;
        bestIndex = idx;
      }
    });
    applySnap(bestIndex, true);
  }

  handle.addEventListener('pointerup', finishDrag);
  handle.addEventListener('pointercancel', finishDrag);

  window.addEventListener('resize', () => {
    applySnap(currentSnapIndex, false);
  });

  applySnap(0, false);

  return {
    expandToHalf() {
      if (isMobileLayout() && currentSnapIndex === 0) {
        applySnap(1, true);
      }
    },
    collapse() {
      if (isMobileLayout()) {
        applySnap(0, true);
      }
    }
  };
}

// ---------------- Scroll-Reactive Floating Navbar ----------------
export function initFloatingNav() {
  const shell = document.getElementById('nav-shell');
  if (!shell) return;

  let isScrolled = false;
  let ticking = false;

  function update() {
    ticking = false;
    const next = window.scrollY > 18;
    if (next !== isScrolled) {
      isScrolled = next;
      shell.classList.toggle('is-scrolled', next);
      requestAnimationFrame(refreshAllSegmentedControls);
      setTimeout(refreshAllSegmentedControls, 340);
    }
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });

  update();
}
