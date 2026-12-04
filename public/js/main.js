import {
  DARK_MODE_STORAGE_KEY,
  DAYS,
  LEGS,
  STOPS,
  dayById,
  legById,
  stopById
} from './data.js';
import { createCommentsController } from './comments.js';
import {
  modeMatchesFilter,
  renderDaysList,
  renderDetailPanel,
  renderLegsList,
  renderRouteStrip
} from './days.js';
import { createMapController } from './map.js';
import { createCommandPalette } from './palette.js';
import {
  copyShareUrl,
  createIconEl,
  initBottomSheet,
  initFloatingNav,
  initScrollSpy,
  initSegmentedControls,
  initShortcutsModal,
  readUrlState,
  refreshAllSegmentedControls,
  showToast,
  toggleShortcutsModal,
  updateSegmentedGroup,
  writeUrlState
} from './ui.js';

const state = {
  filter: 'all',
  sideTab: 'legs',
  selectedStopId: null,
  selectedLegId: 'leg-1',
  selectedDayId: null,
  expandedDayId: null,
  scheduleCategory: 'all',
  playing: false,
  comments: [],
  updates: [],
  commentFilter: 'all',
  commentForceGeneral: false,
  dbAvailable: true,
  darkMode: document.documentElement.classList.contains('dark'),
  is3D: false
};

const bottomSheet = initBottomSheet();

let mapCtrl;
let commentsCtrl;
let paletteCtrl;
let shareResetTimer = null;

function syncThemeButton(animate = false) {
  const icon = document.getElementById('theme-icon');
  const label = document.getElementById('theme-label');
  if (!icon || !label) return;
  if (animate) {
    icon.classList.add('is-rotating');
    setTimeout(() => icon.classList.remove('is-rotating'), 320);
  }
  icon.textContent = '';
  if (state.darkMode) {
    icon.appendChild(createIconEl('sun', 'w-3.5 h-3.5 text-[#FF9F0A]'));
    label.textContent = 'Modo claro';
  } else {
    icon.appendChild(createIconEl('moon', 'w-3.5 h-3.5 text-[#5856D6]'));
    label.textContent = 'Modo nocturno';
  }
}

function sync3DButton() {
  const activeCls = 'bg-[#007AFF] text-white shadow-sm';
  const inactiveCls = 'hover:bg-black/5 dark:hover:bg-white/10 text-[#1D1D1F] dark:text-white';

  const mapBtn = document.getElementById('map-3d-toggle');
  if (mapBtn) {
    mapBtn.setAttribute('aria-pressed', state.is3D ? 'true' : 'false');
    mapBtn.className = `apple-btn w-8 h-8 flex items-center justify-center rounded-xl text-[10px] font-bold transition ${
      state.is3D ? activeCls : inactiveCls
    }`;
  }

  const navBtn = document.getElementById('nav-3d');
  if (navBtn) {
    navBtn.setAttribute('aria-pressed', state.is3D ? 'true' : 'false');
    navBtn.className = `apple-btn px-2.5 py-1 rounded-full text-[11px] font-bold transition ${
      state.is3D ? activeCls : inactiveCls
    }`;
  }
}

function syncNavbarContext() {
  const dot = document.getElementById('nav-context-dot');
  const progress = document.getElementById('nav-progress-fill');

  let color = '#007AFF';
  let pct = 11;

  if (state.selectedDayId) {
    const day = dayById[state.selectedDayId];
    if (day) {
      color = '#5856D6';
      pct = Math.max(6, Math.round((day.num / DAYS.length) * 100));
    }
  } else if (state.selectedLegId) {
    const leg = legById[state.selectedLegId];
    if (leg) {
      color = leg.mode === 'flight' ? '#FF9500' : (leg.mode === 'highspeed' ? '#007AFF' : '#34C759');
      pct = Math.max(10, Math.round((leg.index / LEGS.length) * 100));
    }
  } else if (state.selectedStopId) {
    const stop = stopById[state.selectedStopId];
    if (stop) {
      color = '#AF52DE';
      pct = Math.max(10, Math.round((stop.order / STOPS.length) * 100));
    }
  }

  if (dot) dot.style.backgroundColor = color;
  if (progress) progress.style.width = `${pct}%`;
}

function syncSideTabUI(tabName) {
  state.sideTab = tabName;
  const legsList = document.getElementById('legs-list');
  const daysList = document.getElementById('days-list');
  const tabLegs = document.getElementById('tab-legs');
  const tabDays = document.getElementById('tab-days');
  if (!legsList || !daysList || !tabLegs || !tabDays) return;

  const isLegs = tabName === 'legs';
  legsList.classList.toggle('hidden', !isLegs);
  daysList.classList.toggle('hidden', isLegs);

  tabLegs.setAttribute('aria-selected', isLegs ? 'true' : 'false');
  tabDays.setAttribute('aria-selected', !isLegs ? 'true' : 'false');

  tabLegs.className = `side-tab apple-btn px-3 py-1 rounded-full text-xs ${
    isLegs ? 'font-semibold text-[#1D1D1F] dark:text-white' : 'font-medium text-[#6E6E73] dark:text-[#98989D]'
  }`;
  tabDays.className = `side-tab apple-btn px-3 py-1 rounded-full text-xs ${
    !isLegs ? 'font-semibold text-[#1D1D1F] dark:text-white' : 'font-medium text-[#6E6E73] dark:text-[#98989D]'
  }`;

  updateSegmentedGroup(tabLegs.parentElement);
}

function renderListsAndDetail() {
  const getCount = commentsCtrl ? commentsCtrl.getOpenCommentCount : () => 0;
  renderDetailPanel(state);
  renderLegsList(state, getCount);
  renderDaysList(state, getCount, {
    onSelectStop: selectStop,
    onChangeCategory(catKey) {
      state.scheduleCategory = catKey;
      renderListsAndDetail();
    },
    onAfterRender() {
      initSegmentedControls(document.getElementById('days-list'));
      refreshAllSegmentedControls();
    }
  });
  renderRouteStrip(state);
  syncNavbarContext();
}

function selectDay(dayId, { toggleAccordion = true, focusMap = true } = {}) {
  const day = dayById[dayId];
  if (!day) return;

  if (toggleAccordion) {
    state.expandedDayId = state.expandedDayId === dayId ? null : dayId;
  } else {
    state.expandedDayId = dayId;
  }

  state.selectedDayId = dayId;
  state.commentForceGeneral = false;

  if (day.legId) {
    state.selectedLegId = day.legId;
    state.selectedStopId = null;
    if (focusMap && mapCtrl) mapCtrl.focusLeg(day.legId);
  } else {
    state.selectedLegId = null;
    state.selectedStopId = day.stopId;
    if (focusMap && mapCtrl) mapCtrl.focusStop(day.stopId);
  }

  writeUrlState({ day: dayId });
  if (mapCtrl) mapCtrl.updateRouteState();
  renderListsAndDetail();
  if (commentsCtrl) commentsCtrl.syncCommentContextUI();
}

function selectLeg(legId, { focusMap = true, fromPlayback = false } = {}) {
  if (!legById[legId]) return;
  if (!fromPlayback && state.playing && mapCtrl) {
    mapCtrl.stopPlayback();
  }

  state.selectedLegId = legId;
  state.selectedStopId = null;
  state.selectedDayId = null;
  state.commentForceGeneral = false;

  if (focusMap && mapCtrl) mapCtrl.focusLeg(legId);
  writeUrlState({ leg: legId });
  if (mapCtrl) mapCtrl.updateRouteState();
  renderListsAndDetail();
  if (commentsCtrl) commentsCtrl.syncCommentContextUI();
}

function selectStop(stopId, { focusMap = true } = {}) {
  if (state.playing && mapCtrl) {
    mapCtrl.stopPlayback();
  }
  state.selectedStopId = stopId;
  state.selectedLegId = null;
  state.selectedDayId = null;
  state.commentForceGeneral = false;

  if (focusMap && mapCtrl) mapCtrl.focusStop(stopId);
  writeUrlState({ stop: stopId });
  if (mapCtrl) mapCtrl.updateRouteState();
  renderListsAndDetail();
  if (commentsCtrl) commentsCtrl.syncCommentContextUI();
}

function toggleDarkMode() {
  state.darkMode = !state.darkMode;
  document.documentElement.classList.toggle('dark', state.darkMode);
  localStorage.setItem(DARK_MODE_STORAGE_KEY, String(state.darkMode));
  syncThemeButton(true);
  if (mapCtrl) mapCtrl.setTheme(state.darkMode);
  renderListsAndDetail();
}

function toggle3DView() {
  state.is3D = mapCtrl.toggle3D();
  sync3DButton();
  showToast(state.is3D ? 'Vista 3D activada' : 'Vista 2D activada', 'info');
}

function jumpToCommentForm() {
  state.commentForceGeneral = false;
  commentsCtrl.syncCommentContextUI();
  document.getElementById('comments-section')?.scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => document.getElementById('comment-body')?.focus(), 300);
}

async function handleShareClick() {
  const ok = await copyShareUrl();
  const iconEl = document.getElementById('nav-share-icon');
  if (!ok || !iconEl) return;

  if (shareResetTimer) clearTimeout(shareResetTimer);
  iconEl.textContent = '';
  iconEl.className = 'inline-flex items-center text-[#34C759]';
  iconEl.appendChild(createIconEl('check', 'w-3.5 h-3.5'));

  shareResetTimer = setTimeout(() => {
    iconEl.textContent = '';
    iconEl.className = 'inline-flex items-center text-[#007AFF] dark:text-[#0A84FF]';
    iconEl.appendChild(createIconEl('share', 'w-3.5 h-3.5'));
  }, 1500);
}

function stepActiveElement(delta) {
  if (state.selectedDayId) {
    const cur = DAYS.findIndex(d => d.id === state.selectedDayId);
    const next = (cur + delta + DAYS.length) % DAYS.length;
    selectDay(DAYS[next].id, { toggleAccordion: false, focusMap: true });
    return;
  }
  const visible = LEGS.filter(l => modeMatchesFilter(l.mode, state.filter));
  if (visible.length === 0) return;
  const cur = visible.findIndex(l => l.id === state.selectedLegId);
  const base = cur < 0 ? 0 : cur;
  const next = (base + delta + visible.length) % visible.length;
  selectLeg(visible[next].id, { focusMap: true });
}

function syncPlayButton(playing) {
  state.playing = playing;
  const btn = document.getElementById('btn-play');
  if (btn) {
    btn.textContent = '';
    btn.appendChild(createIconEl(playing ? 'pause' : 'play', 'w-3 h-3'));
    const span = document.createElement('span');
    span.textContent = playing ? 'Pausar' : 'Recorrer';
    btn.appendChild(span);
  }

  const navPlayBtn = document.getElementById('nav-play');
  if (navPlayBtn) {
    navPlayBtn.textContent = '';
    navPlayBtn.appendChild(createIconEl(playing ? 'pause' : 'play', 'w-3 h-3'));
    navPlayBtn.setAttribute('aria-label', playing ? 'Pausar ruta' : 'Recorrer ruta');
  }
}

// Initialize Controllers
commentsCtrl = createCommentsController({
  state,
  onCountsChanged() {
    renderListsAndDetail();
  },
  onFocusTarget(targetType, targetId) {
    if (targetType === 'day') {
      syncSideTabUI('days');
      selectDay(targetId, { toggleAccordion: false, focusMap: true });
    } else if (targetType === 'leg') {
      syncSideTabUI('legs');
      selectLeg(targetId, { focusMap: true });
    } else if (targetType === 'stop') {
      selectStop(targetId, { focusMap: true });
    }
    if (bottomSheet) bottomSheet.expandToHalf();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
});

mapCtrl = createMapController({
  getState: () => state,
  onSelectLeg(legId, opts = {}) {
    selectLeg(legId, { focusMap: true, fromPlayback: Boolean(opts.fromPlayback) });
  },
  onSelectStop(stopId) {
    selectStop(stopId, { focusMap: true });
  },
  onPlaybackChange(playing) {
    syncPlayButton(playing);
  }
});

paletteCtrl = createCommandPalette({
  getState: () => state,
  onSelectDay(dayId) {
    syncSideTabUI('days');
    selectDay(dayId, { toggleAccordion: false, focusMap: true });
    if (bottomSheet) bottomSheet.expandToHalf();
    document.getElementById('map-section')?.scrollIntoView({ behavior: 'smooth' });
  },
  onSelectLeg(legId) {
    syncSideTabUI('legs');
    selectLeg(legId, { focusMap: true });
    document.getElementById('map-section')?.scrollIntoView({ behavior: 'smooth' });
  },
  onSelectStop(stopId) {
    selectStop(stopId, { focusMap: true });
    document.getElementById('map-section')?.scrollIntoView({ behavior: 'smooth' });
  },
  onSelectPoi(poi) {
    mapCtrl.focusCoords(poi.coords, 15.4);
    document.getElementById('map-section')?.scrollIntoView({ behavior: 'smooth' });
    showToast(`Enfocando: ${poi.name}`, 'info');
  },
  onAction(action) {
    if (action === 'toggle3d') toggle3DView();
    else if (action === 'toggleTheme') toggleDarkMode();
    else if (action === 'togglePlay') mapCtrl.togglePlayback();
    else if (action === 'jumpComment') jumpToCommentForm();
    else if (action === 'share') handleShareClick();
    else if (action === 'fitAll') mapCtrl.fitAllStops(true);
  }
});

// Wire UI Controls
syncThemeButton(false);
sync3DButton();
syncPlayButton(false);

document.getElementById('theme-toggle')?.addEventListener('click', toggleDarkMode);
document.getElementById('nav-share')?.addEventListener('click', handleShareClick);
document.getElementById('nav-search')?.addEventListener('click', () => paletteCtrl.open());
document.getElementById('nav-active-trigger')?.addEventListener('click', () => paletteCtrl.open());
document.getElementById('nav-3d')?.addEventListener('click', toggle3DView);
document.getElementById('nav-play')?.addEventListener('click', () => mapCtrl.togglePlayback());

document.getElementById('map-3d-toggle')?.addEventListener('click', toggle3DView);
document.getElementById('map-compass')?.addEventListener('click', () => mapCtrl.resetNorth());
document.getElementById('zoom-in')?.addEventListener('click', () => mapCtrl.zoomIn());
document.getElementById('zoom-out')?.addEventListener('click', () => mapCtrl.zoomOut());
document.getElementById('zoom-reset')?.addEventListener('click', () => mapCtrl.fitAllStops(true));

document.getElementById('btn-prev')?.addEventListener('click', () => stepActiveElement(-1));
document.getElementById('btn-next')?.addEventListener('click', () => stepActiveElement(1));
document.getElementById('btn-play')?.addEventListener('click', () => mapCtrl.togglePlayback());
document.getElementById('nav-prev')?.addEventListener('click', () => stepActiveElement(-1));
document.getElementById('nav-next')?.addEventListener('click', () => stepActiveElement(1));

function applyTransportFilter(filterName) {
  state.filter = filterName;
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(b => {
    const active = b.dataset.filter === state.filter;
    b.setAttribute('aria-pressed', active ? 'true' : 'false');
    b.className = `filter-btn apple-btn px-3 py-1 rounded-full text-xs ${
      active ? 'font-semibold text-[#1D1D1F] dark:text-white' : 'font-medium text-[#6E6E73] dark:text-[#98989D]'
    }`;
  });
  if (filterBtns[0]) updateSegmentedGroup(filterBtns[0].parentElement);

  const visible = LEGS.filter(l => modeMatchesFilter(l.mode, state.filter));
  if (visible.length && !visible.some(l => l.id === state.selectedLegId)) {
    state.selectedLegId = visible[0].id;
    state.selectedStopId = null;
    state.selectedDayId = null;
  }
  mapCtrl.updateRouteState();
  renderListsAndDetail();
  commentsCtrl.syncCommentContextUI();
}

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    applyTransportFilter(btn.dataset.filter);
  });
});

document.querySelectorAll('[data-kpi-action]').forEach(btn => {
  btn.addEventListener('click', () => {
    const action = btn.dataset.kpiAction;
    if (action === 'days') {
      syncSideTabUI('days');
      renderListsAndDetail();
      if (bottomSheet) bottomSheet.expandToHalf();
    } else if (action === 'legs') {
      syncSideTabUI('legs');
      if (bottomSheet) bottomSheet.expandToHalf();
    } else if (action === 'train') {
      applyTransportFilter('train');
      showToast('Filtrado: solo trenes (7)', 'info');
    } else if (action === 'flight') {
      applyTransportFilter('flight');
      showToast('Filtrado: solo vuelos (2)', 'info');
    } else if (action === 'all') {
      applyTransportFilter('all');
      mapCtrl.fitAllStops(true);
    }
  });
});

document.querySelectorAll('.preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    mapCtrl.focusPreset(btn.dataset.preset);
  });
});

document.getElementById('tab-legs')?.addEventListener('click', () => syncSideTabUI('legs'));
document.getElementById('tab-days')?.addEventListener('click', () => {
  syncSideTabUI('days');
  renderListsAndDetail();
});

document.getElementById('legs-list')?.addEventListener('click', (e) => {
  const btn = e.target.closest('.leg-item');
  if (btn) selectLeg(btn.dataset.legId, { focusMap: true });
});

document.getElementById('days-list')?.addEventListener('click', (e) => {
  const btn = e.target.closest('.day-item');
  if (btn) selectDay(btn.dataset.dayId, { toggleAccordion: true, focusMap: true });
});

document.getElementById('route-strip')?.addEventListener('click', (e) => {
  const btn = e.target.closest('.strip-stop');
  if (btn) selectStop(btn.dataset.stopId, { focusMap: true });
});

document.getElementById('btn-jump-comment')?.addEventListener('click', jumpToCommentForm);

document.getElementById('toggle-general-context')?.addEventListener('click', () => {
  state.commentForceGeneral = !state.commentForceGeneral;
  commentsCtrl.syncCommentContextUI();
});

document.querySelectorAll('.comment-filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    state.commentFilter = btn.dataset.commentFilter;
    document.querySelectorAll('.comment-filter-btn').forEach(b => {
      const active = b.dataset.commentFilter === state.commentFilter;
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
      b.className = `comment-filter-btn apple-btn px-3 py-1 rounded-full text-xs ${
        active ? 'font-semibold text-[#1D1D1F] dark:text-white' : 'font-medium text-[#6E6E73] dark:text-[#98989D]'
      }`;
    });
    updateSegmentedGroup(btn.parentElement);
    commentsCtrl.renderCommentsList();
  });
});

document.getElementById('toggle-updates-btn')?.addEventListener('click', () => {
  const drawer = document.getElementById('updates-drawer');
  const btn = document.getElementById('toggle-updates-btn');
  if (!drawer) return;
  const willOpen = drawer.classList.contains('hidden');
  drawer.classList.toggle('hidden', !willOpen);
  if (btn) btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
});

// Keyboard Shortcuts
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    paletteCtrl.toggle();
    return;
  }

  const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
  const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable);

  if (e.key === 'Escape') {
    if (paletteCtrl.isOpen()) {
      paletteCtrl.close();
      return;
    }
    const modal = document.getElementById('shortcuts-modal');
    if (modal && !modal.classList.contains('hidden')) {
      toggleShortcutsModal(false);
      return;
    }
    const drawer = document.getElementById('updates-drawer');
    if (drawer && !drawer.classList.contains('hidden')) {
      drawer.classList.add('hidden');
      return;
    }
    if (state.expandedDayId) {
      state.expandedDayId = null;
      renderListsAndDetail();
    }
    return;
  }

  if (paletteCtrl.isOpen()) return;
  if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

  if (e.key === '/') {
    e.preventDefault();
    paletteCtrl.open();
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    stepActiveElement(-1);
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    stepActiveElement(1);
  } else if (e.code === 'Space') {
    e.preventDefault();
    mapCtrl.togglePlayback();
  } else if (e.key === 'c' || e.key === 'C') {
    e.preventDefault();
    jumpToCommentForm();
  } else if (e.key === 'd' || e.key === 'D') {
    e.preventDefault();
    toggleDarkMode();
  } else if (e.key === '3') {
    e.preventDefault();
    toggle3DView();
  } else if (e.key === '?') {
    e.preventDefault();
    toggleShortcutsModal();
  }
});

// Apply initial URL deep-link if present
const initialTarget = readUrlState();
if (initialTarget) {
  if (initialTarget.type === 'day') {
    syncSideTabUI('days');
    selectDay(initialTarget.id, { toggleAccordion: false, focusMap: false });
  } else if (initialTarget.type === 'leg') {
    syncSideTabUI('legs');
    selectLeg(initialTarget.id, { focusMap: false });
  } else if (initialTarget.type === 'stop') {
    selectStop(initialTarget.id, { focusMap: false });
  }
} else {
  renderListsAndDetail();
  commentsCtrl.syncCommentContextUI();
}

initFloatingNav();
initSegmentedControls();
initScrollSpy();
initShortcutsModal();

commentsCtrl.loadComments();
commentsCtrl.loadUpdates();
