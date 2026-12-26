import { DARK_MODE_STORAGE_KEY } from './data.js';
import { createCommentsController } from './comments.js';
import {
  modeMatchesFilter,
  renderDaysList,
  renderDetailPanel,
  renderLegsList,
  renderRouteStrip
} from './days.js';
import { createDesignerController } from './designer.js';
import { createMapController } from './map.js';
import { createCommandPalette } from './palette.js';
import { createTripStore } from './store.js';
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
let designerCtrl;
let shareResetTimer = null;
let activeMapPreset = 'full';

const store = createTripStore({
  onChange() {
    syncDynamicCounters();
  }
});

function syncTripMetaUI() {
  const meta = store.getTrip().meta || {};
  const titleEl = document.getElementById('trip-title');
  if (titleEl && meta.title) titleEl.textContent = meta.title;

  const datesEl = document.getElementById('trip-dates-label');
  if (datesEl && meta.datesLabel) datesEl.textContent = meta.datesLabel;

  const flightsEl = document.getElementById('trip-flights-label');
  if (flightsEl) {
    flightsEl.textContent = meta.flightsLabel || '';
    flightsEl.classList.toggle('hidden', !meta.flightsLabel);
  }

  if (meta.title) {
    document.title = `${meta.title} — Mapa 3D, Cronograma y Revisión`;
  }

  const currBtn = document.getElementById('btn-currency-toggle');
  if (currBtn) {
    currBtn.textContent = meta.currency === 'MXN' ? '$ MXN' : '€ EUR';
  }
}

function renderMapPresets() {
  const wrap = document.getElementById('map-presets');
  if (!wrap) return;
  wrap.textContent = '';

  const trip = store.getTrip();
  const countries = [];
  const seen = new Set();
  trip.stops.forEach(s => {
    const c = (s.country || '').trim();
    if (!c) return;
    const key = c.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      countries.push(c);
    }
  });

  const presets = [['full', 'Ruta completa']];
  countries.forEach(c => {
    presets.push([`country:${c}`, c]);
    if (c.toLowerCase() === 'italia' && store.getStopById('napoles') && store.getStopById('sorrento')) {
      presets.push(['campania', 'Campania']);
    }
  });

  const paintPresetBtns = () => {
    wrap.querySelectorAll('.preset-btn').forEach(b => {
      const isActive = b.dataset.preset === activeMapPreset;
      b.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      b.className = isActive
        ? 'preset-btn glass-button touch-target-row shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-caption font-semibold bg-accent-solid hover:bg-accent-solid-hover text-white border-transparent'
        : 'preset-btn glass-button touch-target-row shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-caption font-medium';
    });
  };

  presets.forEach(([key, label]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.preset = key;
    btn.textContent = label;
    btn.addEventListener('click', () => {
      activeMapPreset = key;
      paintPresetBtns();
      if (mapCtrl) mapCtrl.focusPreset(key);
    });
    wrap.appendChild(btn);
  });

  if (!presets.some(([key]) => key === activeMapPreset)) {
    activeMapPreset = 'full';
  }
  paintPresetBtns();
}

function syncDynamicCounters() {
  const m = store.computeMetrics();
  syncTripMetaUI();

  const kpiNights = document.getElementById('kpi-nights');
  if (kpiNights) kpiNights.textContent = `${m.totalNights} ${m.totalNights === 1 ? 'noche' : 'noches'}`;

  const kpiTrains = document.getElementById('kpi-trains');
  if (kpiTrains) kpiTrains.textContent = `${m.trainLegs} ${m.trainLegs === 1 ? 'tramo' : 'tramos'}`;

  const kpiFlights = document.getElementById('kpi-flights');
  if (kpiFlights) kpiFlights.textContent = `${m.flightLegs} ${m.flightLegs === 1 ? 'vuelo' : 'directos'}`;

  const kpiTransit = document.getElementById('kpi-transit');
  if (kpiTransit) kpiTransit.textContent = m.transitLabel;

  const kpiCost = document.getElementById('kpi-cost');
  if (kpiCost) kpiCost.textContent = m.costLabel;

  const kpiCostSub = document.getElementById('kpi-cost-sub');
  if (kpiCostSub) kpiCostSub.textContent = m.costBreakdownLabel;

  const legsKpiBtn = document.querySelector('[data-kpi-action="legs"]');
  if (legsKpiBtn) legsKpiBtn.title = `Presupuesto: ${m.costBreakdownLabel}`;

  const daysKpiBtn = document.querySelector('[data-kpi-action="days"]');
  if (daysKpiBtn) daysKpiBtn.title = `Ver desglose por días (${m.totalDays})`;

  const fAll = document.querySelector('.filter-btn[data-filter="all"]');
  if (fAll) fAll.textContent = `Todos (${m.totalLegs})`;

  const fTrain = document.querySelector('.filter-btn[data-filter="train"]');
  if (fTrain) fTrain.textContent = `Trenes (${m.trainLegs})`;

  const fFlight = document.querySelector('.filter-btn[data-filter="flight"]');
  if (fFlight) fFlight.textContent = `Vuelos (${m.flightLegs})`;

  const tabLegs = document.getElementById('tab-legs');
  if (tabLegs) tabLegs.textContent = `Tramos (${m.totalLegs})`;

  const tabDays = document.getElementById('tab-days');
  if (tabDays) tabDays.textContent = `Por días (${m.totalDays})`;

  requestAnimationFrame(() => refreshAllSegmentedControls());
}

syncDynamicCounters();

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
    icon.appendChild(createIconEl('sun', 'w-3.5 h-3.5 text-status-warning'));
    label.textContent = 'Modo claro';
  } else {
    icon.appendChild(createIconEl('moon', 'w-3.5 h-3.5 text-status-indigo'));
    label.textContent = 'Modo nocturno';
  }
}

function sync3DButton() {
  const activeCls = 'bg-accent-solid hover:bg-accent-solid-hover text-white shadow-glass-card';
  const inactiveCls = 'hover:bg-black/5 dark:hover:bg-white/10 text-ink-primary';

  const mapBtn = document.getElementById('map-3d-toggle');
  if (mapBtn) {
    mapBtn.setAttribute('aria-pressed', state.is3D ? 'true' : 'false');
    mapBtn.className = `apple-btn w-9 h-9 sm:w-8 sm:h-8 flex items-center justify-center rounded-ui-md text-micro font-bold transition ${
      state.is3D ? activeCls : inactiveCls
    }`;
  }

  const navBtn = document.getElementById('nav-3d');
  if (navBtn) {
    navBtn.setAttribute('aria-pressed', state.is3D ? 'true' : 'false');
    navBtn.className = `apple-btn hidden sm:inline-flex px-2.5 py-1 rounded-full text-micro font-bold transition ${
      state.is3D ? activeCls : inactiveCls
    }`;
  }
}

function syncNavbarContext() {
  const dot = document.getElementById('nav-context-dot');
  const mobileDot = document.getElementById('mobile-nav-dot');
  const mobileCtx = document.getElementById('mobile-nav-context');
  const desktopCtx = document.getElementById('nav-active-context');
  const progress = document.getElementById('nav-progress-fill');
  const trip = store.getTrip();

  let color = 'var(--accent)';
  let pct = 11;

  if (state.selectedDayId) {
    const day = store.getDayById(state.selectedDayId);
    if (day && trip.days.length) {
      color = 'var(--color-indigo)';
      pct = Math.max(6, Math.round((day.num / trip.days.length) * 100));
    }
  } else if (state.selectedLegId) {
    const leg = store.getLegById(state.selectedLegId);
    if (leg && trip.legs.length) {
      color = leg.mode === 'flight' ? 'var(--color-warning)' : (leg.mode === 'highspeed' ? 'var(--accent)' : 'var(--color-success)');
      pct = Math.max(10, Math.round((leg.index / trip.legs.length) * 100));
    }
  } else if (state.selectedStopId) {
    const stop = store.getStopById(state.selectedStopId);
    if (stop && trip.stops.length) {
      color = 'var(--color-indigo)';
      pct = Math.max(10, Math.round((stop.order / trip.stops.length) * 100));
    }
  }

  if (dot) dot.style.backgroundColor = color;
  if (mobileDot) mobileDot.style.backgroundColor = color;
  if (mobileCtx && desktopCtx) mobileCtx.textContent = desktopCtx.textContent;
  if (progress) progress.style.width = `${pct}%`;
}

const staleTabs = { legs: true, days: true };

function renderActiveSideList() {
  const getCount = commentsCtrl ? commentsCtrl.getOpenCommentCount : () => 0;
  if (state.sideTab === 'legs') {
    renderLegsList(
      state,
      store,
      getCount,
      (legId) => {
        if (designerCtrl) designerCtrl.open('legs', legId);
      },
      () => applyTransportFilter('all')
    );
    staleTabs.legs = false;
  } else {
    renderDaysList(state, store, getCount, {
      onSelectStop: selectStop,
      onChangeCategory(catKey) {
        state.scheduleCategory = catKey;
        staleTabs.days = true;
        renderActiveSideList();
        syncNavbarContext();
      },
      onEditSchedule(dayId) {
        if (designerCtrl) designerCtrl.open('schedule', dayId);
      },
      onAfterRender() {
        initSegmentedControls(document.getElementById('days-list'));
        refreshAllSegmentedControls();
      }
    });
    staleTabs.days = false;
  }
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

  tabLegs.className = `side-tab apple-btn touch-target-row flex-1 sm:flex-none px-3 py-1.5 sm:py-1 rounded-full text-caption whitespace-nowrap ${
    isLegs ? 'font-semibold text-ink-primary' : 'font-medium text-ink-secondary'
  }`;
  tabDays.className = `side-tab apple-btn touch-target-row flex-1 sm:flex-none px-3 py-1.5 sm:py-1 rounded-full text-caption whitespace-nowrap ${
    !isLegs ? 'font-semibold text-ink-primary' : 'font-medium text-ink-secondary'
  }`;

  updateSegmentedGroup(tabLegs.parentElement);

  if (staleTabs[tabName] && commentsCtrl) {
    renderActiveSideList();
  }
}

function renderListsAndDetail() {
  renderDetailPanel(state, store, (tab, id) => {
    if (designerCtrl) designerCtrl.open(tab, id);
  });
  staleTabs.legs = true;
  staleTabs.days = true;
  renderActiveSideList();
  renderRouteStrip(state, store);
  syncNavbarContext();
}

function selectDay(dayId, { toggleAccordion = true, focusMap = true } = {}) {
  const day = store.getDayById(dayId);
  if (!day) return;

  if (toggleAccordion) {
    state.expandedDayId = state.expandedDayId === dayId ? null : dayId;
  } else {
    state.expandedDayId = dayId;
  }

  state.selectedDayId = dayId;
  state.commentForceGeneral = false;

  if (day.legId && store.getLegById(day.legId)) {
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
  if (!store.getLegById(legId)) return;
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
  if (!store.getStopById(stopId)) return;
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
  iconEl.className = 'inline-flex items-center text-status-success';
  iconEl.appendChild(createIconEl('check', 'w-3.5 h-3.5'));

  shareResetTimer = setTimeout(() => {
    iconEl.textContent = '';
    iconEl.className = 'inline-flex items-center text-accent';
    iconEl.appendChild(createIconEl('share', 'w-3.5 h-3.5'));
  }, 1500);
}

function stepActiveElement(delta) {
  const trip = store.getTrip();
  if (state.selectedDayId) {
    const cur = trip.days.findIndex(d => d.id === state.selectedDayId);
    if (trip.days.length === 0) return;
    const base = cur < 0 ? 0 : cur;
    const next = (base + delta + trip.days.length) % trip.days.length;
    selectDay(trip.days[next].id, { toggleAccordion: false, focusMap: true });
    return;
  }
  const visible = trip.legs.filter(l => modeMatchesFilter(l.mode, state.filter));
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

function ensureValidSelection() {
  const trip = store.getTrip();
  if (state.selectedDayId && !store.getDayById(state.selectedDayId)) {
    state.selectedDayId = null;
    state.expandedDayId = null;
  }
  if (state.selectedLegId && !store.getLegById(state.selectedLegId)) {
    state.selectedLegId = null;
  }
  if (state.selectedStopId && !store.getStopById(state.selectedStopId)) {
    state.selectedStopId = null;
  }
  if (!state.selectedDayId && !state.selectedLegId && !state.selectedStopId) {
    if (trip.legs[0]) state.selectedLegId = trip.legs[0].id;
    else if (trip.stops[0]) state.selectedStopId = trip.stops[0].id;
    else if (trip.days[0]) state.selectedDayId = trip.days[0].id;
  }
}

function onTripMutated({ resetSelection = false, focusStopId = null, focusLegId = null, focusDayId = null, rebuildMap = false } = {}) {
  if (resetSelection) {
    const trip = store.getTrip();
    state.selectedLegId = trip.legs[0]?.id || null;
    state.selectedStopId = state.selectedLegId ? null : (trip.stops[0]?.id || null);
    state.selectedDayId = null;
    state.expandedDayId = null;
  } else if (focusStopId && store.getStopById(focusStopId)) {
    state.selectedStopId = focusStopId;
    state.selectedLegId = null;
    state.selectedDayId = null;
  } else if (focusLegId && store.getLegById(focusLegId)) {
    state.selectedLegId = focusLegId;
    state.selectedStopId = null;
    state.selectedDayId = null;
  } else if (focusDayId && store.getDayById(focusDayId)) {
    const day = store.getDayById(focusDayId);
    state.selectedDayId = focusDayId;
    state.expandedDayId = focusDayId;
    state.selectedLegId = day?.legId || null;
    state.selectedStopId = state.selectedLegId ? null : (day?.stopId || null);
  }

  ensureValidSelection();
  syncDynamicCounters();
  renderMapPresets();

  if (mapCtrl) {
    if (rebuildMap) mapCtrl.rebuildRoute();
    else mapCtrl.updateRouteState();

    if (focusStopId && store.getStopById(focusStopId)) mapCtrl.focusStop(focusStopId);
    else if (focusLegId && store.getLegById(focusLegId)) mapCtrl.focusLeg(focusLegId);
  }

  renderListsAndDetail();
  if (commentsCtrl) {
    commentsCtrl.syncCommentContextUI();
    if (state.dbAvailable) commentsCtrl.loadUpdates();
  }
}

// Initialize Controllers
commentsCtrl = createCommentsController({
  state,
  store,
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
  store,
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

designerCtrl = createDesignerController({
  store,
  mapCtrl,
  onTripMutated,
  getActiveSelection() {
    return {
      stopId: state.selectedStopId,
      legId: state.selectedLegId,
      dayId: state.selectedDayId || state.expandedDayId
    };
  }
});

paletteCtrl = createCommandPalette({
  getState: () => state,
  store,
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
    if (action === 'openDesigner') designerCtrl.open('stops');
    else if (action === 'openBudget') designerCtrl.open('budget');
    else if (action === 'toggleCurrency') {
      store.toggleCurrency().then(() => {
        onTripMutated({});
        showToast(`Moneda cambiada a ${store.getTrip().meta.currency}`, 'info');
      });
    }
    else if (action === 'toggle3d') toggle3DView();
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
document.getElementById('nav-prev')?.addEventListener('click', () => stepActiveElement(-1));
document.getElementById('nav-next')?.addEventListener('click', () => stepActiveElement(1));
document.getElementById('mobile-nav-prev')?.addEventListener('click', () => stepActiveElement(-1));
document.getElementById('mobile-nav-next')?.addEventListener('click', () => stepActiveElement(1));
document.getElementById('mobile-nav-trigger')?.addEventListener('click', () => paletteCtrl.open());

// Mobile bottom navigation bar (< 1024px)
function setActiveMobileNav(key) {
  document.querySelectorAll('[data-mobile-nav]').forEach(el => {
    el.setAttribute('aria-current', el.dataset.mobileNav === key ? 'true' : 'false');
  });
}

document.querySelectorAll('[data-mobile-nav]').forEach(btn => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.mobileNav;
    if (key === 'map') {
      setActiveMobileNav('map');
      document.getElementById('map-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (key === 'legs') {
      syncSideTabUI('legs');
      setActiveMobileNav('legs');
      document.getElementById('itinerary-list-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (key === 'days') {
      syncSideTabUI('days');
      setActiveMobileNav('days');
      document.getElementById('itinerary-list-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (key === 'comments') {
      setActiveMobileNav('comments');
      document.getElementById('comments-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (key === 'designer') {
      designerCtrl.open('stops');
    }
  });
});

// Keep mobile context text synced whenever desktop context label changes
const desktopCtxEl = document.getElementById('nav-active-context');
if (desktopCtxEl && typeof MutationObserver !== 'undefined') {
  const ctxObserver = new MutationObserver(() => {
    const mCtx = document.getElementById('mobile-nav-context');
    if (mCtx) mCtx.textContent = desktopCtxEl.textContent;
  });
  ctxObserver.observe(desktopCtxEl, { childList: true, characterData: true, subtree: true });
}
document.getElementById('nav-play')?.addEventListener('click', () => mapCtrl.togglePlayback());
document.getElementById('nav-designer')?.addEventListener('click', () => designerCtrl.open('stops'));
document.getElementById('btn-open-designer')?.addEventListener('click', () => designerCtrl.open('stops', 'new'));
document.getElementById('btn-currency-toggle')?.addEventListener('click', async () => {
  await store.toggleCurrency();
  onTripMutated({});
  showToast(`Moneda cambiada a ${store.getTrip().meta.currency}`, 'info');
});
document.getElementById('nav-3d')?.addEventListener('click', toggle3DView);

document.getElementById('map-3d-toggle')?.addEventListener('click', toggle3DView);
document.getElementById('map-compass')?.addEventListener('click', () => mapCtrl.resetNorth());
document.getElementById('zoom-in')?.addEventListener('click', () => mapCtrl.zoomIn());
document.getElementById('zoom-out')?.addEventListener('click', () => mapCtrl.zoomOut());
document.getElementById('zoom-reset')?.addEventListener('click', () => mapCtrl.fitAllStops(true));

document.getElementById('btn-prev')?.addEventListener('click', () => stepActiveElement(-1));
document.getElementById('btn-next')?.addEventListener('click', () => stepActiveElement(1));
document.getElementById('btn-play')?.addEventListener('click', () => mapCtrl.togglePlayback());

function applyTransportFilter(filterName) {
  state.filter = filterName;
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(b => {
    const active = b.dataset.filter === state.filter;
    b.setAttribute('aria-pressed', active ? 'true' : 'false');
    b.className = `filter-btn apple-btn touch-target-row flex-1 sm:flex-none px-3 py-1.5 sm:py-1 rounded-full text-caption whitespace-nowrap ${
      active ? 'font-semibold text-ink-primary' : 'font-medium text-ink-secondary'
    }`;
  });
  if (filterBtns[0]) updateSegmentedGroup(filterBtns[0].parentElement);

  const visible = store.getTrip().legs.filter(l => modeMatchesFilter(l.mode, state.filter));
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
    const m = store.computeMetrics();
    if (action === 'days') {
      syncSideTabUI('days');
      renderListsAndDetail();
      if (bottomSheet) bottomSheet.expandToHalf();
    } else if (action === 'legs') {
      syncSideTabUI('legs');
      if (bottomSheet) bottomSheet.expandToHalf();
    } else if (action === 'train') {
      applyTransportFilter('train');
      showToast(`Filtrado: solo trenes (${m.trainLegs})`, 'info');
    } else if (action === 'flight') {
      applyTransportFilter('flight');
      showToast(`Filtrado: solo vuelos (${m.flightLegs})`, 'info');
    } else if (action === 'all') {
      applyTransportFilter('all');
      mapCtrl.fitAllStops(true);
    }
  });
});

document.getElementById('tab-legs')?.addEventListener('click', () => syncSideTabUI('legs'));
document.getElementById('tab-days')?.addEventListener('click', () => syncSideTabUI('days'));

document.getElementById('legs-list')?.addEventListener('click', (e) => {
  if (e.target.closest('.leg-edit-btn')) return;
  const btn = e.target.closest('.leg-item');
  if (btn) selectLeg(btn.dataset.legId, { focusMap: true });
});

document.getElementById('days-list')?.addEventListener('click', (e) => {
  if (e.target.closest('button') && !e.target.closest('.day-item')) return;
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
      b.className = `comment-filter-btn apple-btn touch-target-row px-3 py-1.5 sm:py-1 rounded-full text-caption whitespace-nowrap ${
        active ? 'font-semibold text-ink-primary' : 'font-medium text-ink-secondary'
      }`;
    });
    updateSegmentedGroup(btn.parentElement);
    commentsCtrl.renderCommentsList();
  });
});

function setUpdatesDrawerOpen(willOpen) {
  const drawer = document.getElementById('updates-drawer');
  const btn = document.getElementById('toggle-updates-btn');
  if (!drawer) return;
  drawer.classList.toggle('open', willOpen);
  drawer.classList.toggle('pointer-events-none', !willOpen);
  drawer.setAttribute('aria-hidden', willOpen ? 'false' : 'true');
  if (btn) btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
}

document.getElementById('toggle-updates-btn')?.addEventListener('click', () => {
  const drawer = document.getElementById('updates-drawer');
  if (!drawer) return;
  setUpdatesDrawerOpen(!drawer.classList.contains('open'));
});

// Keyboard Shortcuts
document.addEventListener('keydown', async (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (designerCtrl.isOpen()) designerCtrl.close();
    paletteCtrl.toggle();
    return;
  }

  const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
  const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable);

  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !isTyping) {
    e.preventDefault();
    const res = await store.undo();
    if (res.undone) {
      onTripMutated({ rebuildMap: true });
      showToast('Último cambio revertido', 'info');
    }
    return;
  }

  if (e.key === 'Escape') {
    if (paletteCtrl.isOpen()) {
      paletteCtrl.close();
      return;
    }
    if (designerCtrl.isOpen()) {
      designerCtrl.close();
      return;
    }
    const modal = document.getElementById('shortcuts-modal');
    if (modal && !modal.classList.contains('hidden')) {
      toggleShortcutsModal(false);
      return;
    }
    const drawer = document.getElementById('updates-drawer');
    if (drawer && drawer.classList.contains('open')) {
      setUpdatesDrawerOpen(false);
      return;
    }
    if (state.expandedDayId) {
      state.expandedDayId = null;
      renderListsAndDetail();
    }
    return;
  }

  if (paletteCtrl.isOpen() || designerCtrl.isOpen()) return;
  if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

  if (e.key === '/') {
    e.preventDefault();
    paletteCtrl.open();
  } else if (e.key === 'e' || e.key === 'E') {
    e.preventDefault();
    designerCtrl.open('stops');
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

async function initApp() {
  await store.loadTrip();
  ensureValidSelection();
  syncDynamicCounters();
  renderMapPresets();

  const initialTarget = readUrlState(store);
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

  mapCtrl.rebuildRoute();
  renderMapPresets();

  initFloatingNav();
  initSegmentedControls();
  initScrollSpy();
  initShortcutsModal();

  commentsCtrl.loadComments();
  commentsCtrl.loadUpdates();
}

initApp();

if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
