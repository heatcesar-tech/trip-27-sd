import { closeModalA11y, createIconEl, openModalA11y, showToast } from '../ui.js';

export const INPUT_CLS = 'glass-input';
export const BTN_PRIMARY = 'glass-button-primary touch-target';
export const BTN_SUBTLE = 'glass-button touch-target';
export const BTN_DANGER = 'glass-button-danger touch-target';

export function validateCoords(lngVal, latVal) {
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

export function makeField(labelText, inputEl, colClass = '') {
  const wrap = document.createElement('label');
  wrap.className = `block space-y-1 ${colClass}`.trim();
  const lbl = document.createElement('span');
  lbl.className = 'block text-micro font-semibold uppercase tracking-wider text-ink-muted';
  lbl.textContent = labelText;
  wrap.appendChild(lbl);
  wrap.appendChild(inputEl);
  return wrap;
}

export function makeInput({ type = 'text', value = '', placeholder = '', min, max, step } = {}) {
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

export function makeTextarea({ value = '', placeholder = '', rows = 2 } = {}) {
  const el = document.createElement('textarea');
  el.rows = rows;
  el.value = value ?? '';
  el.placeholder = placeholder;
  el.className = `${INPUT_CLS} resize-y`;
  return el;
}

export function makeSelect(options, selectedValue = '') {
  const el = document.createElement('select');
  el.className = `${INPUT_CLS} bg-transparent`;
  options.forEach(opt => {
    const o = document.createElement('option');
    o.value = String(opt.value);
    o.textContent = opt.label;
    o.className = 'bg-white dark:bg-[#1C1C1E] text-ink-primary';
    if (String(opt.value) === String(selectedValue)) o.selected = true;
    el.appendChild(o);
  });
  return el;
}

export function makeInlineConfirmBtn({ label, confirmLabel = '¿Confirmar?', icon = 'trash', className = BTN_DANGER, onConfirm }) {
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
      btn.classList.add('ring-2', 'ring-status-danger/60');
    } else {
      btn.classList.remove('ring-2', 'ring-status-danger/60');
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

export function notifySyncToast(syncRes, customMsg) {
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

export function buildCoordPickerRow({ ctx, lngInput, latInput, cityInput, countryInput, searchHintLabel = 'Buscar ciudad (OSM)' }) {
  const { mapCtrl, modal, closeBtn, ui } = ctx;
  const wrap = document.createElement('div');
  wrap.className = 'sm:col-span-2 space-y-2 p-3 glass-card';

  const topRow = document.createElement('div');
  topRow.className = 'flex flex-wrap items-center gap-2';

  const geoQuery = makeInput({
    value: cityInput.value || '',
    placeholder: 'Buscar coordenadas en OpenStreetMap (ej. Florencia, Lisboa)...'
  });
  geoQuery.dataset.ignoreDirty = 'true';
  geoQuery.className = `${INPUT_CLS} flex-1 min-w-[160px]`;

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
  mapPickBtn.appendChild(createIconEl('mapPin', 'w-3.5 h-3.5 text-accent'));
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
    resultsBox.classList.remove('hidden');
    resultsBox.textContent = '';
    const loadingRow = document.createElement('div');
    loadingRow.className = 'w-full flex items-center gap-2 py-2 px-1 text-caption text-ink-secondary';
    const spinner = document.createElement('span');
    spinner.className = 'glass-spinner shrink-0';
    spinner.setAttribute('aria-hidden', 'true');
    const loadingTxt = document.createElement('span');
    loadingTxt.textContent = `Consultando OpenStreetMap para "${q}"...`;
    loadingRow.appendChild(spinner);
    loadingRow.appendChild(loadingTxt);
    resultsBox.appendChild(loadingRow);

    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&q=${encodeURIComponent(q)}`, {
        headers: { Accept: 'application/json' }
      });
      if (!res.ok) throw new Error('Error consultando Nominatim');
      const list = await res.json();
      resultsBox.textContent = '';
      if (!Array.isArray(list) || list.length === 0) {
        const emptyBox = document.createElement('div');
        emptyBox.className = 'glass-empty-state w-full py-3';
        emptyBox.textContent = 'Sin resultados en OSM. Intenta incluir el país o marca el punto en el mapa.';
        resultsBox.appendChild(emptyBox);
        showToast('Sin resultados; intenta con país incluido o marca en el mapa', 'info');
      } else {
        list.forEach(item => {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'glass-button touch-target px-2.5 py-1 rounded-ui-sm text-micro text-left hover:bg-accent/10';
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
              lngInput.dispatchEvent(new Event('input', { bubbles: true }));
              resultsBox.classList.add('hidden');
              showToast(`Ubicación fijada (${lat.toFixed(3)}, ${lng.toFixed(3)})`, 'success');
            }
          });
          resultsBox.appendChild(chip);
        });
      }
    } catch {
      resultsBox.textContent = '';
      const errBox = document.createElement('div');
      errBox.className = 'glass-error-state w-full py-3';
      errBox.textContent = 'No se pudo conectar con OpenStreetMap. Intenta de nuevo o usa "Marcar en mapa".';
      resultsBox.appendChild(errBox);
      showToast('No se pudo conectar con geocodificador; usa un preset o el mapa', 'error');
    } finally {
      geoBtn.disabled = false;
      geoBtnTxt.textContent = searchHintLabel;
    }
  });

  mapPickBtn.addEventListener('click', () => {
    if (!mapCtrl?.startPickLocation) return;
    closeModalA11y(modal);
    modal.classList.add('hidden');
    ui.open = false;
    showToast('Haz clic en cualquier punto del mapa para elegir ubicación (Esc cancela)', 'info');

    const mapCancelBtn = document.getElementById('map-pick-cancel');
    const cleanupAndRestore = (focusEl = closeBtn) => {
      window.removeEventListener('keydown', cancelEsc, true);
      mapCancelBtn?.removeEventListener('click', cancelByButton);
      modal.classList.remove('hidden');
      ui.open = true;
      openModalA11y(modal, focusEl);
    };

    const cancelByButton = () => {
      mapCtrl.cancelPickLocation();
      cleanupAndRestore(mapPickBtn);
    };

    const cancelEsc = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        mapCtrl.cancelPickLocation();
        cleanupAndRestore(mapPickBtn);
      }
    };

    window.addEventListener('keydown', cancelEsc, true);
    mapCancelBtn?.addEventListener('click', cancelByButton);

    mapCtrl.startPickLocation((picked) => {
      const lng = Array.isArray(picked) ? Number(picked[0]) : Number(picked?.lng);
      const lat = Array.isArray(picked) ? Number(picked[1]) : Number(picked?.lat);
      if (Number.isFinite(lng) && Number.isFinite(lat)) {
        lngInput.value = lng.toFixed(4);
        latInput.value = lat.toFixed(4);
        lngInput.dispatchEvent(new Event('input', { bubbles: true }));
        showToast(`Coordenadas tomadas del mapa (${lat.toFixed(3)}, ${lng.toFixed(3)})`, 'success');
      }
      cleanupAndRestore(lngInput);
    });
  });

  return wrap;
}
