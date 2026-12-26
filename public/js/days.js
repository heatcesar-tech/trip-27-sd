import { SCHED_CATEGORIES } from './data.js';
import { createIconEl } from './ui.js';

function parseMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function formatDuration(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} h`;
  return `${h} h ${m} min`;
}

export function modeMatchesFilter(mode, filter) {
  if (filter === 'all') return true;
  if (filter === 'flight') return mode === 'flight';
  return mode === 'highspeed' || mode === 'regional';
}

export function renderDetailPanel(state, store, onEditAction) {
  const el = document.getElementById('detail-content');
  if (!el) return;
  el.textContent = '';

  const makeEditBtn = (label, onClick) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'glass-button touch-target px-2.5 py-1 rounded-full text-micro text-accent';
    btn.appendChild(createIconEl('edit', 'w-3 h-3'));
    const s = document.createElement('span');
    s.textContent = label;
    btn.appendChild(s);
    btn.addEventListener('click', onClick);
    return btn;
  };

  if (state.selectedDayId) {
    const day = store.getDayById(state.selectedDayId);
    if (!day) return;

    const header = document.createElement('div');
    header.className = 'flex items-center justify-between gap-2 flex-wrap';
    const leftH = document.createElement('div');
    leftH.className = 'flex items-center gap-2 flex-wrap';
    const pill = document.createElement('span');
    pill.className = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-caption font-semibold bg-[#1D1D1F] dark:bg-[#F5F5F7] text-white dark:text-[#1D1D1F]';
    pill.textContent = `Día ${day.num} · ${day.date}`;
    const city = document.createElement('span');
    city.className = 'text-caption font-semibold text-accent';
    city.textContent = day.city;
    leftH.appendChild(pill);
    leftH.appendChild(city);
    header.appendChild(leftH);

    if (onEditAction) {
      header.appendChild(makeEditBtn('Editar día', () => onEditAction('schedule', day.id)));
    }

    const body = document.createElement('div');
    body.className = 'mt-3 space-y-2 text-caption text-ink-secondary';

    [
      ['Bloque AM', day.am],
      ['Bloque PM y Mantenimiento', day.pm]
    ].forEach(([lbl, txt]) => {
      const box = document.createElement('div');
      box.className = 'glass-card rounded-ui-md p-2.5';
      const title = document.createElement('div');
      title.className = 'text-micro font-semibold uppercase tracking-wider text-ink-muted';
      title.textContent = lbl;
      const p = document.createElement('p');
      p.className = 'mt-0.5 text-ink-primary';
      p.textContent = txt;
      box.appendChild(title);
      box.appendChild(p);
      body.appendChild(box);
    });

    [
      ['Traslado', day.transit],
      ['Notas', day.notes]
    ].forEach(([lbl, txt]) => {
      const p = document.createElement('p');
      const strong = document.createElement('strong');
      strong.className = 'text-ink-primary';
      strong.textContent = `${lbl}: `;
      p.appendChild(strong);
      p.appendChild(document.createTextNode(txt));
      body.appendChild(p);
    });

    el.appendChild(header);
    el.appendChild(body);
  } else if (state.selectedLegId) {
    const leg = store.getLegById(state.selectedLegId);
    if (!leg) return;
    const fromStop = store.getStopById(leg.from);
    const toStop = store.getStopById(leg.to);
    if (!fromStop || !toStop) return;

    const badgeCls = leg.mode === 'flight'
      ? 'glass-badge glass-badge-warning'
      : (leg.mode === 'highspeed'
        ? 'glass-badge glass-badge-accent'
        : 'glass-badge glass-badge-success');

    const top = document.createElement('div');
    top.className = 'flex items-center justify-between gap-2 flex-wrap';
    const badge = document.createElement('span');
    badge.className = badgeCls;
    badge.textContent = leg.modeLabel;
    const rightTop = document.createElement('div');
    rightTop.className = 'flex items-center gap-2';
    const date = document.createElement('span');
    date.className = 'text-caption font-semibold text-ink-secondary';
    date.textContent = leg.date;
    rightTop.appendChild(date);
    if (onEditAction) {
      rightTop.appendChild(makeEditBtn('Editar', () => onEditAction('legs', leg.id)));
    }
    top.appendChild(badge);
    top.appendChild(rightTop);

    const h3 = document.createElement('h3');
    h3.className = 'text-heading font-bold text-ink-primary mt-2';
    h3.textContent = `${fromStop.name} → ${toStop.name}`;

    const grid = document.createElement('div');
    grid.className = 'grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3';
    [
      ['En ruta', leg.transitTime, false],
      ['Puerta a puerta', leg.doorToDoor, false],
      ['Costo est.', store.formatMoneyRange(leg.costMin, leg.costMax), true]
    ].forEach(([lbl, val, isCost]) => {
      const box = document.createElement('div');
      box.className = isCost
        ? 'glass-card rounded-ui-md p-2.5 sm:p-2 col-span-2 sm:col-span-1 border-status-success/25'
        : 'glass-card rounded-ui-md p-2.5 sm:p-2';
      const l = document.createElement('div');
      l.className = isCost
        ? 'text-micro text-status-success font-medium'
        : 'text-micro text-ink-muted font-medium';
      l.textContent = lbl;
      const v = document.createElement('div');
      v.className = isCost
        ? 'text-caption sm:text-body font-bold tabular-nums text-status-success'
        : 'text-caption sm:text-body font-bold tabular-nums text-ink-primary';
      v.textContent = val;
      box.appendChild(l);
      box.appendChild(v);
      grid.appendChild(box);
    });

    const notes = document.createElement('p');
    notes.className = 'text-caption text-ink-secondary mt-3 leading-relaxed';
    notes.textContent = leg.notes;

    const dest = document.createElement('div');
    dest.className = 'mt-3 pt-3 border-t border-black/5 dark:border-white/10 space-y-1 text-caption text-ink-secondary';
    const destTitle = document.createElement('div');
    destTitle.className = 'text-micro font-semibold uppercase tracking-wider text-ink-muted';
    destTitle.textContent = `En destino (${toStop.name})`;
    dest.appendChild(destTitle);

    const destFields = [
      ['Foco', toStop.focus],
      ['Café', toStop.coffee],
      ['Físico', toStop.fitness]
    ];
    if (toStop.hotel) {
      destFields.unshift(['Hospedaje', toStop.hotel]);
    }
    destFields.forEach(([lbl, val]) => {
      const p = document.createElement('p');
      const s = document.createElement('strong');
      s.className = 'text-ink-primary';
      s.textContent = `${lbl}: `;
      p.appendChild(s);
      p.appendChild(document.createTextNode(val));
      dest.appendChild(p);
    });

    el.appendChild(top);
    el.appendChild(h3);
    el.appendChild(grid);
    el.appendChild(notes);
    el.appendChild(dest);
  } else if (state.selectedStopId) {
    const stop = store.getStopById(state.selectedStopId);
    if (!stop) return;

    const top = document.createElement('div');
    top.className = 'flex items-center justify-between gap-2 flex-wrap';
    const badge = document.createElement('span');
    badge.className = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-caption font-semibold bg-[#1D1D1F] dark:bg-[#F5F5F7] text-white dark:text-[#1D1D1F]';
    badge.textContent = `Parada #${stop.order} · ${stop.country}`;
    const rightTop = document.createElement('div');
    rightTop.className = 'flex items-center gap-2';
    const dates = document.createElement('span');
    dates.className = 'text-caption font-semibold text-ink-secondary';
    dates.textContent = `${stop.dates} (${stop.nights} noches)`;
    rightTop.appendChild(dates);
    if (onEditAction) {
      rightTop.appendChild(makeEditBtn('Editar', () => onEditAction('stops', stop.id)));
    }
    top.appendChild(badge);
    top.appendChild(rightTop);

    const h3 = document.createElement('h3');
    h3.className = 'text-heading font-bold text-ink-primary mt-2';
    h3.textContent = stop.name;

    const body = document.createElement('div');
    body.className = 'mt-3 space-y-1.5 text-caption text-ink-secondary';
    const stopFields = [
      ['Historia y Arquitectura', stop.focus],
      ['Café de especialidad', stop.coffee],
      ['Gimnasio / Sauna', stop.fitness],
      ['Equipaje y Logística', stop.luggage]
    ];
    if (stop.hotel) {
      stopFields.unshift(['Hospedaje', stop.hotel]);
    }
    if (stop.nights > 0 && Number(stop.hotelPerNight) > 0) {
      const hotelTotal = Math.round(stop.nights * Number(stop.hotelPerNight));
      stopFields.push([
        'Costo hospedaje (grupo)',
        `${store.formatMoney(stop.hotelPerNight)}/noche (${store.formatMoney(hotelTotal)} total)`
      ]);
    }
    stopFields.forEach(([lbl, val]) => {
      const p = document.createElement('p');
      const s = document.createElement('strong');
      s.className = 'text-ink-primary';
      s.textContent = `${lbl}: `;
      p.appendChild(s);
      p.appendChild(document.createTextNode(val));
      body.appendChild(p);
    });

    el.appendChild(top);
    el.appendChild(h3);
    el.appendChild(body);
  }
}

export function renderLegsList(state, store, getOpenCommentCount, onEditLeg, onResetFilter) {
  const container = document.getElementById('legs-list');
  if (!container) return;
  const prevScroll = container.scrollTop;
  container.textContent = '';

  const trip = store.getTrip();
  const filtered = trip.legs.filter(l => modeMatchesFilter(l.mode, state.filter));
  if (filtered.length === 0) {
    const emptyBox = document.createElement('div');
    emptyBox.className = 'glass-empty-state m-1';
    const msg = document.createElement('p');
    msg.className = 'text-caption font-medium text-ink-secondary';
    msg.textContent = 'No hay tramos para el filtro actual.';
    emptyBox.appendChild(msg);
    if (onResetFilter) {
      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'glass-button-primary touch-target rounded-full px-3.5 py-1.5';
      resetBtn.textContent = 'Ver todos los tramos';
      resetBtn.addEventListener('click', onResetFilter);
      emptyBox.appendChild(resetBtn);
    }
    container.appendChild(emptyBox);
    return;
  }

  filtered.forEach(leg => {
    const fromStop = store.getStopById(leg.from);
    const toStop = store.getStopById(leg.to);
    if (!fromStop || !toStop) return;

    const isActive = state.selectedLegId === leg.id && !state.selectedDayId;
    const dotColor = leg.mode === 'flight'
      ? 'bg-status-warning-solid'
      : (leg.mode === 'highspeed' ? 'bg-accent-solid' : 'bg-status-success-solid');
    const openCount = getOpenCommentCount('leg', leg.id);

    const rowWrap = document.createElement('div');
    rowWrap.className = `leg-row w-full rounded-ui-md transition flex items-center gap-1 ${
      onEditLeg ? 'pr-1' : ''
    } ${
      isActive
        ? 'bg-[#1D1D1F] text-white dark:bg-accent-solid dark:text-white shadow-glass-card'
        : 'hover:bg-black/[0.04] dark:hover:bg-white/5 text-ink-primary'
    }`;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.legId = leg.id;
    btn.className = 'leg-item apple-btn touch-target-row flex-1 min-w-0 text-left px-3 py-2.5 rounded-ui-md flex items-start justify-between gap-2';

    const left = document.createElement('div');
    left.className = 'min-w-0';

    const top = document.createElement('div');
    top.className = 'flex items-center gap-1.5 flex-wrap';

    const dot = document.createElement('span');
    dot.className = `w-2 h-2 rounded-full shrink-0 ${isActive ? 'bg-white' : dotColor}`;

    const title = document.createElement('span');
    title.className = 'text-caption font-bold truncate';
    title.textContent = `${leg.index}. ${fromStop.short} → ${toStop.short}`;

    const dateEl = document.createElement('span');
    dateEl.className = `text-micro ${isActive ? 'text-white/85' : 'text-ink-secondary'}`;
    dateEl.textContent = leg.date;

    top.appendChild(dot);
    top.appendChild(title);
    top.appendChild(dateEl);

    if (openCount > 0) {
      const badge = document.createElement('span');
      badge.className = isActive
        ? 'inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-micro font-bold bg-white/20 text-white'
        : 'glass-badge glass-badge-accent px-1.5 py-0.5 font-bold';
      badge.appendChild(createIconEl('comment', 'w-2.5 h-2.5'));
      const countText = document.createElement('span');
      countText.textContent = String(openCount);
      badge.appendChild(countText);
      top.appendChild(badge);
    }

    const modeEl = document.createElement('div');
    modeEl.className = `text-micro mt-0.5 truncate ${
      isActive ? 'text-white/85' : 'text-ink-secondary'
    }`;
    modeEl.textContent = leg.modeLabel;

    left.appendChild(top);
    left.appendChild(modeEl);

    const stats = document.createElement('div');
    stats.className = 'text-right shrink-0';

    const timeEl = document.createElement('div');
    timeEl.className = 'text-caption font-bold tabular-nums';
    timeEl.textContent = leg.transitTime;

    const costEl = document.createElement('div');
    costEl.className = `text-micro font-semibold tabular-nums ${
      isActive ? 'text-[#86EFAC] dark:text-white' : 'text-status-success'
    }`;
    costEl.textContent = store.formatMoneyRange(leg.costMin, leg.costMax);

    stats.appendChild(timeEl);
    stats.appendChild(costEl);

    btn.appendChild(left);
    btn.appendChild(stats);
    rowWrap.appendChild(btn);

    if (onEditLeg) {
      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.title = 'Editar horario y precio del tramo';
      editBtn.setAttribute('aria-label', `Editar tramo ${leg.index}`);
      editBtn.className = `leg-edit-btn apple-btn touch-target w-8 h-8 rounded-full shrink-0 flex items-center justify-center transition ${
        isActive
          ? 'hover:bg-white/20 text-white'
          : 'hover:bg-black/10 dark:hover:bg-white/10 text-ink-secondary'
      }`;
      editBtn.appendChild(createIconEl('edit', 'w-3 h-3'));
      editBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        onEditLeg(leg.id);
      });
      rowWrap.appendChild(editBtn);
    }

    container.appendChild(rowWrap);
  });
  container.scrollTop = prevScroll;
}

function buildDayScheduleCard(day, state, store, onChangeCategory, onEditSchedule) {
  const outer = document.createElement('div');
  outer.className = 'accordion-wrap';

  const inner = document.createElement('div');
  inner.className = 'accordion-inner';

  const wrapper = document.createElement('div');
  wrapper.className = 'glass-card mx-1 mt-1 mb-2 rounded-ui-lg p-2.5 space-y-2 ring-1 ring-accent/20';

  const topHeader = document.createElement('div');
  topHeader.className = 'flex items-start justify-between gap-2';

  const infoBox = document.createElement('div');
  infoBox.className = 'space-y-1 text-micro leading-snug text-ink-secondary min-w-0';

  [
    ['Traslado', day.transit],
    ['Notas', day.notes]
  ].forEach(([label, val]) => {
    const row = document.createElement('div');
    const strong = document.createElement('strong');
    strong.className = 'text-ink-primary';
    strong.textContent = `${label}: `;
    const span = document.createElement('span');
    span.textContent = val;
    row.appendChild(strong);
    row.appendChild(span);
    infoBox.appendChild(row);
  });
  topHeader.appendChild(infoBox);

  if (onEditSchedule) {
    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'glass-button touch-target shrink-0 px-2.5 py-1 rounded-full text-micro text-accent';
    editBtn.appendChild(createIconEl('edit', 'w-3 h-3'));
    const txt = document.createElement('span');
    txt.textContent = 'Editar';
    editBtn.appendChild(txt);
    editBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      onEditSchedule(day.id);
    });
    topHeader.appendChild(editBtn);
  }
  wrapper.appendChild(topHeader);

  const totals = { sleep: 0, meal: 0, rest: 0, transit: 0, activity: 0 };
  const barWrap = document.createElement('div');
  barWrap.className = 'space-y-1 pt-1.5 border-t border-black/5 dark:border-white/10';

  const barEl = document.createElement('div');
  barEl.className = 'w-full h-2 rounded-full overflow-hidden flex bg-black/5 dark:bg-white/10';

  day.timeline.forEach(block => {
    const dur = Math.max(0, parseMinutes(block.end) - parseMinutes(block.start));
    totals[block.category] = (totals[block.category] || 0) + dur;

    const seg = document.createElement('div');
    const catMeta = SCHED_CATEGORIES[block.category] || SCHED_CATEGORIES.activity;
    seg.className = `${catMeta.bar} h-full border-r border-white/30 dark:border-black/40 last:border-r-0 transition-opacity`;
    seg.style.width = `${(dur / 1440) * 100}%`;
    seg.title = `${block.start}–${block.end} · ${catMeta.label}: ${block.title}`;
    if (state.scheduleCategory !== 'all' && state.scheduleCategory !== block.category) {
      seg.style.opacity = '0.2';
    }
    barEl.appendChild(seg);
  });
  barWrap.appendChild(barEl);

  const ticks = document.createElement('div');
  ticks.className = 'flex justify-between text-micro font-medium tabular-nums text-ink-muted';
  ['00:00', '06:00', '12:00', '18:00', '24:00'].forEach(t => {
    const s = document.createElement('span');
    s.textContent = t;
    ticks.appendChild(s);
  });
  barWrap.appendChild(ticks);

  const pillsRow = document.createElement('div');
  pillsRow.className = 'flex flex-wrap gap-1 pt-0.5';
  Object.entries(SCHED_CATEGORIES).forEach(([catKey, meta]) => {
    if (totals[catKey] <= 0) return;
    const pill = document.createElement('span');
    pill.className = `inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-micro font-semibold border ${meta.badge}`;
    pill.appendChild(createIconEl(meta.icon, 'w-2.5 h-2.5'));
    const txt = document.createElement('span');
    txt.textContent = `${meta.label} ${formatDuration(totals[catKey])}`;
    pill.appendChild(txt);
    pillsRow.appendChild(pill);
  });
  barWrap.appendChild(pillsRow);
  wrapper.appendChild(barWrap);

  const filterRow = document.createElement('div');
  filterRow.className = 'segmented-track flex items-center gap-0.5 overflow-x-auto no-scrollbar sm:flex-wrap';
  filterRow.setAttribute('data-segmented', 'schedule-cat');
  [
    ['all', 'Todo'],
    ['sleep', 'Dormir'],
    ['meal', 'Comer'],
    ['rest', 'Descanso'],
    ['transit', 'Traslado'],
    ['activity', 'Actividad']
  ].forEach(([catKey, label]) => {
    const active = state.scheduleCategory === catKey;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.className = `apple-btn touch-target-row shrink-0 whitespace-nowrap px-2.5 py-1 sm:px-2 sm:py-0.5 rounded-full text-micro transition ${
      active
        ? 'font-semibold text-ink-primary'
        : 'font-medium text-ink-secondary'
    }`;
    btn.textContent = label;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onChangeCategory(catKey);
    });
    filterRow.appendChild(btn);
  });
  wrapper.appendChild(filterRow);

  const blocksWrap = document.createElement('div');
  blocksWrap.className = 'space-y-1.5 sm:space-y-1 lg:max-h-[240px] lg:overflow-y-auto custom-scroll pr-0.5';
  const visibleBlocks = day.timeline.filter(b =>
    state.scheduleCategory === 'all' || b.category === state.scheduleCategory
  );

  visibleBlocks.forEach(block => {
    const catMeta = SCHED_CATEGORIES[block.category] || SCHED_CATEGORIES.activity;
    const dur = Math.max(0, parseMinutes(block.end) - parseMinutes(block.start));

    const row = document.createElement('div');
    row.className = 'rounded-ui-md bg-black/[0.025] dark:bg-white/[0.04] border border-black/5 dark:border-white/10 px-2.5 py-1.5 flex items-start justify-between gap-2';

    const left = document.createElement('div');
    left.className = 'min-w-0';

    const top = document.createElement('div');
    top.className = 'flex items-center gap-1.5 flex-wrap';

    const timeEl = document.createElement('span');
    timeEl.className = 'text-micro font-semibold tabular-nums text-ink-primary';
    timeEl.textContent = `${block.start}–${block.end}`;

    const badge = document.createElement('span');
    badge.className = `inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-micro font-semibold border ${catMeta.badge}`;
    badge.appendChild(createIconEl(catMeta.icon, 'w-2.5 h-2.5'));
    const bTxt = document.createElement('span');
    bTxt.textContent = catMeta.label;
    badge.appendChild(bTxt);

    top.appendChild(timeEl);
    top.appendChild(badge);
    if (Number(block.cost) > 0) {
      const costBadge = document.createElement('span');
      costBadge.className = 'glass-badge glass-badge-success px-1.5 py-0.5 tabular-nums';
      costBadge.textContent = store.formatMoney(Number(block.cost));
      top.appendChild(costBadge);
    }

    const title = document.createElement('div');
    title.className = 'text-caption font-semibold text-ink-primary mt-0.5 leading-tight';
    title.textContent = block.title;

    const detail = document.createElement('div');
    detail.className = 'text-micro text-ink-secondary mt-0.5 leading-snug';
    detail.textContent = block.detail;

    left.appendChild(top);
    left.appendChild(title);
    left.appendChild(detail);

    const durEl = document.createElement('span');
    durEl.className = 'shrink-0 text-micro font-semibold tabular-nums text-ink-muted';
    durEl.textContent = formatDuration(dur);

    row.appendChild(left);
    row.appendChild(durEl);
    blocksWrap.appendChild(row);
  });

  wrapper.appendChild(blocksWrap);
  inner.appendChild(wrapper);
  outer.appendChild(inner);
  return outer;
}

export function renderDaysList(state, store, getOpenCommentCount, handlers) {
  const container = document.getElementById('days-list');
  if (!container) return;
  const prevScroll = container.scrollTop;
  container.textContent = '';

  const stayGroups = store.computeStayGroups();
  let expandedCardEl = null;

  stayGroups.forEach(group => {
    const groupRow = document.createElement('div');
    groupRow.className = 'flex items-stretch gap-1.5';

    const daysCol = document.createElement('div');
    daysCol.className = 'flex-1 min-w-0 space-y-1';

    group.dayIds.forEach(dayId => {
      const day = store.getDayById(dayId);
      if (!day) return;

      const isActive = state.selectedDayId === day.id;
      const isExpanded = state.expandedDayId === day.id;
      const openCount = getOpenCommentCount('day', day.id);

      const itemWrap = document.createElement('div');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.dayId = day.id;
      btn.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
      btn.className = `day-item apple-btn touch-target-row w-full text-left px-3 py-2.5 rounded-ui-md transition ${
        isActive
          ? 'bg-[#1D1D1F] text-white dark:bg-accent-solid dark:text-white shadow-glass-card'
          : 'hover:bg-black/[0.04] dark:hover:bg-white/5 text-ink-primary'
      }`;

      const top = document.createElement('div');
      top.className = 'flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-2 gap-y-0.5';

      const leftTop = document.createElement('div');
      leftTop.className = 'flex items-center gap-1.5 min-w-0';

      const dayTitle = document.createElement('span');
      dayTitle.className = 'text-caption font-bold shrink-0';
      dayTitle.textContent = `Día ${day.num} · ${day.date}`;
      leftTop.appendChild(dayTitle);

      if (openCount > 0) {
        const cBadge = document.createElement('span');
        cBadge.className = isActive
          ? 'inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-micro font-bold bg-white/20 text-white'
          : 'glass-badge glass-badge-accent px-1.5 py-0.5 font-bold';
        cBadge.appendChild(createIconEl('comment', 'w-2.5 h-2.5'));
        const cnt = document.createElement('span');
        cnt.textContent = String(openCount);
        cBadge.appendChild(cnt);
        leftTop.appendChild(cBadge);
      }

      const rightTop = document.createElement('div');
      rightTop.className = 'flex items-center gap-1 min-w-0 shrink';

      const citySpan = document.createElement('span');
      citySpan.className = `text-micro font-semibold truncate max-w-[180px] sm:max-w-[140px] ${
        isActive ? 'text-white/90' : 'text-accent'
      }`;
      citySpan.title = day.city;
      citySpan.textContent = day.city;

      const chev = createIconEl('chevronDown', `w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`);

      rightTop.appendChild(citySpan);
      rightTop.appendChild(chev);

      top.appendChild(leftTop);
      top.appendChild(rightTop);

      const amEl = document.createElement('div');
      amEl.className = `text-micro mt-1 line-clamp-2 sm:line-clamp-1 ${
        isActive ? 'text-white/85' : 'text-ink-secondary'
      }`;
      amEl.textContent = day.am;

      btn.appendChild(top);
      btn.appendChild(amEl);
      itemWrap.appendChild(btn);

      if (isExpanded) {
        const card = buildDayScheduleCard(day, state, store, handlers.onChangeCategory, handlers.onEditSchedule);
        expandedCardEl = card;
        itemWrap.appendChild(card);
      }

      daysCol.appendChild(itemWrap);
    });

    const stayBar = document.createElement('button');
    stayBar.type = 'button';
    stayBar.title = group.nights > 0
      ? `${group.label} (${group.nights} ${group.nights === 1 ? 'noche' : 'noches'}) — clic para enfocar`
      : `${group.label} — clic para enfocar`;
    stayBar.className = 'apple-btn touch-target-row w-7 sm:w-8 shrink-0 rounded-ui-md flex flex-col items-center justify-center gap-1 py-1.5 glass-card hover:opacity-90 transition';
    stayBar.style.borderColor = `${group.color}55`;
    stayBar.style.background = state.darkMode ? `${group.color}22` : `${group.color}14`;
    stayBar.addEventListener('click', (e) => {
      e.stopPropagation();
      handlers.onSelectStop(group.stopId);
    });

    const rail = document.createElement('span');
    rail.className = 'w-1 flex-1 rounded-full min-h-[10px]';
    rail.style.backgroundColor = group.color;

    const labelEl = document.createElement('span');
    labelEl.className = 'text-micro font-bold tracking-tight tabular-nums select-none text-ink-primary';
    labelEl.style.writingMode = 'vertical-rl';
    labelEl.style.transform = 'rotate(180deg)';
    labelEl.textContent = group.label;

    stayBar.appendChild(rail);
    stayBar.appendChild(labelEl);

    groupRow.appendChild(daysCol);
    groupRow.appendChild(stayBar);
    container.appendChild(groupRow);
  });

  container.scrollTop = prevScroll;

  if (expandedCardEl) {
    requestAnimationFrame(() => {
      expandedCardEl.classList.add('open');
      if (handlers.onAfterRender) handlers.onAfterRender();
    });
  } else if (handlers.onAfterRender) {
    handlers.onAfterRender();
  }
}

export function renderRouteStrip(state, store) {
  const strip = document.getElementById('route-strip');
  if (!strip) return;
  strip.textContent = '';

  const items = store.computeRouteStrip();
  items.forEach(item => {
    const active = state.selectedStopId === item.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.stopId = item.id;
    btn.className = `strip-stop touch-target-row shrink-0 whitespace-nowrap rounded-full text-caption font-medium transition ${
      active
        ? 'glass-button-primary rounded-full px-3 py-1.5 sm:px-2.5 sm:py-1'
        : 'glass-button rounded-full px-3 py-1.5 sm:px-2.5 sm:py-1'
    }`;
    btn.textContent = item.label;
    strip.appendChild(btn);

    if (item.arrow) {
      const iconSpan = document.createElement('span');
      iconSpan.className = 'inline-flex items-center text-ink-muted mx-0.5';
      iconSpan.appendChild(createIconEl(item.arrow, 'w-3 h-3'));
      strip.appendChild(iconSpan);
    }
  });
}
