import { EUROPEAN_CITY_PRESETS, SCHED_CATEGORIES } from './data.js';
import { estimateLegStats, formatCostRange, parseCostRange } from './store.js';
import { createIconEl, showToast, updateSegmentedGroup } from './ui.js';

function validateCoords(lngVal, latVal) {
  const lng = Number(lngVal);
  const lat = Number(latVal);
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) {
    throw new Error('Las coordenadas deben ser números válidos.');
  }
  if (lng < -180 || lng > 180 || lat < -85 || lat > 85) {
    throw new Error('Coordenadas fuera de rango (Lng -180..180, Lat -85..85).');
  }
  return [lng, lat];
}

function makeField(labelText, inputEl, colClass = '') {
  const wrap = document.createElement('label');
  wrap.className = `block space-y-1 ${colClass}`.trim();
  const lbl = document.createElement('span');
  lbl.className = 'block text-[10.5px] font-semibold uppercase tracking-wider text-[#6E6E73] dark:text-[#98989D]';
  lbl.textContent = labelText;
  wrap.appendChild(lbl);
  wrap.appendChild(inputEl);
  return wrap;
}

const INPUT_CLS = 'w-full px-3 py-1.5 rounded-xl glass-subtle text-xs text-[#1D1D1F] dark:text-white placeholder:text-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#007AFF]/50';
const BTN_PRIMARY = 'apple-btn inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#007AFF] text-white shadow-sm hover:opacity-95 disabled:opacity-40';
const BTN_SUBTLE = 'apple-btn inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold glass-subtle text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-40';
const BTN_DANGER = 'apple-btn inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-[#FF3B30]/12 text-[#FF3B30] dark:text-[#FF453A] hover:bg-[#FF3B30]/20';

function makeInput({ type = 'text', value = '', placeholder = '', min, max, step } = {}) {
  const el = document.createElement('input');
  el.type = type;
  el.value = value ?? '';
  el.placeholder = placeholder;
  el.className = INPUT_CLS;
  if (min !== undefined) el.min = String(min);
  if (max !== undefined) el.max = String(max);
  if (step !== undefined) el.step = String(step);
  return el;
}

function makeTextarea({ value = '', placeholder = '', rows = 2 } = {}) {
  const el = document.createElement('textarea');
  el.rows = rows;
  el.value = value ?? '';
  el.placeholder = placeholder;
  el.className = `${INPUT_CLS} resize-y`;
  return el;
}

function makeSelect(options, selectedValue = '') {
  const el = document.createElement('select');
  el.className = `${INPUT_CLS} bg-transparent`;
  options.forEach(opt => {
    const o = document.createElement('option');
    o.value = String(opt.value);
    o.textContent = opt.label;
    o.className = 'bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-white';
    if (String(opt.value) === String(selectedValue)) o.selected = true;
    el.appendChild(o);
  });
  return el;
}

function makeInlineConfirmBtn({ label, confirmLabel = '¿Confirmar?', icon = 'trash', className = BTN_DANGER, onConfirm }) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = className;
  let armed = false;
  let timer = null;

  const paint = () => {
    btn.textContent = '';
    if (icon) btn.appendChild(createIconEl(icon, 'w-3.5 h-3.5'));
    const s = document.createElement('span');
    s.textContent = armed ? confirmLabel : label;
    btn.appendChild(s);
    if (armed) {
      btn.classList.add('ring-2', 'ring-[#FF3B30]/60');
    } else {
      btn.classList.remove('ring-2', 'ring-[#FF3B30]/60');
    }
  };
  paint();

  btn.addEventListener('click', async () => {
    if (!armed) {
      armed = true;
      paint();
      timer = setTimeout(() => {
        armed = false;
        paint();
      }, 3200);
      return;
    }
    clearTimeout(timer);
    armed = false;
    paint();
    await onConfirm();
  });

  return btn;
}

function notifySyncToast(syncRes, customMsg) {
  if (!syncRes) return;
  if (customMsg) {
    const suffix = syncRes.syncedToDb ? 'sincronizado' : 'guardado en local (sin BD)';
    showToast(`${customMsg} · ${suffix}`, 'success');
  } else if (syncRes.syncedToDb) {
    showToast('Guardado y sincronizado en PostgreSQL', 'success');
  } else {
    showToast('Cambios guardados en local (sin BD)', 'info');
  }
}

export function createDesignerController({ store, mapCtrl, onTripMutated, getActiveSelection }) {
  const modal = document.getElementById('trip-designer-modal');
  const budgetBarEl = document.getElementById('designer-budget-bar');
  const bodyEl = document.getElementById('designer-body');
  const closeBtn = document.getElementById('designer-close');
  const footerCloseBtn = document.getElementById('designer-footer-close');
  const undoBtn = document.getElementById('designer-undo-btn');
  const exportBtn = document.getElementById('designer-export-btn');
  const resetWrap = document.getElementById('designer-reset-wrap');
  const tabBtns = document.querySelectorAll('.designer-tab');

  const ui = {
    open: false,
    tab: 'stops', // 'stops' | 'legs' | 'schedule'
    stopMode: 'edit', // 'add' | 'edit'
    editingStopId: null,
    legMode: 'edit', // 'add' | 'edit'
    editingLegId: null,
    editingDayId: null,
    addingDay: false
  };

  function syncFooterControls() {
    if (undoBtn) {
      undoBtn.disabled = !store.canUndo();
    }
  }

  function syncTabsUI() {
    tabBtns.forEach(btn => {
      const active = btn.dataset.designerTab === ui.tab;
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
      btn.className = `designer-tab apple-btn px-3 py-1 rounded-full text-xs ${
        active ? 'font-semibold text-[#1D1D1F] dark:text-white' : 'font-medium text-[#6E6E73] dark:text-[#98989D]'
      }`;
    });
    if (tabBtns[0]) updateSegmentedGroup(tabBtns[0].parentElement);
  }

  function buildCoordPickerRow(lngInput, latInput, cityInput, countryInput, searchHintLabel = 'Buscar ciudad (OSM)') {
    const wrap = document.createElement('div');
    wrap.className = 'sm:col-span-2 space-y-2 p-2.5 rounded-xl glass-subtle';

    const topRow = document.createElement('div');
    topRow.className = 'flex flex-wrap items-center gap-2';

    const geoQuery = makeInput({
      value: cityInput.value || '',
      placeholder: 'Buscar coordenadas en OpenStreetMap (ej. Florencia, Lisboa)...'
    });
    geoQuery.className = `${INPUT_CLS} flex-1 min-w-[180px]`;

    const geoBtn = document.createElement('button');
    geoBtn.type = 'button';
    geoBtn.className = BTN_SUBTLE;
    geoBtn.appendChild(createIconEl('search', 'w-3.5 h-3.5'));
    const geoBtnTxt = document.createElement('span');
    geoBtnTxt.textContent = searchHintLabel;
    geoBtn.appendChild(geoBtnTxt);

    const mapPickBtn = document.createElement('button');
    mapPickBtn.type = 'button';
    mapPickBtn.className = BTN_SUBTLE;
    mapPickBtn.appendChild(createIconEl('mapPin', 'w-3.5 h-3.5 text-[#007AFF] dark:text-[#0A84FF]'));
    const pickTxt = document.createElement('span');
    pickTxt.textContent = 'Marcar en mapa';
    mapPickBtn.appendChild(pickTxt);

    topRow.appendChild(geoQuery);
    topRow.appendChild(geoBtn);
    topRow.appendChild(mapPickBtn);
    wrap.appendChild(topRow);

    const resultsBox = document.createElement('div');
    resultsBox.className = 'hidden flex flex-wrap gap-1.5 pt-1';
    wrap.appendChild(resultsBox);

    geoBtn.addEventListener('click', async () => {
      const q = (geoQuery.value || cityInput.value || '').trim();
      if (!q) {
        showToast('Escribe el nombre de una ciudad o lugar primero', 'info');
        return;
      }
      geoBtn.disabled = true;
      geoBtnTxt.textContent = 'Buscando...';
      resultsBox.textContent = '';
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&q=${encodeURIComponent(q)}`, {
          headers: { Accept: 'application/json' }
        });
        if (!res.ok) throw new Error('Error consultando Nominatim');
        const list = await res.json();
        if (!Array.isArray(list) || list.length === 0) {
          showToast('Sin resultados; intenta con país incluido o marca en el mapa', 'info');
          resultsBox.classList.add('hidden');
        } else {
          resultsBox.classList.remove('hidden');
          list.forEach(item => {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'apple-btn px-2.5 py-1 rounded-lg glass-subtle text-[11px] text-left hover:bg-[#007AFF]/12 text-[#1D1D1F] dark:text-white';
            chip.textContent = item.display_name.split(',').slice(0, 3).join(', ');
            chip.addEventListener('click', () => {
              const lng = Number(item.lon);
              const lat = Number(item.lat);
              if (Number.isFinite(lng) && Number.isFinite(lat)) {
                lngInput.value = lng.toFixed(4);
                latInput.value = lat.toFixed(4);
                if (!cityInput.value.trim()) {
                  cityInput.value = item.name || item.display_name.split(',')[0].trim();
                }
                if (item.address?.country && !countryInput.value.trim()) {
                  countryInput.value = item.address.country;
                }
                resultsBox.classList.add('hidden');
                showToast(`Ubicación fijada (${lat.toFixed(3)}, ${lng.toFixed(3)})`, 'success');
              }
            });
            resultsBox.appendChild(chip);
          });
        }
      } catch {
        showToast('No se pudo conectar con geocodificador; usa un preset o el mapa', 'error');
      } finally {
        geoBtn.disabled = false;
        geoBtnTxt.textContent = searchHintLabel;
      }
    });

    mapPickBtn.addEventListener('click', () => {
      if (!mapCtrl?.startPickLocation) return;
      modal.classList.add('hidden');
      showToast('Haz clic en cualquier punto del mapa para elegir ubicación (Esc cancela)', 'info');

      const cancelEsc = (e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          mapCtrl.cancelPickLocation();
          window.removeEventListener('keydown', cancelEsc, true);
          modal.classList.remove('hidden');
          ui.open = true;
        }
      };
      window.addEventListener('keydown', cancelEsc, true);

      mapCtrl.startPickLocation((lngLat) => {
        window.removeEventListener('keydown', cancelEsc, true);
        lngInput.value = lngLat.lng.toFixed(4);
        latInput.value = lngLat.lat.toFixed(4);
        modal.classList.remove('hidden');
        ui.open = true;
        showToast(`Coordenadas tomadas del mapa (${lngLat.lat.toFixed(3)}, ${lngLat.lng.toFixed(3)})`, 'success');
      });
    });

    return wrap;
  }

  function renderStopsTab() {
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
      ui.stopMode = 'add';
      renderBody();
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
        ui.stopMode = 'edit';
        ui.editingStopId = stop.id;
        renderBody();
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
        ? ` · Hotel €${hpn}/n (€${Math.round(stop.nights * hpn)})`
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
      upBtn.className = 'apple-btn w-6 h-6 rounded-lg glass-subtle text-[11px] font-bold disabled:opacity-30';
      upBtn.textContent = '↑';
      upBtn.addEventListener('click', async () => {
        const res = await store.moveDestination(stop.id, -1);
        onTripMutated({ focusStopId: stop.id });
        syncFooterControls();
        renderBody();
        notifySyncToast(res, `Movido #${stop.order}`);
      });

      const downBtn = document.createElement('button');
      downBtn.type = 'button';
      downBtn.disabled = idx === stops.length - 1;
      downBtn.title = 'Bajar orden';
      downBtn.className = 'apple-btn w-6 h-6 rounded-lg glass-subtle text-[11px] font-bold disabled:opacity-30';
      downBtn.textContent = '↓';
      downBtn.addEventListener('click', async () => {
        const res = await store.moveDestination(stop.id, 1);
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
      form.appendChild(buildCoordPickerRow(lngInput, latInput, nameInput, countryInput));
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
        ui.stopMode = 'edit';
        renderBody();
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
        form.appendChild(buildCoordPickerRow(lngInput, latInput, nameInput, countryInput, 'Buscar coords (OSM)'));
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

  function renderLegsTab() {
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
      ui.legMode = 'add';
      renderBody();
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
        ui.legMode = 'edit';
        ui.editingLegId = leg.id;
        renderBody();
      });

      const top = document.createElement('div');
      top.className = 'flex items-center justify-between gap-2 text-xs font-semibold text-[#1D1D1F] dark:text-white';
      const title = document.createElement('span');
      title.textContent = `#${leg.index} ${fromStop.short} → ${toStop.short}`;
      const price = document.createElement('span');
      price.className = 'text-[#34C759] dark:text-[#30D158] tabular-nums';
      price.textContent = leg.cost;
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
        ui.legMode = 'edit';
        renderBody();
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

  function renderScheduleTab() {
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
    daySelect.addEventListener('change', () => {
      ui.addingDay = false;
      ui.editingDayId = daySelect.value;
      renderBody();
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
      ui.addingDay = !ui.addingDay;
      renderBody();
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
        ui.addingDay = false;
        renderBody();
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
    schedHdr.className = 'flex items-center justify-between gap-2';
    const schedTitle = document.createElement('div');
    schedTitle.className = 'text-xs font-semibold text-[#1D1D1F] dark:text-white';
    schedTitle.textContent = `Bloques horarios 24h (${day.timeline.length})`;
    schedHdr.appendChild(schedTitle);
    const dayActCost = day.timeline.reduce((s, b) => s + Math.max(0, Number(b.cost) || 0), 0);
    if (dayActCost > 0) {
      const actCostBadge = document.createElement('span');
      actCostBadge.className = 'px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#34C759]/15 text-[#1E7E34] dark:text-[#30D158] tabular-nums';
      actCostBadge.textContent = `Extras día: €${Math.round(dayActCost)}`;
      schedHdr.appendChild(actCostBadge);
    }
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

    // Block list
    const blockList = document.createElement('div');
    blockList.className = 'space-y-2 max-h-[38vh] overflow-y-auto custom-scroll pr-1';

    day.timeline.forEach((blk, idx) => {
      const rowForm = document.createElement('form');
      rowForm.className = 'p-2.5 rounded-xl bg-white/55 dark:bg-white/5 border border-black/5 dark:border-white/10 space-y-2';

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

  function renderBudgetBar() {
    if (!budgetBarEl) return;
    budgetBarEl.textContent = '';
    const m = store.computeMetrics();

    const left = document.createElement('div');
    left.className = 'flex flex-wrap items-center gap-2 text-[#3A3A3C] dark:text-[#D1D1D6]';

    const pill = (label, val, colorCls) => {
      const span = document.createElement('span');
      span.className = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full glass-subtle tabular-nums';
      const l = document.createElement('span');
      l.className = 'text-[#6E6E73] dark:text-[#98989D]';
      l.textContent = `${label}:`;
      const v = document.createElement('strong');
      v.className = colorCls;
      v.textContent = val;
      span.appendChild(l);
      span.appendChild(v);
      return span;
    };

    left.appendChild(pill('Transporte', m.transportCostLabel, 'text-[#007AFF] dark:text-[#0A84FF]'));
    left.appendChild(pill(`Hospedaje (${m.totalNights}n)`, `€${m.lodgingCost}`, 'text-[#5856D6] dark:text-[#A5A4F3]'));
    left.appendChild(pill('Actividades', `€${m.activitiesCost}`, 'text-[#AF52DE] dark:text-[#BF5AF2]'));

    const right = document.createElement('div');
    right.className = 'inline-flex items-center gap-1.5 font-semibold tabular-nums text-[#1D1D1F] dark:text-white';
    const totLbl = document.createElement('span');
    totLbl.className = 'text-[#6E6E73] dark:text-[#98989D] font-medium';
    totLbl.textContent = 'Total estimado:';
    const totVal = document.createElement('span');
    totVal.className = 'px-2.5 py-0.5 rounded-full bg-[#34C759]/15 text-[#1E7E34] dark:text-[#30D158] font-bold';
    totVal.textContent = m.costLabel;
    right.appendChild(totLbl);
    right.appendChild(totVal);

    budgetBarEl.appendChild(left);
    budgetBarEl.appendChild(right);
  }

  function renderBody() {
    if (!bodyEl) return;
    bodyEl.textContent = '';
    syncTabsUI();
    syncFooterControls();
    renderBudgetBar();

    if (ui.tab === 'stops') {
      bodyEl.appendChild(renderStopsTab());
    } else if (ui.tab === 'legs') {
      bodyEl.appendChild(renderLegsTab());
    } else {
      bodyEl.appendChild(renderScheduleTab());
    }
  }

  function open(tab = 'stops', targetId = null) {
    if (!modal) return;
    ui.tab = tab;
    ui.addingDay = false;
    const active = getActiveSelection ? getActiveSelection() : {};

    if (tab === 'stops') {
      if (targetId === 'new') {
        ui.stopMode = 'add';
      } else {
        ui.stopMode = 'edit';
        ui.editingStopId = targetId || active.stopId || ui.editingStopId;
      }
    } else if (tab === 'legs') {
      if (targetId === 'new') {
        ui.legMode = 'add';
      } else {
        ui.legMode = 'edit';
        ui.editingLegId = targetId || active.legId || ui.editingLegId;
      }
    } else if (tab === 'schedule') {
      ui.editingDayId = targetId || active.dayId || ui.editingDayId;
    }

    ui.open = true;
    modal.classList.remove('hidden');
    requestAnimationFrame(() => {
      renderBody();
    });
  }

  function close() {
    if (!modal) return;
    ui.open = false;
    if (mapCtrl?.cancelPickLocation) mapCtrl.cancelPickLocation();
    modal.classList.add('hidden');
  }

  // Wire static modal controls
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      ui.tab = btn.dataset.designerTab || 'stops';
      renderBody();
    });
  });

  closeBtn?.addEventListener('click', close);
  footerCloseBtn?.addEventListener('click', close);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });

  undoBtn?.addEventListener('click', async () => {
    const res = await store.undo();
    if (res.undone) {
      onTripMutated({ rebuildMap: true });
      syncFooterControls();
      renderBody();
      notifySyncToast(res, 'Último cambio revertido');
    }
  });

  exportBtn?.addEventListener('click', () => {
    store.exportTripJson();
    showToast('Itinerario exportado en JSON', 'success');
  });

  if (resetWrap) {
    resetWrap.textContent = '';
    resetWrap.appendChild(makeInlineConfirmBtn({
      label: 'Restaurar original',
      confirmLabel: '¿Confirmar restaurar?',
      icon: 'rotateCcw',
      className: BTN_DANGER,
      onConfirm: async () => {
        const res = await store.resetToDefault();
        ui.editingStopId = store.getTrip().stops[0]?.id || null;
        ui.editingLegId = store.getTrip().legs[0]?.id || null;
        ui.editingDayId = store.getTrip().days[0]?.id || null;
        onTripMutated({ resetSelection: true, rebuildMap: true });
        syncFooterControls();
        renderBody();
        showToast(res.syncedToDb ? 'Itinerario original restaurado y sincronizado' : 'Itinerario original restaurado', 'info');
      }
    }));
  }

  return {
    open,
    close,
    isOpen: () => ui.open
  };
}
