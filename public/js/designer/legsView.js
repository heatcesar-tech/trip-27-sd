import { formatCostRange, parseCostRange } from '../store.js';
import { createIconEl, showToast } from '../ui.js';
import {
  BTN_PRIMARY,
  BTN_SUBTLE,
  makeField,
  makeInlineConfirmBtn,
  makeInput,
  makeSelect,
  makeTextarea,
  notifySyncToast
} from './controls.js';

export function renderLegsTab(ctx) {
  const { store, ui, guardDirty, setDirty, onTripMutated, syncFooterControls, renderBody } = ctx;
  const trip = store.getTrip();
  const legs = trip.legs;
  const stops = trip.stops;
  if (legs.length === 0) ui.legMode = 'add';
  else if (!ui.editingLegId || !store.getLegById(ui.editingLegId)) {
    ui.editingLegId = legs[0].id;
  }

  const layout = document.createElement('div');
  layout.className = 'grid grid-cols-1 lg:grid-cols-12 gap-4';

  const leftCol = document.createElement('div');
  leftCol.className = 'lg:col-span-5 space-y-2.5';

  const leftHdr = document.createElement('div');
  leftHdr.className = 'flex items-center justify-between gap-2';
  const leftTitle = document.createElement('div');
  leftTitle.className = 'text-xs font-semibold text-[#1D1D1F] dark:text-white';
  leftTitle.textContent = `Tramos y tarifas (${legs.length})`;

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = ui.legMode === 'add' ? BTN_PRIMARY : BTN_SUBTLE;
  addBtn.appendChild(createIconEl('plus', 'w-3.5 h-3.5'));
  const addTxt = document.createElement('span');
  addTxt.textContent = 'Nuevo tramo';
  addBtn.appendChild(addTxt);
  addBtn.addEventListener('click', () => {
    guardDirty(() => {
      ui.legMode = 'add';
      renderBody();
    });
  });

  leftHdr.appendChild(leftTitle);
  leftHdr.appendChild(addBtn);
  leftCol.appendChild(leftHdr);

  const listEl = document.createElement('div');
  listEl.className = 'space-y-1.5 max-h-[52vh] overflow-y-auto custom-scroll pr-1';

  legs.forEach(leg => {
    const fromStop = store.getStopById(leg.from);
    const toStop = store.getStopById(leg.to);
    if (!fromStop || !toStop) return;
    const selected = ui.legMode === 'edit' && ui.editingLegId === leg.id;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `w-full text-left p-2.5 rounded-2xl transition border ${
      selected
        ? 'bg-[#007AFF]/10 border-[#007AFF]/40 dark:bg-[#0A84FF]/15'
        : 'glass-subtle border-transparent hover:bg-white/80 dark:hover:bg-white/10'
    }`;
    btn.addEventListener('click', () => {
      guardDirty(() => {
        ui.legMode = 'edit';
        ui.editingLegId = leg.id;
        renderBody();
      });
    });

    const top = document.createElement('div');
    top.className = 'flex items-center justify-between gap-2 text-xs font-semibold text-[#1D1D1F] dark:text-white';
    const title = document.createElement('span');
    title.textContent = `#${leg.index} ${fromStop.short} → ${toStop.short}`;
    const price = document.createElement('span');
    price.className = 'text-[#34C759] dark:text-[#30D158] tabular-nums';
    price.textContent = store.formatMoneyRange(leg.costMin, leg.costMax);
    top.appendChild(title);
    top.appendChild(price);

    const sub = document.createElement('div');
    sub.className = 'text-[11px] text-[#6E6E73] dark:text-[#98989D] mt-0.5 truncate';
    sub.textContent = `${leg.date} · ${leg.transitTime} · ${leg.modeLabel}`;

    btn.appendChild(top);
    btn.appendChild(sub);
    listEl.appendChild(btn);
  });

  leftCol.appendChild(listEl);

  const rightCol = document.createElement('div');
  rightCol.className = 'lg:col-span-7 glass-subtle rounded-2xl p-4 space-y-3';

  const editingLeg = ui.legMode === 'edit' ? store.getLegById(ui.editingLegId) : null;
  const isNew = !editingLeg;

  const hdr = document.createElement('div');
  hdr.className = 'flex items-center justify-between gap-2';
  const title = document.createElement('div');
  title.className = 'text-sm font-semibold text-[#1D1D1F] dark:text-white';
  title.textContent = isNew
    ? 'Agregar nuevo tramo de transporte'
    : `Editar tramo #${editingLeg.index}`;
  hdr.appendChild(title);

  if (!isNew) {
    hdr.appendChild(makeInlineConfirmBtn({
      label: 'Eliminar tramo',
      confirmLabel: '¿Eliminar?',
      onConfirm: async () => {
        const res = await store.deleteLeg(editingLeg.id);
        ui.editingLegId = store.getTrip().legs[0]?.id || null;
        setDirty(false);
        onTripMutated({ focusLegId: ui.editingLegId, rebuildMap: true });
        syncFooterControls();
        renderBody();
        notifySyncToast(res, 'Tramo eliminado');
      }
    }));
  }
  rightCol.appendChild(hdr);

  const stopOpts = stops.map(s => ({ value: s.id, label: `#${s.order} ${s.name} (${s.short})` }));
  const fromSelect = makeSelect(stopOpts, editingLeg ? editingLeg.from : stops[0]?.id);
  const toSelect = makeSelect(stopOpts, editingLeg ? editingLeg.to : (stops[1]?.id || stops[0]?.id));
  const modeSelect = makeSelect([
    { value: 'highspeed', label: 'Tren Alta Velocidad (azul)' },
    { value: 'regional', label: 'Tren Regional / Celta (verde)' },
    { value: 'flight', label: 'Vuelo directo (naranja)' }
  ], editingLeg ? editingLeg.mode : 'highspeed');
  const modeLabelInput = makeInput({
    value: editingLeg ? editingLeg.modeLabel : '',
    placeholder: 'Ej. Frecciarossa 1000 / Vuelo Iberia'
  });
  const dateInput = makeInput({
    value: editingLeg ? editingLeg.date : 'Por definir',
    placeholder: 'Ej. 4 may'
  });
  const minsInput = makeInput({
    type: 'number',
    min: 5,
    max: 2400,
    value: editingLeg ? editingLeg.transitMinutes : 120
  });
  const doorInput = makeInput({
    value: editingLeg ? editingLeg.doorToDoor : '',
    placeholder: 'Ej. ~3 h 15 min'
  });
  const initRange = editingLeg ? parseCostRange(editingLeg) : { min: 35, max: 65 };
  const cMinInput = makeInput({
    type: 'number',
    min: 0,
    max: 10000,
    step: 'any',
    value: initRange.min
  });
  const cMaxInput = makeInput({
    type: 'number',
    min: 0,
    max: 10000,
    step: 'any',
    value: initRange.max
  });
  const notesInput = makeTextarea({
    value: editingLeg ? editingLeg.notes : '',
    placeholder: 'Reserva de asiento, estación de salida, consigna...',
    rows: 2
  });

  const recalcFromRoute = (showNotice = true) => {
    if (fromSelect.value === toSelect.value) return;
    const est = store.estimateLeg(fromSelect.value, toSelect.value, modeSelect.value);
    if (!est) return;
    minsInput.value = String(est.transitMinutes);
    doorInput.value = est.doorToDoor;
    cMinInput.value = String(est.costMin);
    cMaxInput.value = String(est.costMax);
    const fromShort = store.getStopById(fromSelect.value)?.short || '';
    const toShort = store.getStopById(toSelect.value)?.short || '';
    const curLabel = modeLabelInput.value.trim();
    if (!curLabel || /^(Vuelo directo|Tren Regional|Tren Alta Velocidad)/i.test(curLabel)) {
      modeLabelInput.value = modeSelect.value === 'flight'
        ? `Vuelo directo (${fromShort} → ${toShort})`
        : (modeSelect.value === 'regional' ? `Tren Regional (${fromShort} → ${toShort})` : `Tren Alta Velocidad (${fromShort} → ${toShort})`);
    }
    if (showNotice) {
      showToast(`Tarifa y tiempo estimados por distancia: ${formatCostRange(est.costMin, est.costMax)} · ${est.transitTime}`, 'info');
    }
  };

  fromSelect.addEventListener('change', () => recalcFromRoute(true));
  toSelect.addEventListener('change', () => recalcFromRoute(true));
  modeSelect.addEventListener('change', () => recalcFromRoute(true));

  if (isNew) recalcFromRoute(false);

  const form = document.createElement('form');
  form.className = 'grid grid-cols-1 sm:grid-cols-2 gap-3';
  form.appendChild(makeField('Origen', fromSelect));
  form.appendChild(makeField('Destino', toSelect));
  form.appendChild(makeField('Modo de transporte', modeSelect));
  form.appendChild(makeField('Fecha / día del tramo', dateInput));
  form.appendChild(makeField('Servicio / Línea', modeLabelInput, 'sm:col-span-2'));
  form.appendChild(makeField('Duración neta (minutos)', minsInput));
  form.appendChild(makeField('Puerta a puerta (texto)', doorInput));
  form.appendChild(makeField('Precio mínimo (€)', cMinInput));
  form.appendChild(makeField('Precio máximo (€)', cMaxInput));
  form.appendChild(makeField('Notas operativas', notesInput, 'sm:col-span-2'));

  const submitRow = document.createElement('div');
  submitRow.className = 'sm:col-span-2 flex flex-wrap items-center justify-between gap-2 pt-1';

  const leftActions = document.createElement('div');
  leftActions.className = 'flex items-center gap-2';
  const estBtn = document.createElement('button');
  estBtn.type = 'button';
  estBtn.className = BTN_SUBTLE;
  estBtn.appendChild(createIconEl('sliders', 'w-3.5 h-3.5 text-[#007AFF] dark:text-[#0A84FF]'));
  const estTxt = document.createElement('span');
  estTxt.textContent = 'Estimar por distancia';
  estBtn.appendChild(estTxt);
  estBtn.addEventListener('click', () => recalcFromRoute(true));
  leftActions.appendChild(estBtn);
  submitRow.appendChild(leftActions);

  const rightActions = document.createElement('div');
  rightActions.className = 'flex items-center gap-2 ml-auto';
  if (isNew && legs.length > 0) {
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = BTN_SUBTLE;
    cancelBtn.textContent = 'Cancelar';
    cancelBtn.addEventListener('click', () => {
      guardDirty(() => {
        ui.legMode = 'edit';
        renderBody();
      });
    });
    rightActions.appendChild(cancelBtn);
  }

  const saveBtn = document.createElement('button');
  saveBtn.type = 'submit';
  saveBtn.className = BTN_PRIMARY;
  saveBtn.appendChild(createIconEl(isNew ? 'plus' : 'check', 'w-3.5 h-3.5'));
  const saveTxt = document.createElement('span');
  saveTxt.textContent = isNew ? 'Agregar tramo' : 'Guardar cambios del tramo';
  saveBtn.appendChild(saveTxt);
  rightActions.appendChild(saveBtn);
  submitRow.appendChild(rightActions);
  form.appendChild(submitRow);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (fromSelect.value === toSelect.value) {
      showToast('Origen y destino deben ser distintos', 'error');
      return;
    }
    const cMin = Math.max(0, Number(cMinInput.value) || 0);
    const cMax = Math.max(cMin, Number(cMaxInput.value) || cMin);
    const mins = Math.max(5, Number(minsInput.value) || 60);
    const fromShort = store.getStopById(fromSelect.value)?.short || '';
    const toShort = store.getStopById(toSelect.value)?.short || '';
    const fallbackLabel = modeSelect.value === 'flight'
      ? `Vuelo directo (${fromShort} → ${toShort})`
      : (modeSelect.value === 'regional' ? `Tren Regional (${fromShort} → ${toShort})` : `Tren Alta Velocidad (${fromShort} → ${toShort})`);

    saveBtn.disabled = true;
    try {
      if (isNew) {
        const res = await store.addLeg({
          from: fromSelect.value,
          to: toSelect.value,
          date: dateInput.value.trim() || 'Por definir',
          mode: modeSelect.value,
          modeLabel: modeLabelInput.value.trim() || fallbackLabel,
          transitMinutes: mins,
          doorToDoor: doorInput.value.trim(),
          costMin: cMin,
          costMax: cMax,
          notes: notesInput.value.trim() || 'Tramo personalizado.'
        });
        ui.legMode = 'edit';
        ui.editingLegId = res.leg.id;
        setDirty(false);
        onTripMutated({ focusLegId: res.leg.id, rebuildMap: true });
        syncFooterControls();
        renderBody();
        notifySyncToast(res, 'Tramo agregado');
      } else {
        const res = await store.updateLeg(editingLeg.id, {
          from: fromSelect.value,
          to: toSelect.value,
          date: dateInput.value,
          mode: modeSelect.value,
          modeLabel: modeLabelInput.value.trim() || fallbackLabel,
          transitMinutes: mins,
          doorToDoor: doorInput.value,
          costMin: cMin,
          costMax: cMax,
          notes: notesInput.value
        });
        setDirty(false);
        onTripMutated({ focusLegId: editingLeg.id, rebuildMap: true });
        syncFooterControls();
        renderBody();
        notifySyncToast(res, `Tramo actualizado (${res.leg.cost})`);
      }
    } finally {
      saveBtn.disabled = false;
    }
  });

  rightCol.appendChild(form);
  layout.appendChild(leftCol);
  layout.appendChild(rightCol);
  return layout;
}
