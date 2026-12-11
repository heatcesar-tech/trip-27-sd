import { EUROPEAN_CITY_PRESETS } from '../data.js';
import { estimateLegStats } from '../store.js';
import { createIconEl, showToast } from '../ui.js';
import {
  BTN_PRIMARY,
  BTN_SUBTLE,
  buildCoordPickerRow,
  makeField,
  makeInlineConfirmBtn,
  makeInput,
  makeSelect,
  makeTextarea,
  notifySyncToast,
  validateCoords
} from './controls.js';

export function renderStopsTab(ctx) {
  const { store, ui, guardDirty, setDirty, onTripMutated, syncFooterControls, renderBody } = ctx;
  const trip = store.getTrip();
  const stops = trip.stops;
  if (!ui.editingStopId || !store.getStopById(ui.editingStopId)) {
    ui.editingStopId = stops[0]?.id || null;
  }

  const layout = document.createElement('div');
  layout.className = 'grid grid-cols-1 lg:grid-cols-12 gap-4';

  // Left column: Current Stops Order & CRUD
  const leftCol = document.createElement('div');
  leftCol.className = 'lg:col-span-5 space-y-2.5';

  const leftHdr = document.createElement('div');
  leftHdr.className = 'flex items-center justify-between gap-2';
  const leftTitle = document.createElement('div');
  leftTitle.className = 'text-xs font-semibold text-[#1D1D1F] dark:text-white';
  leftTitle.textContent = `Paradas de la ruta (${stops.length})`;

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = ui.stopMode === 'add' ? BTN_PRIMARY : BTN_SUBTLE;
  addBtn.appendChild(createIconEl('plus', 'w-3.5 h-3.5'));
  const addTxt = document.createElement('span');
  addTxt.textContent = 'Nuevo destino';
  addBtn.appendChild(addTxt);
  addBtn.addEventListener('click', () => {
    guardDirty(() => {
      ui.stopMode = 'add';
      renderBody();
    });
  });

  leftHdr.appendChild(leftTitle);
  leftHdr.appendChild(addBtn);
  leftCol.appendChild(leftHdr);

  const listEl = document.createElement('div');
  listEl.className = 'space-y-1.5 max-h-[52vh] overflow-y-auto custom-scroll pr-1';

  stops.forEach((stop, idx) => {
    const selected = ui.stopMode === 'edit' && ui.editingStopId === stop.id;
    const card = document.createElement('div');
    card.className = `p-2.5 rounded-2xl transition border ${
      selected
        ? 'bg-[#007AFF]/10 border-[#007AFF]/40 dark:bg-[#0A84FF]/15'
        : 'glass-subtle border-transparent'
    }`;

    const row = document.createElement('div');
    row.className = 'flex items-center justify-between gap-2';

    const infoBtn = document.createElement('button');
    infoBtn.type = 'button';
    infoBtn.className = 'text-left flex-1 min-w-0';
    infoBtn.addEventListener('click', () => {
      guardDirty(() => {
        ui.stopMode = 'edit';
        ui.editingStopId = stop.id;
        renderBody();
      });
    });

    const titleLine = document.createElement('div');
    titleLine.className = 'flex items-center gap-1.5 text-xs font-semibold text-[#1D1D1F] dark:text-white truncate';
    const badge = document.createElement('span');
    badge.className = 'px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-black/10 dark:bg-white/15 shrink-0 tabular-nums';
    badge.textContent = `#${stop.order} ${stop.short}`;
    const nameSpan = document.createElement('span');
    nameSpan.className = 'truncate';
    nameSpan.textContent = stop.name;
    titleLine.appendChild(badge);
    titleLine.appendChild(nameSpan);

    const subLine = document.createElement('div');
    subLine.className = 'text-[11px] text-[#6E6E73] dark:text-[#98989D] mt-0.5 truncate';
    const hpn = Math.max(0, Number(stop.hotelPerNight) || 0);
    const hotelTag = stop.nights > 0 && hpn > 0
      ? ` · Hotel ${store.formatMoney(hpn)}/n (${store.formatMoney(Math.round(stop.nights * hpn))})`
      : '';
    subLine.textContent = `${stop.country} · ${stop.dates} · ${stop.nights}n${hotelTag}`;

    infoBtn.appendChild(titleLine);
    infoBtn.appendChild(subLine);

    const actions = document.createElement('div');
    actions.className = 'flex items-center gap-1 shrink-0';

    const upBtn = document.createElement('button');
    upBtn.type = 'button';
    upBtn.disabled = idx === 0;
    upBtn.title = 'Subir orden';
    upBtn.className = 'apple-btn touch-target w-6 h-6 rounded-lg glass-subtle text-[11px] font-bold disabled:opacity-30';
    upBtn.textContent = '↑';
    upBtn.addEventListener('click', async () => {
      const res = await store.moveDestination(stop.id, -1);
      setDirty(false);
      onTripMutated({ focusStopId: stop.id });
      syncFooterControls();
      renderBody();
      notifySyncToast(res, `Movido #${stop.order}`);
    });

    const downBtn = document.createElement('button');
    downBtn.type = 'button';
    downBtn.disabled = idx === stops.length - 1;
    downBtn.title = 'Bajar orden';
    downBtn.className = 'apple-btn touch-target w-6 h-6 rounded-lg glass-subtle text-[11px] font-bold disabled:opacity-30';
    downBtn.textContent = '↓';
    downBtn.addEventListener('click', async () => {
      const res = await store.moveDestination(stop.id, 1);
      setDirty(false);
      onTripMutated({ focusStopId: stop.id });
      syncFooterControls();
      renderBody();
      notifySyncToast(res, `Movido #${stop.order}`);
    });

    actions.appendChild(upBtn);
    actions.appendChild(downBtn);
    row.appendChild(infoBtn);
    row.appendChild(actions);
    card.appendChild(row);
    listEl.appendChild(card);
  });

  leftCol.appendChild(listEl);

  // Right column: Add or Edit Form
  const rightCol = document.createElement('div');
  rightCol.className = 'lg:col-span-7 glass-subtle rounded-2xl p-4 space-y-3';

  if (ui.stopMode === 'add') {
    const hdr = document.createElement('div');
    hdr.className = 'text-sm font-semibold text-[#1D1D1F] dark:text-white';
    hdr.textContent = 'Incluir nuevo destino europeo';
    rightCol.appendChild(hdr);

    // Quick Presets Bar
    const presetWrap = document.createElement('div');
    presetWrap.className = 'space-y-1.5';
    const presetFilter = makeInput({ placeholder: 'Filtrar sugerencias (ej. Florencia, Lisboa, París)...' });
    presetFilter.dataset.ignoreDirty = 'true';
    const presetGrid = document.createElement('div');
    presetGrid.className = 'flex flex-wrap gap-1.5 max-h-24 overflow-y-auto custom-scroll p-0.5';

    const nameInput = makeInput({ placeholder: 'Ej. Florencia' });
    const shortInput = makeInput({ placeholder: 'Ej. FLR' });
    const countryInput = makeInput({ value: 'Italia', placeholder: 'Ej. Italia' });
    const lngInput = makeInput({ type: 'number', step: '0.0001', placeholder: '11.2558' });
    const latInput = makeInput({ type: 'number', step: '0.0001', placeholder: '43.7696' });
    const nightsInput = makeInput({ type: 'number', min: 0, max: 20, value: '2' });
    const hotelPerNightInput = makeInput({ type: 'number', min: 0, max: 10000, step: 'any', value: '120', placeholder: '120' });
    const datesInput = makeInput({ value: 'Por definir', placeholder: 'Ej. 6–8 may' });
    const focusInput = makeInput({ placeholder: 'Monumentos, arquitectura, barrios...' });
    const coffeeInput = makeInput({ placeholder: 'Cafetería recomendada' });
    const fitnessInput = makeInput({ placeholder: 'Gimnasio, paseo o sauna' });
    const luggageInput = makeInput({ value: 'Check-in 15:00 / Check-out 11:00.' });

    const paintPresets = (q = '') => {
      presetGrid.textContent = '';
      const norm = q.trim().toLowerCase();
      EUROPEAN_CITY_PRESETS.filter(p => !norm || `${p.name} ${p.country} ${p.short}`.toLowerCase().includes(norm))
        .forEach(p => {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'apple-btn px-2.5 py-1 rounded-full glass-subtle text-[11px] font-medium text-[#1D1D1F] dark:text-white hover:bg-[#007AFF]/15';
          chip.textContent = `${p.name} (${p.short})`;
          chip.addEventListener('click', () => {
            nameInput.value = p.name;
            shortInput.value = p.short;
            countryInput.value = p.country;
            lngInput.value = String(p.coords[0]);
            latInput.value = String(p.coords[1]);
            lngInput.dispatchEvent(new Event('input', { bubbles: true }));
            showToast(`Preset aplicado: ${p.name}`, 'info');
          });
          presetGrid.appendChild(chip);
        });
    };
    paintPresets();
    presetFilter.addEventListener('input', () => paintPresets(presetFilter.value));

    presetWrap.appendChild(presetFilter);
    presetWrap.appendChild(presetGrid);
    rightCol.appendChild(presetWrap);

    const form = document.createElement('form');
    form.className = 'grid grid-cols-1 sm:grid-cols-2 gap-3';

    const insertSelect = makeSelect(
      [
        ...stops.map(s => ({ value: s.id, label: `Después de #${s.order} ${s.name}` })),
        { value: '', label: 'Al final del circuito' }
      ],
      stops[stops.length - 1]?.id || ''
    );

    const modeSelect = makeSelect([
      { value: 'highspeed', label: 'Tren Alta Velocidad' },
      { value: 'regional', label: 'Tren Regional / Cercanías' },
      { value: 'flight', label: 'Vuelo directo' }
    ], 'highspeed');

    const legMinsInput = makeInput({ type: 'number', min: 10, placeholder: 'Auto según distancia' });
    const legCostMinInput = makeInput({ type: 'number', min: 0, step: 'any', placeholder: 'Auto € min' });
    const legCostMaxInput = makeInput({ type: 'number', min: 0, step: 'any', placeholder: 'Auto € max' });

    const refreshAddLegPlaceholders = () => {
      const lng = Number(lngInput.value);
      const lat = Number(latInput.value);
      const anchorStop = stops.find(s => s.id === insertSelect.value) || stops[stops.length - 1];
      if (!anchorStop || !Number.isFinite(lng) || !Number.isFinite(lat)) return;
      const est = estimateLegStats(anchorStop.coords, [lng, lat], modeSelect.value);
      legMinsInput.placeholder = `Auto: ~${est.transitMinutes} min`;
      legCostMinInput.placeholder = `Auto: €${est.costMin}`;
      legCostMaxInput.placeholder = `Auto: €${est.costMax}`;
    };
    insertSelect.addEventListener('change', refreshAddLegPlaceholders);
    modeSelect.addEventListener('change', refreshAddLegPlaceholders);
    lngInput.addEventListener('input', refreshAddLegPlaceholders);
    latInput.addEventListener('input', refreshAddLegPlaceholders);

    const createDaysCheck = document.createElement('input');
    createDaysCheck.type = 'checkbox';
    createDaysCheck.checked = true;
    createDaysCheck.className = 'rounded border-black/20 text-[#007AFF] focus:ring-[#007AFF]';

    form.appendChild(makeField('Ciudad / Destino *', nameInput));
    form.appendChild(makeField('Código (3-4 letras)', shortInput));
    form.appendChild(makeField('País', countryInput));
    form.appendChild(makeField('Fechas estimadas', datesInput));
    form.appendChild(makeField('Noches', nightsInput));
    form.appendChild(makeField('Hospedaje (€ / noche)', hotelPerNightInput));
    form.appendChild(makeField('Ubicación en la ruta', insertSelect, 'sm:col-span-2'));
    form.appendChild(makeField('Longitud', lngInput));
    form.appendChild(makeField('Latitud', latInput));
    form.appendChild(buildCoordPickerRow({ ctx, lngInput, latInput, cityInput: nameInput, countryInput }));
    form.appendChild(makeField('Transporte de conexión', modeSelect));
    form.appendChild(makeField('Duración conexión (min, opcional)', legMinsInput));
    form.appendChild(makeField('Costo min € (opcional)', legCostMinInput));
    form.appendChild(makeField('Costo max € (opcional)', legCostMaxInput));
    form.appendChild(makeField('Foco arquitectónico / plan', focusInput, 'sm:col-span-2'));
    form.appendChild(makeField('Café de especialidad', coffeeInput));
    form.appendChild(makeField('Gimnasio / actividad física', fitnessInput));
    form.appendChild(makeField('Equipaje / Hotel', luggageInput, 'sm:col-span-2'));

    const checkLabel = document.createElement('label');
    checkLabel.className = 'sm:col-span-2 flex items-center gap-2 text-xs text-[#3A3A3C] dark:text-[#D1D1D6] cursor-pointer';
    checkLabel.appendChild(createDaysCheck);
    const checkSpan = document.createElement('span');
    checkSpan.textContent = 'Crear días automáticamente en la agenda con bloques horarios 24h base';
    checkLabel.appendChild(checkSpan);
    form.appendChild(checkLabel);

    const submitRow = document.createElement('div');
    submitRow.className = 'sm:col-span-2 flex items-center justify-end gap-2 pt-1';
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = BTN_SUBTLE;
    cancelBtn.textContent = 'Cancelar';
    cancelBtn.addEventListener('click', () => {
      guardDirty(() => {
        ui.stopMode = 'edit';
        renderBody();
      });
    });

    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = BTN_PRIMARY;
    submitBtn.appendChild(createIconEl('plus', 'w-3.5 h-3.5'));
    const subTxt = document.createElement('span');
    subTxt.textContent = 'Agregar al circuito';
    submitBtn.appendChild(subTxt);

    submitRow.appendChild(cancelBtn);
    submitRow.appendChild(submitBtn);
    form.appendChild(submitRow);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const cleanName = nameInput.value.trim();
      if (!cleanName) {
        showToast('Ingresa el nombre del destino', 'error');
        return;
      }
      try {
        const validCoords = validateCoords(lngInput.value, latInput.value);
        submitBtn.disabled = true;
        const res = await store.addDestination({
          name: cleanName,
          short: shortInput.value.trim(),
          country: countryInput.value.trim() || 'Europa',
          coords: validCoords,
          nights: nightsInput.value,
          hotelPerNight: hotelPerNightInput.value !== '' ? Number(hotelPerNightInput.value) : null,
          dates: datesInput.value.trim() || 'Por definir',
          insertAfterStopId: insertSelect.value || null,
          focus: focusInput.value.trim() || undefined,
          coffee: coffeeInput.value.trim() || undefined,
          fitness: fitnessInput.value.trim() || undefined,
          luggage: luggageInput.value.trim() || undefined,
          createDays: createDaysCheck.checked,
          transportMode: modeSelect.value,
          legMinutes: legMinsInput.value ? Number(legMinsInput.value) : null,
          legCostMin: legCostMinInput.value !== '' ? Number(legCostMinInput.value) : null,
          legCostMax: legCostMaxInput.value !== '' ? Number(legCostMaxInput.value) : null
        });
        ui.stopMode = 'edit';
        ui.editingStopId = res.stop.id;
        setDirty(false);
        onTripMutated({ focusStopId: res.stop.id, rebuildMap: true });
        syncFooterControls();
        renderBody();
        notifySyncToast(res, `Destino agregado: ${res.stop.name}`);
      } catch (err) {
        showToast(err.message || 'No se pudo agregar destino', 'error');
      } finally {
        submitBtn.disabled = false;
      }
    });

    rightCol.appendChild(form);
  } else {
    const stop = store.getStopById(ui.editingStopId);
    if (stop) {
      const hdr = document.createElement('div');
      hdr.className = 'flex items-center justify-between gap-2';
      const title = document.createElement('div');
      title.className = 'text-sm font-semibold text-[#1D1D1F] dark:text-white';
      title.textContent = `Editar parada #${stop.order}: ${stop.name}`;

      const delBtn = makeInlineConfirmBtn({
        label: 'Eliminar destino',
        confirmLabel: '¿Confirmar baja?',
        onConfirm: async () => {
          try {
            const res = await store.deleteDestination(stop.id);
            ui.editingStopId = store.getTrip().stops[0]?.id || null;
            setDirty(false);
            onTripMutated({ focusStopId: ui.editingStopId, rebuildMap: true });
            syncFooterControls();
            renderBody();
            notifySyncToast(res, `Destino eliminado: ${stop.name}`);
          } catch (err) {
            showToast(err.message, 'error');
          }
        }
      });

      hdr.appendChild(title);
      hdr.appendChild(delBtn);
      rightCol.appendChild(hdr);

      const form = document.createElement('form');
      form.className = 'grid grid-cols-1 sm:grid-cols-2 gap-3';

      const nameInput = makeInput({ value: stop.name });
      const shortInput = makeInput({ value: stop.short });
      const countryInput = makeInput({ value: stop.country });
      const datesInput = makeInput({ value: stop.dates });
      const nightsInput = makeInput({ type: 'number', min: 0, max: 30, value: stop.nights });
      const hotelPerNightInput = makeInput({ type: 'number', min: 0, max: 10000, step: 'any', value: stop.hotelPerNight ?? 0 });
      const lngInput = makeInput({ type: 'number', step: '0.0001', value: stop.coords[0] });
      const latInput = makeInput({ type: 'number', step: '0.0001', value: stop.coords[1] });
      const focusInput = makeTextarea({ value: stop.focus, rows: 2 });
      const coffeeInput = makeInput({ value: stop.coffee });
      const fitnessInput = makeInput({ value: stop.fitness });
      const luggageInput = makeTextarea({ value: stop.luggage, rows: 2 });

      form.appendChild(makeField('Nombre', nameInput));
      form.appendChild(makeField('Código corto', shortInput));
      form.appendChild(makeField('País', countryInput));
      form.appendChild(makeField('Fechas', datesInput));
      form.appendChild(makeField('Noches', nightsInput));
      form.appendChild(makeField('Hospedaje (€ / noche)', hotelPerNightInput));
      form.appendChild(makeField('Longitud', lngInput));
      form.appendChild(makeField('Latitud', latInput));
      form.appendChild(buildCoordPickerRow({ ctx, lngInput, latInput, cityInput: nameInput, countryInput, searchHintLabel: 'Buscar coords (OSM)' }));
      form.appendChild(makeField('Foco arquitectónico', focusInput, 'sm:col-span-2'));
      form.appendChild(makeField('Café', coffeeInput));
      form.appendChild(makeField('Gimnasio / físico', fitnessInput));
      form.appendChild(makeField('Equipaje y logística', luggageInput, 'sm:col-span-2'));

      const btnRow = document.createElement('div');
      btnRow.className = 'sm:col-span-2 flex justify-end pt-1';
      const saveBtn = document.createElement('button');
      saveBtn.type = 'submit';
      saveBtn.className = BTN_PRIMARY;
      saveBtn.appendChild(createIconEl('check', 'w-3.5 h-3.5'));
      const saveTxt = document.createElement('span');
      saveTxt.textContent = 'Guardar destino';
      saveBtn.appendChild(saveTxt);
      btnRow.appendChild(saveBtn);
      form.appendChild(btnRow);

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const validCoords = validateCoords(lngInput.value, latInput.value);
          saveBtn.disabled = true;
          const res = await store.updateDestination(stop.id, {
            name: nameInput.value,
            short: shortInput.value,
            country: countryInput.value,
            dates: datesInput.value,
            nights: Number(nightsInput.value),
            hotelPerNight: Math.max(0, Number(hotelPerNightInput.value) || 0),
            coords: validCoords,
            focus: focusInput.value,
            coffee: coffeeInput.value,
            fitness: fitnessInput.value,
            luggage: luggageInput.value
          });
          setDirty(false);
          onTripMutated({ focusStopId: stop.id, rebuildMap: true });
          syncFooterControls();
          renderBody();
          notifySyncToast(res, `${res.stop.name} actualizado`);
        } catch (err) {
          showToast(err.message || 'Error guardando destino', 'error');
        } finally {
          saveBtn.disabled = false;
        }
      });

      rightCol.appendChild(form);
    }
  }

  layout.appendChild(leftCol);
  layout.appendChild(rightCol);
  return layout;
}
