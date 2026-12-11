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
    btn.className = 'apple-btn inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold glass-subtle text-[#007AFF] dark:text-[#0A84FF] hover:opacity-85';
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
    pill.className = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#1D1D1F] dark:bg-[#F5F5F7] text-white dark:text-[#1D1D1F]';
    pill.textContent = `Día ${day.num} · ${day.date}`;
    const city = document.createElement('span');
    city.className = 'text-xs font-semibold text-[#007AFF] dark:text-[#0A84FF]';
    city.textContent = day.city;
    leftH.appendChild(pill);
    leftH.appendChild(city);
    header.appendChild(leftH);

    if (onEditAction) {
      header.appendChild(makeEditBtn('Editar día', () => onEditAction('schedule', day.id)));
    }

    const body = document.createElement('div');
    body.className = 'mt-3 space-y-2 text-xs text-[#3A3A3C] dark:text-[#D1D1D6]';

    [
      ['Bloque AM', day.am],
      ['Bloque PM y Mantenimiento', day.pm]
    ].forEach(([lbl, txt]) => {
      const box = document.createElement('div');
      box.className = 'glass-subtle rounded-xl p-2.5';
      const title = document.createElement('div');
      title.className = 'text-[10px] font-semibold uppercase tracking-wider text-[#6E6E73] dark:text-[#98989D]';
      title.textContent = lbl;
      const p = document.createElement('p');
      p.className = 'mt-0.5 text-[#1D1D1F] dark:text-white';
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
      strong.className = 'text-[#1D1D1F] dark:text-white';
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
      ? 'bg-[#FF9500]/15 text-[#B25000] dark:text-[#FF9F0A] border-[#FF9500]/30'
      : (leg.mode === 'highspeed'
        ? 'bg-[#007AFF]/15 text-[#007AFF] dark:text-[#0A84FF] border-[#007AFF]/30'
        : 'bg-[#34C759]/15 text-[#1E7E34] dark:text-[#30D158] border-[#34C759]/30');

    const top = document.createElement('div');
    top.className = 'flex items-center justify-between gap-2 flex-wrap';
    const badge = document.createElement('span');
    badge.className = `inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badgeCls}`;
    badge.textContent = leg.modeLabel;
    const rightTop = document.createElement('div');
    rightTop.className = 'flex items-center gap-2';
    const date = document.createElement('span');
    date.className = 'text-xs font-semibold text-[#6E6E73] dark:text-[#98989D]';
    date.textContent = leg.date;
    rightTop.appendChild(date);
    if (onEditAction) {
      rightTop.appendChild(makeEditBtn('Editar', () => onEditAction('legs', leg.id)));
    }
    top.appendChild(badge);
    top.appendChild(rightTop);

    const h3 = document.createElement('h3');
    h3.className = 'text-base font-bold text-[#1D1D1F] dark:text-white mt-2';
    h3.textContent = `${fromStop.name} → ${toStop.name}`;

    const grid = document.createElement('div');
    grid.className = 'grid grid-cols-3 gap-2 mt-3';
    [
      ['En ruta', leg.transitTime, false],
      ['Puerta a puerta', leg.doorToDoor, false],
      ['Costo est.', store.formatMoneyRange(leg.costMin, leg.costMax), true]
    ].forEach(([lbl, val, isCost]) => {
      const box = document.createElement('div');
      box.className = isCost
        ? 'glass-subtle rounded-xl p-2 border-[#34C759]/25'
        : 'glass-subtle rounded-xl p-2';
      const l = document.createElement('div');
      l.className = isCost
        ? 'text-[10px] text-[#1E7E34] dark:text-[#30D158] font-medium'
        : 'text-[10px] text-[#6E6E73] dark:text-[#98989D] font-medium';
      l.textContent = lbl;
      const v = document.createElement('div');
      v.className = isCost
        ? 'text-xs sm:text-sm font-bold tabular-nums text-[#1E7E34] dark:text-[#30D158]'
        : 'text-xs sm:text-sm font-bold tabular-nums text-[#1D1D1F] dark:text-white';
      v.textContent = val;
      box.appendChild(l);
      box.appendChild(v);
      grid.appendChild(box);
    });

    const notes = document.createElement('p');
    notes.className = 'text-xs text-[#6E6E73] dark:text-[#D1D1D6] mt-3 leading-relaxed';
    notes.textContent = leg.notes;

    const dest = document.createElement('div');
    dest.className = 'mt-3 pt-3 border-t border-black/5 dark:border-white/10 space-y-1 text-xs text-[#3A3A3C] dark:text-[#D1D1D6]';
    const destTitle = document.createElement('div');
    destTitle.className = 'text-[10px] font-semibold uppercase tracking-wider text-[#6E6E73] dark:text-[#98989D]';
    destTitle.textContent = `En destino (${toStop.name})`;
    dest.appendChild(destTitle);

    [
      ['Foco', toStop.focus],
      ['Café', toStop.coffee],
      ['Físico', toStop.fitness]
    ].forEach(([lbl, val]) => {
      const p = document.createElement('p');
      const s = document.createElement('strong');
      s.className = 'text-[#1D1D1F] dark:text-white';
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
    badge.className = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#1D1D1F] dark:bg-[#F5F5F7] text-white dark:text-[#1D1D1F]';
    badge.textContent = `Parada #${stop.order} · ${stop.country}`;
    const rightTop = document.createElement('div');
    rightTop.className = 'flex items-center gap-2';
    const dates = document.createElement('span');
    dates.className = 'text-xs font-semibold text-[#6E6E73] dark:text-[#98989D]';
    dates.textContent = `${stop.dates} (${stop.nights} noches)`;
    rightTop.appendChild(dates);
    if (onEditAction) {
      rightTop.appendChild(makeEditBtn('Editar', () => onEditAction('stops', stop.id)));
    }
    top.appendChild(badge);
    top.appendChild(rightTop);

    const h3 = document.createElement('h3');
    h3.className = 'text-base font-bold text-[#1D1D1F] dark:text-white mt-2';
    h3.textContent = stop.name;

    const body = document.createElement('div');
    body.className = 'mt-3 space-y-1.5 text-xs text-[#3A3A3C] dark:text-[#D1D1D6]';
    const stopFields = [
      ['Historia y Arquitectura', stop.focus],
      ['Café de especialidad', stop.coffee],
      ['Gimnasio / Sauna', stop.fitness],
      ['Equipaje y Hotel', stop.luggage]
    ];
    if (stop.nights > 0 && Number(stop.hotelPerNight) > 0) {
      const hotelTotal = Math.round(stop.nights * Number(stop.hotelPerNight));
      stopFields.push([
        'Hospedaje estimado',
        `${store.formatMoney(stop.hotelPerNight)}/noche (${store.formatMoney(hotelTotal)} total)`
      ]);
    }
    stopFields.forEach(([lbl, val]) => {
      const p = document.createElement('p');
      const s = document.createElement('strong');
      s.className = 'text-[#1D1D1F] dark:text-white';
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
    emptyBox.className = 'glass-subtle rounded-2xl p-6 text-center space-y-2.5 m-1';
    const msg = document.createElement('p');
    msg.className = 'text-xs font-medium text-[#6E6E73] dark:text-[#98989D]';
    msg.textContent = 'No hay tramos para el filtro actual.';
    emptyBox.appendChild(msg);
    if (onResetFilter) {
      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'apple-btn px-3 py-1.5 rounded-full text-xs font-semibold bg-[#007AFF] text-white shadow-sm';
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
      ? 'bg-[#FF9500]'
      : (leg.mode === 'highspeed' ? 'bg-[#007AFF]' : 'bg-[#34C759]');
    const openCount = getOpenCommentCount('leg', leg.id);

    const rowWrap = document.createElement('div');
    rowWrap.className = `leg-row w-full rounded-xl transition flex items-center gap-1 ${
      onEditLeg ? 'pr-1' : ''
    } ${
      isActive
        ? 'bg-[#1D1D1F] text-white dark:bg-[#F5F5F7] dark:text-[#1D1D1F] shadow-sm'
        : 'hover:bg-white/60 dark:hover:bg-white/5 text-[#1D1D1F] dark:text-[#F5F5F7]'
    }`;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.legId = leg.id;
    btn.className = 'leg-item apple-btn flex-1 min-w-0 text-left px-3 py-2.5 rounded-xl flex items-start justify-between gap-2';

    const left = document.createElement('div');
    left.className = 'min-w-0';

    const top = document.createElement('div');
    top.className = 'flex items-center gap-1.5 flex-wrap';

    const dot = document.createElement('span');
    dot.className = `w-2 h-2 rounded-full shrink-0 ${dotColor}`;

    const title = document.createElement('span');
    title.className = 'text-xs font-bold truncate';
    title.textContent = `${leg.index}. ${fromStop.short} → ${toStop.short}`;

    const dateEl = document.createElement('span');
    dateEl.className = `text-[11px] ${isActive ? 'text-white/75 dark:text-black/60' : 'text-[#6E6E73] dark:text-[#98989D]'}`;
    dateEl.textContent = leg.date;

    top.appendChild(dot);
    top.appendChild(title);
    top.appendChild(dateEl);

    if (openCount > 0) {
      const badge = document.createElement('span');
      badge.className = `inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
        isActive ? 'bg-[#007AFF] text-white' : 'bg-[#007AFF]/15 text-[#007AFF] dark:text-[#0A84FF]'
      }`;
      badge.appendChild(createIconEl('comment', 'w-2.5 h-2.5'));
      const countText = document.createElement('span');
      countText.textContent = String(openCount);
      badge.appendChild(countText);
      top.appendChild(badge);
    }

    const modeEl = document.createElement('div');
    modeEl.className = `text-[11px] mt-0.5 truncate ${
      isActive ? 'text-white/75 dark:text-black/65' : 'text-[#6E6E73] dark:text-[#98989D]'
    }`;
    modeEl.textContent = leg.modeLabel;

    left.appendChild(top);
    left.appendChild(modeEl);

    const stats = document.createElement('div');
    stats.className = 'text-right shrink-0';

    const timeEl = document.createElement('div');
    timeEl.className = 'text-xs font-bold tabular-nums';
    timeEl.textContent = leg.transitTime;

    const costEl = document.createElement('div');
    costEl.className = `text-[10px] font-semibold tabular-nums ${
      isActive ? 'text-[#30D158] dark:text-[#1E7E34]' : 'text-[#1E7E34] dark:text-[#30D158]'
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
      editBtn.className = `leg-edit-btn apple-btn touch-target w-7 h-7 rounded-full shrink-0 flex items-center justify-center transition ${
        isActive
          ? 'hover:bg-white/20 dark:hover:bg-black/15 text-white dark:text-[#1D1D1F]'
          : 'hover:bg-black/10 dark:hover:bg-white/10 text-[#6E6E73] dark:text-[#98989D]'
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
  wrapper.className = 'glass-panel mx-1.5 mt-1 mb-2 rounded-2xl p-2.5 space-y-2 shadow-[0_14px_30px_-8px_rgba(0,0,0,0.20)] dark:shadow-[0_18px_36px_-8px_rgba(0,0,0,0.75)] ring-1 ring-[#007AFF]/20';

  const topHeader = document.createElement('div');
  topHeader.className = 'flex items-start justify-between gap-2';

  const infoBox = document.createElement('div');
  infoBox.className = 'space-y-1 text-[10px] leading-snug text-[#3A3A3C] dark:text-[#D1D1D6] min-w-0';

  [
    ['Traslado', day.transit],
    ['Notas', day.notes]
  ].forEach(([label, val]) => {
    const row = document.createElement('div');
    const strong = document.createElement('strong');
    strong.className = 'text-[#1D1D1F] dark:text-white';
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
    editBtn.className = 'apple-btn shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-semibold glass-subtle text-[#007AFF] dark:text-[#0A84FF]';
    editBtn.appendChild(createIconEl('edit', 'w-2.5 h-2.5'));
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
  ticks.className = 'flex justify-between text-[8.5px] font-medium tabular-nums text-[#6E6E73] dark:text-[#98989D]';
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
    pill.className = `inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-semibold border ${meta.badge}`;
    pill.appendChild(createIconEl(meta.icon, 'w-2.5 h-2.5'));
    const txt = document.createElement('span');
    txt.textContent = `${meta.label} ${formatDuration(totals[catKey])}`;
    pill.appendChild(txt);
    pillsRow.appendChild(pill);
  });
  barWrap.appendChild(pillsRow);
  wrapper.appendChild(barWrap);

  const filterRow = document.createElement('div');
  filterRow.className = 'segmented-track flex items-center gap-0.5 flex-wrap';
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
    btn.className = `apple-btn px-2 py-0.5 rounded-full text-[9.5px] transition ${
      active
        ? 'font-semibold text-[#1D1D1F] dark:text-white'
        : 'font-medium text-[#6E6E73] dark:text-[#98989D]'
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
  blocksWrap.className = 'space-y-1 max-h-[190px] overflow-y-auto custom-scroll pr-0.5';
  const visibleBlocks = day.timeline.filter(b =>
    state.scheduleCategory === 'all' || b.category === state.scheduleCategory
  );

  visibleBlocks.forEach(block => {
    const catMeta = SCHED_CATEGORIES[block.category] || SCHED_CATEGORIES.activity;
    const dur = Math.max(0, parseMinutes(block.end) - parseMinutes(block.start));

    const row = document.createElement('div');
    row.className = 'rounded-xl bg-white/75 dark:bg-black/35 border border-black/5 dark:border-white/10 px-2.5 py-1.5 flex items-start justify-between gap-2';

    const left = document.createElement('div');
    left.className = 'min-w-0';

    const top = document.createElement('div');
    top.className = 'flex items-center gap-1.5 flex-wrap';

    const timeEl = document.createElement('span');
    timeEl.className = 'text-[10px] font-semibold tabular-nums text-[#1D1D1F] dark:text-white';
    timeEl.textContent = `${block.start}–${block.end}`;

    const badge = document.createElement('span');
    badge.className = `inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full text-[9px] font-semibold border ${catMeta.badge}`;
    badge.appendChild(createIconEl(catMeta.icon, 'w-2.5 h-2.5'));
    const bTxt = document.createElement('span');
    bTxt.textContent = catMeta.label;
    badge.appendChild(bTxt);

    top.appendChild(timeEl);
    top.appendChild(badge);
    if (Number(block.cost) > 0) {
      const costBadge = document.createElement('span');
      costBadge.className = 'inline-flex items-center px-1.5 py-0.2 rounded-full text-[9px] font-semibold bg-[#34C759]/12 text-[#1E7E34] dark:text-[#30D158] border border-[#34C759]/25 tabular-nums';
      costBadge.textContent = store.formatMoney(Number(block.cost));
      top.appendChild(costBadge);
    }

    const title = document.createElement('div');
    title.className = 'text-[10.5px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] mt-0.5 leading-tight';
    title.textContent = block.title;

    const detail = document.createElement('div');
    detail.className = 'text-[9.5px] text-[#6E6E73] dark:text-[#98989D] mt-0.5 leading-snug';
    detail.textContent = block.detail;

    left.appendChild(top);
    left.appendChild(title);
    left.appendChild(detail);

    const durEl = document.createElement('span');
    durEl.className = 'shrink-0 text-[9.5px] font-semibold tabular-nums text-[#6E6E73] dark:text-[#98989D]';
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
      btn.className = `day-item apple-btn w-full text-left px-3 py-2.5 rounded-xl transition ${
        isActive
          ? 'bg-[#1D1D1F] text-white dark:bg-[#F5F5F7] dark:text-[#1D1D1F] shadow-sm'
          : 'hover:bg-white/60 dark:hover:bg-white/5 text-[#1D1D1F] dark:text-[#F5F5F7]'
      }`;

      const top = document.createElement('div');
      top.className = 'flex items-center justify-between gap-2';

      const leftTop = document.createElement('div');
      leftTop.className = 'flex items-center gap-1.5 min-w-0';

      const dayTitle = document.createElement('span');
      dayTitle.className = 'text-xs font-bold';
      dayTitle.textContent = `Día ${day.num} · ${day.date}`;
      leftTop.appendChild(dayTitle);

      if (openCount > 0) {
        const cBadge = document.createElement('span');
        cBadge.className = `inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
          isActive ? 'bg-[#007AFF] text-white' : 'bg-[#007AFF]/15 text-[#007AFF] dark:text-[#0A84FF]'
        }`;
        cBadge.appendChild(createIconEl('comment', 'w-2.5 h-2.5'));
        const cnt = document.createElement('span');
        cnt.textContent = String(openCount);
        cBadge.appendChild(cnt);
        leftTop.appendChild(cBadge);
      }

      const rightTop = document.createElement('div');
      rightTop.className = 'flex items-center gap-1 shrink-0';

      const citySpan = document.createElement('span');
      citySpan.className = `text-[11px] font-semibold truncate max-w-[115px] ${
        isActive ? 'text-[#64D2FF] dark:text-[#007AFF]' : 'text-[#007AFF] dark:text-[#0A84FF]'
      }`;
      citySpan.textContent = day.city;

      const chev = createIconEl('chevronDown', `w-3.5 h-3.5 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`);

      rightTop.appendChild(citySpan);
      rightTop.appendChild(chev);

      top.appendChild(leftTop);
      top.appendChild(rightTop);

      const amEl = document.createElement('div');
      amEl.className = `text-[11px] mt-1 line-clamp-1 ${
        isActive ? 'text-white/75 dark:text-black/70' : 'text-[#6E6E73] dark:text-[#98989D]'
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
    stayBar.className = 'apple-btn w-7 shrink-0 rounded-xl flex flex-col items-center justify-center gap-1 py-1.5 glass-subtle hover:opacity-90 transition';
    stayBar.style.borderColor = `${group.color}40`;
    stayBar.style.background = state.darkMode ? `${group.color}18` : `${group.color}12`;
    stayBar.addEventListener('click', (e) => {
      e.stopPropagation();
      handlers.onSelectStop(group.stopId);
    });

    const rail = document.createElement('span');
    rail.className = 'w-1 flex-1 rounded-full min-h-[10px]';
    rail.style.backgroundColor = group.color;

    const labelEl = document.createElement('span');
    labelEl.className = 'text-[9px] font-bold tracking-tight tabular-nums select-none';
    labelEl.style.color = group.color;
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
    btn.className = `strip-stop apple-btn px-2.5 py-1 rounded-full font-medium transition ${
      active
        ? 'bg-[#007AFF] text-white shadow-sm'
        : 'glass-subtle text-[#1D1D1F] dark:text-[#F5F5F7]'
    }`;
    btn.textContent = item.label;
    strip.appendChild(btn);

    if (item.arrow) {
      const iconSpan = document.createElement('span');
      iconSpan.className = 'inline-flex items-center text-[#8E8E93] mx-0.5';
      iconSpan.appendChild(createIconEl(item.arrow, 'w-3 h-3'));
      strip.appendChild(iconSpan);
    }
  });
}
