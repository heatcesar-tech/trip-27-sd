import { SCHED_CATEGORIES } from '../data.js';
import { formatMinutesLabel } from '../store.js';
import { createIconEl, showToast } from '../ui.js';
import {
  BTN_DANGER,
  BTN_PRIMARY,
  BTN_SUBTLE,
  INPUT_CLS,
  makeField,
  makeInlineConfirmBtn,
  makeInput,
  makeSelect,
  makeTextarea,
  notifySyncToast
} from './controls.js';

export function renderScheduleTab(ctx) {
  const { store, ui, guardDirty, setDirty, onTripMutated, syncFooterControls, renderBody } = ctx;
  const trip = store.getTrip();
  const days = trip.days;
  const stops = trip.stops;

  if (!ui.editingDayId || !store.getDayById(ui.editingDayId)) {
    ui.editingDayId = days[0]?.id || null;
  }

  const wrap = document.createElement('div');
  wrap.className = 'space-y-4';

  // Top bar: Day selector + Add Day toggle
  const topBar = document.createElement('div');
  topBar.className = 'flex flex-wrap items-center justify-between gap-2 glass-subtle rounded-2xl p-3';

  const selectorGroup = document.createElement('div');
  selectorGroup.className = 'flex items-center gap-2 flex-1 min-w-[220px]';

  const daySelect = makeSelect(
    days.map(d => ({ value: d.id, label: `Día ${d.num} · ${d.date} · ${d.city}` })),
    ui.editingDayId
  );
  daySelect.dataset.ignoreDirty = 'true';
  daySelect.addEventListener('change', () => {
    const prevDayId = ui.editingDayId;
    const nextDayId = daySelect.value;
    guardDirty(() => {
      ui.addingDay = false;
      ui.editingDayId = nextDayId;
      renderBody();
    }, () => {
      daySelect.value = prevDayId;
    });
  });

  selectorGroup.appendChild(daySelect);

  const addDayBtn = document.createElement('button');
  addDayBtn.type = 'button';
  addDayBtn.className = ui.addingDay ? BTN_PRIMARY : BTN_SUBTLE;
  addDayBtn.appendChild(createIconEl('plus', 'w-3.5 h-3.5'));
  const addDayTxt = document.createElement('span');
  addDayTxt.textContent = 'Agregar día';
  addDayBtn.appendChild(addDayTxt);
  addDayBtn.addEventListener('click', () => {
    guardDirty(() => {
      ui.addingDay = !ui.addingDay;
      renderBody();
    });
  });

  topBar.appendChild(selectorGroup);
  topBar.appendChild(addDayBtn);
  wrap.appendChild(topBar);

  if (ui.addingDay) {
    const addForm = document.createElement('form');
    addForm.className = 'glass-subtle rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 animate-apple-in';
    const stopSelect = makeSelect(stops.map(s => ({ value: s.id, label: `#${s.order} ${s.name}` })), stops[0]?.id);
    const dateInput = makeInput({ placeholder: 'Ej. 16 may' });
    const cityInput = makeInput({ placeholder: 'Ciudad o ruta del día' });
    const amInput = makeInput({ placeholder: 'Plan de mañana' });
    const pmInput = makeInput({ placeholder: 'Plan de tarde / cena' });

    addForm.appendChild(makeField('Ciudad / Base asociada', stopSelect));
    addForm.appendChild(makeField('Fecha', dateInput));
    addForm.appendChild(makeField('Título en lista', cityInput));
    addForm.appendChild(makeField('Mañana', amInput));
    addForm.appendChild(makeField('Tarde / Noche', pmInput, 'sm:col-span-2'));

    const row = document.createElement('div');
    row.className = 'sm:col-span-2 flex justify-end gap-2';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = BTN_SUBTLE;
    cancel.textContent = 'Cancelar';
    cancel.addEventListener('click', () => {
      guardDirty(() => {
        ui.addingDay = false;
        renderBody();
      });
    });
    const submit = document.createElement('button');
    submit.type = 'submit';
    submit.className = BTN_PRIMARY;
    submit.textContent = 'Crear día';
    row.appendChild(cancel);
    row.appendChild(submit);
    addForm.appendChild(row);

    addForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const res = await store.addDay({
        stopId: stopSelect.value,
        date: dateInput.value.trim() || 'Nuevo día',
        city: cityInput.value.trim(),
        am: amInput.value.trim(),
        pm: pmInput.value.trim()
      });
      ui.addingDay = false;
      ui.editingDayId = res.day.id;
      setDirty(false);
      onTripMutated({ focusDayId: res.day.id });
      syncFooterControls();
      renderBody();
      notifySyncToast(res, `Día ${res.day.num} agregado`);
    });

    wrap.appendChild(addForm);
    return wrap;
  }

  const day = store.getDayById(ui.editingDayId);
  if (!day) return wrap;

  const cols = document.createElement('div');
  cols.className = 'grid grid-cols-1 lg:grid-cols-12 gap-4';

  // Left: Day summary form
  const dayCard = document.createElement('div');
  dayCard.className = 'lg:col-span-5 glass-subtle rounded-2xl p-4 space-y-3';

  const dayHdr = document.createElement('div');
  dayHdr.className = 'flex items-center justify-between gap-2';
  const dayTitle = document.createElement('div');
  dayTitle.className = 'text-xs font-semibold text-[#1D1D1F] dark:text-white';
  dayTitle.textContent = `Resumen Día ${day.num}`;
  dayHdr.appendChild(dayTitle);
  dayHdr.appendChild(makeInlineConfirmBtn({
    label: 'Eliminar día',
    confirmLabel: '¿Eliminar?',
    onConfirm: async () => {
      try {
        const res = await store.deleteDay(day.id);
        ui.editingDayId = store.getTrip().days[0]?.id || null;
        setDirty(false);
        onTripMutated({ focusDayId: ui.editingDayId });
        syncFooterControls();
        renderBody();
        notifySyncToast(res, 'Día eliminado');
      } catch (err) {
        showToast(err.message, 'error');
      }
    }
  }));
  dayCard.appendChild(dayHdr);

  const dayForm = document.createElement('form');
  dayForm.className = 'space-y-2.5';
  const dateIn = makeInput({ value: day.date });
  const cityIn = makeInput({ value: day.city });
  const stopSel = makeSelect(stops.map(s => ({ value: s.id, label: `#${s.order} ${s.name}` })), day.stopId);
  const amIn = makeTextarea({ value: day.am, rows: 2 });
  const pmIn = makeTextarea({ value: day.pm, rows: 2 });
  const transitIn = makeInput({ value: day.transit });
  const notesIn = makeTextarea({ value: day.notes, rows: 2 });

  dayForm.appendChild(makeField('Fecha', dateIn));
  dayForm.appendChild(makeField('Ciudad / Etapa', cityIn));
  dayForm.appendChild(makeField('Parada agrupadora', stopSel));
  dayForm.appendChild(makeField('Mañana', amIn));
  dayForm.appendChild(makeField('Tarde / Noche', pmIn));
  dayForm.appendChild(makeField('Traslado', transitIn));
  dayForm.appendChild(makeField('Notas / Equipaje', notesIn));

  const saveDayBtn = document.createElement('button');
  saveDayBtn.type = 'submit';
  saveDayBtn.className = `${BTN_PRIMARY} w-full`;
  saveDayBtn.appendChild(createIconEl('check', 'w-3.5 h-3.5'));
  const saveDayTxt = document.createElement('span');
  saveDayTxt.textContent = 'Guardar resumen del día';
  saveDayBtn.appendChild(saveDayTxt);
  dayForm.appendChild(saveDayBtn);

  dayForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    saveDayBtn.disabled = true;
    try {
      const res = await store.updateDay(day.id, {
        date: dateIn.value,
        city: cityIn.value,
        stopId: stopSel.value,
        am: amIn.value,
        pm: pmIn.value,
        transit: transitIn.value,
        notes: notesIn.value
      });
      setDirty(false);
      onTripMutated({ focusDayId: day.id });
      syncFooterControls();
      renderBody();
      notifySyncToast(res, `Día ${day.num} actualizado`);
    } finally {
      saveDayBtn.disabled = false;
    }
  });

  dayCard.appendChild(dayForm);

  // Right: 24h Timeline Blocks CRUD
  const schedCard = document.createElement('div');
  schedCard.className = 'lg:col-span-7 glass-subtle rounded-2xl p-4 space-y-3';

  const schedHdr = document.createElement('div');
  schedHdr.className = 'flex flex-wrap items-center justify-between gap-2';
  const schedTitle = document.createElement('div');
  schedTitle.className = 'text-xs font-semibold text-[#1D1D1F] dark:text-white';
  schedTitle.textContent = `Bloques horarios 24h (${day.timeline.length})`;
  schedHdr.appendChild(schedTitle);

  const parseHHMM = (hhmm) => {
    const [h, m] = String(hhmm || '00:00').split(':').map(Number);
    return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
  };

  const overlapIndices = new Set();
  const conflictLabels = [];
  const intervals = day.timeline.map((b, idx) => ({
    idx,
    blk: b,
    start: parseHHMM(b.start),
    end: Math.max(parseHHMM(b.start), parseHHMM(b.end))
  }));

  let prevActive = null;
  intervals.forEach(cur => {
    if (prevActive && cur.start < prevActive.end) {
      overlapIndices.add(prevActive.idx);
      overlapIndices.add(cur.idx);
      conflictLabels.push(`${prevActive.blk.start}–${prevActive.blk.end} ↔ ${cur.blk.start}–${cur.blk.end}`);
    }
    if (!prevActive || cur.end > prevActive.end) {
      prevActive = cur;
    }
  });

  const sortedIntervals = intervals.slice().sort((a, b) => a.start - b.start);
  let coveredMins = 0;
  let mStart = null;
  let mEnd = null;
  sortedIntervals.forEach(iv => {
    if (mStart === null) {
      mStart = iv.start;
      mEnd = iv.end;
    } else if (iv.start <= mEnd) {
      mEnd = Math.max(mEnd, iv.end);
    } else {
      coveredMins += Math.max(0, mEnd - mStart);
      mStart = iv.start;
      mEnd = iv.end;
    }
  });
  if (mStart !== null) coveredMins += Math.max(0, mEnd - mStart);
  coveredMins = Math.min(1440, coveredMins);

  const schedBadges = document.createElement('div');
  schedBadges.className = 'flex flex-wrap items-center gap-1.5';

  const covBadge = document.createElement('span');
  covBadge.className = coveredMins >= 1440
    ? 'px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#34C759]/15 text-[#1E7E34] dark:text-[#30D158] tabular-nums'
    : 'px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#FF9500]/15 text-[#B25000] dark:text-[#FF9F0A] tabular-nums';
  covBadge.textContent = `Cobertura: ${formatMinutesLabel(coveredMins)} / 24 h`;
  schedBadges.appendChild(covBadge);

  const dayActCost = day.timeline.reduce((s, b) => s + Math.max(0, Number(b.cost) || 0), 0);
  if (dayActCost > 0) {
    const actCostBadge = document.createElement('span');
    actCostBadge.className = 'px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#34C759]/15 text-[#1E7E34] dark:text-[#30D158] tabular-nums';
    actCostBadge.textContent = `Extras día: ${store.formatMoney(Math.round(dayActCost))}`;
    schedBadges.appendChild(actCostBadge);
  }
  schedHdr.appendChild(schedBadges);
  schedCard.appendChild(schedHdr);

  // Visual 24h Preview Bar
  const bar = document.createElement('div');
  bar.className = 'w-full h-2.5 rounded-full overflow-hidden flex bg-black/5 dark:bg-white/10';
  day.timeline.forEach(b => {
    const [sh, sm] = b.start.split(':').map(Number);
    const [eh, em] = b.end.split(':').map(Number);
    const dur = Math.max(0, (eh * 60 + em) - (sh * 60 + sm));
    const cat = SCHED_CATEGORIES[b.category] || SCHED_CATEGORIES.activity;
    const seg = document.createElement('div');
    seg.className = `${cat.bar} h-full border-r border-white/30 dark:border-black/40 last:border-r-0`;
    seg.style.width = `${(dur / 1440) * 100}%`;
    seg.title = `${b.start}–${b.end} · ${b.title}`;
    bar.appendChild(seg);
  });
  schedCard.appendChild(bar);

  if (conflictLabels.length > 0) {
    const warn = document.createElement('div');
    warn.className = 'px-3 py-1.5 rounded-xl bg-[#FF9500]/15 border border-[#FF9500]/25 text-[11px] font-medium text-[#B25000] dark:text-[#FF9F0A]';
    warn.textContent = `Traslape horario (${conflictLabels.length}): ${conflictLabels.slice(0, 2).join(' · ')}`;
    schedCard.appendChild(warn);
  }

  // Block list
  const blockList = document.createElement('div');
  blockList.className = 'space-y-2 max-h-[38vh] overflow-y-auto custom-scroll pr-1';

  day.timeline.forEach((blk, idx) => {
    const hasOverlap = overlapIndices.has(idx);
    const rowForm = document.createElement('form');
    rowForm.className = `p-2.5 rounded-xl bg-white/55 dark:bg-white/5 border space-y-2 ${
      hasOverlap ? 'border-[#FF3B30]/40 ring-1 ring-[#FF3B30]/60' : 'border-black/5 dark:border-white/10'
    }`;

    const topRow = document.createElement('div');
    topRow.className = 'flex flex-wrap items-center gap-1.5';

    const startIn = makeInput({ type: 'time', value: blk.start });
    startIn.className = `${INPUT_CLS} w-[105px] px-2 py-1 text-[11px] font-mono`;

    const endIn = makeInput({ type: 'time', value: blk.end });
    endIn.className = `${INPUT_CLS} w-[105px] px-2 py-1 text-[11px] font-mono`;

    const catSel = makeSelect(
      Object.entries(SCHED_CATEGORIES).map(([k, v]) => ({ value: k, label: v.label })),
      blk.category
    );
    catSel.className = `${INPUT_CLS} w-[112px] px-2 py-1 text-[11px] bg-transparent`;

    const titleIn = makeInput({ value: blk.title, placeholder: 'Título de actividad' });
    titleIn.className = `${INPUT_CLS} flex-1 min-w-[140px] px-2.5 py-1 text-[11px] font-medium`;

    topRow.appendChild(startIn);
    topRow.appendChild(endIn);
    topRow.appendChild(catSel);
    topRow.appendChild(titleIn);

    const bottomRow = document.createElement('div');
    bottomRow.className = 'flex flex-wrap items-center gap-1.5';

    const detailIn = makeInput({ value: blk.detail, placeholder: 'Detalle o nota breve...' });
    detailIn.className = `${INPUT_CLS} flex-1 min-w-[140px] px-2.5 py-1 text-[11px]`;

    const blkCostIn = makeInput({
      type: 'number',
      min: 0,
      step: 'any',
      value: blk.cost > 0 ? blk.cost : '',
      placeholder: '€0'
    });
    blkCostIn.title = 'Costo estimado de esta actividad (€)';
    blkCostIn.className = `${INPUT_CLS} w-[76px] px-2 py-1 text-[11px] font-mono tabular-nums`;

    const saveBlk = document.createElement('button');
    saveBlk.type = 'submit';
    saveBlk.className = `${BTN_SUBTLE} px-2.5 py-1 text-[11px] text-[#007AFF] dark:text-[#0A84FF] shrink-0`;
    saveBlk.appendChild(createIconEl('check', 'w-3 h-3'));
    const sbTxt = document.createElement('span');
    sbTxt.textContent = 'Aplicar';
    saveBlk.appendChild(sbTxt);

    const delBlk = makeInlineConfirmBtn({
      label: '',
      confirmLabel: 'OK',
      className: `${BTN_DANGER} px-2 py-1 text-[11px] shrink-0`,
      onConfirm: async () => {
        const res = await store.deleteTimelineBlock(day.id, idx);
        setDirty(false);
        onTripMutated({ focusDayId: day.id });
        syncFooterControls();
        renderBody();
        notifySyncToast(res, 'Bloque eliminado');
      }
    });

    bottomRow.appendChild(detailIn);
    bottomRow.appendChild(blkCostIn);
    bottomRow.appendChild(saveBlk);
    bottomRow.appendChild(delBlk);

    rowForm.appendChild(topRow);
    rowForm.appendChild(bottomRow);

    rowForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const res = await store.updateTimelineBlock(day.id, idx, {
          start: startIn.value,
          end: endIn.value,
          category: catSel.value,
          title: titleIn.value,
          detail: detailIn.value,
          cost: Math.max(0, Number(blkCostIn.value) || 0)
        });
        setDirty(false);
        onTripMutated({ focusDayId: day.id });
        syncFooterControls();
        renderBody();
        notifySyncToast(res, 'Horario actualizado');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    blockList.appendChild(rowForm);
  });

  schedCard.appendChild(blockList);

  // Add new block form
  const newBlockForm = document.createElement('form');
  newBlockForm.className = 'pt-2 border-t border-black/5 dark:border-white/10 space-y-2';
  const nbHdr = document.createElement('div');
  nbHdr.className = 'text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] dark:text-[#98989D]';
  nbHdr.textContent = '+ Añadir bloque horario';
  newBlockForm.appendChild(nbHdr);

  const nbRow = document.createElement('div');
  nbRow.className = 'flex flex-wrap items-center gap-1.5';
  const nbStart = makeInput({ type: 'time', value: '17:00' });
  nbStart.className = `${INPUT_CLS} w-[105px] px-2 py-1 text-[11px] font-mono`;
  const nbEnd = makeInput({ type: 'time', value: '19:00' });
  nbEnd.className = `${INPUT_CLS} w-[105px] px-2 py-1 text-[11px] font-mono`;
  const nbCat = makeSelect(
    Object.entries(SCHED_CATEGORIES).map(([k, v]) => ({ value: k, label: v.label })),
    'activity'
  );
  nbCat.className = `${INPUT_CLS} w-[112px] px-2 py-1 text-[11px] bg-transparent`;
  const nbTitle = makeInput({ placeholder: 'Ej. Visita guiada o traslado...' });
  nbTitle.className = `${INPUT_CLS} flex-1 min-w-[140px] px-2.5 py-1 text-[11px]`;

  nbRow.appendChild(nbStart);
  nbRow.appendChild(nbEnd);
  nbRow.appendChild(nbCat);
  nbRow.appendChild(nbTitle);

  const nbRow2 = document.createElement('div');
  nbRow2.className = 'flex flex-wrap items-center gap-1.5';
  const nbDetail = makeInput({ placeholder: 'Detalle opcional...' });
  nbDetail.className = `${INPUT_CLS} flex-1 min-w-[140px] px-2.5 py-1 text-[11px]`;
  const nbCost = makeInput({ type: 'number', min: 0, step: 'any', placeholder: '€0' });
  nbCost.title = 'Costo opcional (€)';
  nbCost.className = `${INPUT_CLS} w-[76px] px-2 py-1 text-[11px] font-mono tabular-nums`;
  const nbBtn = document.createElement('button');
  nbBtn.type = 'submit';
  nbBtn.className = `${BTN_PRIMARY} px-3 py-1 text-[11px] shrink-0`;
  nbBtn.appendChild(createIconEl('plus', 'w-3 h-3'));
  const nbBtnTxt = document.createElement('span');
  nbBtnTxt.textContent = 'Agregar';
  nbBtn.appendChild(nbBtnTxt);
  nbRow2.appendChild(nbDetail);
  nbRow2.appendChild(nbCost);
  nbRow2.appendChild(nbBtn);

  newBlockForm.appendChild(nbRow);
  newBlockForm.appendChild(nbRow2);

  newBlockForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!nbTitle.value.trim()) {
      showToast('Escribe un título para el bloque horario', 'error');
      return;
    }
    try {
      const res = await store.addTimelineBlock(day.id, {
        start: nbStart.value,
        end: nbEnd.value,
        category: nbCat.value,
        title: nbTitle.value.trim(),
        detail: nbDetail.value.trim(),
        cost: Math.max(0, Number(nbCost.value) || 0)
      });
      setDirty(false);
      onTripMutated({ focusDayId: day.id });
      syncFooterControls();
      renderBody();
      notifySyncToast(res, 'Bloque agregado');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  schedCard.appendChild(newBlockForm);

  cols.appendChild(dayCard);
  cols.appendChild(schedCard);
  wrap.appendChild(cols);
  return wrap;
}
