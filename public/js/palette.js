import { closeModalA11y, createIconEl, openModalA11y } from './ui.js';

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function createCommandPalette({
  getState,
  store,
  onSelectDay,
  onSelectLeg,
  onSelectStop,
  onSelectPoi,
  onAction
}) {
  const modal = document.getElementById('command-palette');
  const input = document.getElementById('palette-input');
  const resultsEl = document.getElementById('palette-results');
  if (!modal || !input || !resultsEl) {
    return {
      open() {},
      close() {},
      toggle() {},
      isOpen() { return false; }
    };
  }

  let flatItems = [];
  let highlightedIndex = 0;

  function buildAllItems() {
    const state = getState();
    const trip = store.getTrip();
    const daysLabel = `Días (${trip.days.length})`;
    const legsLabel = `Tramos (${trip.legs.length})`;
    const stopsLabel = `Paradas (${trip.stops.length})`;
    const poisLabel = `Puntos de interés (${trip.pois.length})`;

    const actions = [
      {
        group: 'Acciones rápidas',
        id: 'act-designer',
        icon: 'sliders',
        title: 'Abrir diseñador de viaje (Destinos, precios y horarios)',
        subtitle: 'Atajo: tecla E',
        badge: 'Editar',
        keywords: 'diseñador editar agregar destino precio horario cronograma',
        run: () => onAction('openDesigner')
      },
      {
        group: 'Acciones rápidas',
        id: 'act-budget',
        icon: 'dollar',
        title: 'Ver presupuesto, viajeros y ajustes del viaje',
        subtitle: 'Desglose por ciudad, persona y moneda',
        badge: '€ / $',
        keywords: 'presupuesto costo dinero viajeros ajustes titulo fechas moneda',
        run: () => onAction('openBudget')
      },
      {
        group: 'Acciones rápidas',
        id: 'act-currency',
        icon: 'dollar',
        title: trip.meta?.currency === 'MXN' ? 'Cambiar moneda a Euros (€ EUR)' : 'Cambiar moneda a Pesos ($ MXN)',
        subtitle: `Tipo de cambio actual: 1 € = $${trip.meta?.exchangeRate || 21.5} MXN`,
        badge: trip.meta?.currency === 'MXN' ? 'EUR' : 'MXN',
        keywords: 'moneda pesos mxn euros eur divisa tipo cambio',
        run: () => onAction('toggleCurrency')
      },
      {
        group: 'Acciones rápidas',
        id: 'act-3d',
        icon: 'cube3d',
        title: state.is3D ? 'Cambiar mapa a vista 2D' : 'Activar edificios 3D en el mapa',
        subtitle: 'Atajo: tecla 3',
        badge: '3D',
        keywords: '3d edificios mapa vista 2d inclinacion',
        run: () => onAction('toggle3d')
      },
      {
        group: 'Acciones rápidas',
        id: 'act-theme',
        icon: state.darkMode ? 'sun' : 'moon',
        title: state.darkMode ? 'Cambiar a modo claro' : 'Activar modo nocturno',
        subtitle: 'Atajo: tecla D',
        badge: 'Tema',
        keywords: 'tema oscuro nocturno claro dark light',
        run: () => onAction('toggleTheme')
      },
      {
        group: 'Acciones rápidas',
        id: 'act-play',
        icon: state.playing ? 'pause' : 'play',
        title: state.playing ? 'Pausar recorrido animado' : 'Recorrer ruta completa animada',
        subtitle: 'Atajo: Espacio',
        badge: 'Ruta',
        keywords: 'recorrer play pausar animacion ruta',
        run: () => onAction('togglePlay')
      },
      {
        group: 'Acciones rápidas',
        id: 'act-comments',
        icon: 'comment',
        title: 'Ir a escribir un comentario',
        subtitle: 'Atajo: tecla C',
        badge: 'Feedback',
        keywords: 'comentar comentario feedback nota revision',
        run: () => onAction('jumpComment')
      },
      {
        group: 'Acciones rápidas',
        id: 'act-share',
        icon: 'share',
        title: 'Copiar enlace directo a la selección actual',
        subtitle: 'URL compartible para el grupo',
        badge: 'Link',
        keywords: 'compartir copiar enlace url whatsapp',
        run: () => onAction('share')
      },
      {
        group: 'Acciones rápidas',
        id: 'act-full',
        icon: 'compass',
        title: 'Restablecer vista completa de Europa',
        subtitle: 'Encuadrar toda la ruta',
        badge: '1:1',
        keywords: 'reset zoom completo europa ruta completa',
        run: () => onAction('fitAll')
      }
    ];

    const days = trip.days.map(d => ({
      group: daysLabel,
      id: `pal-day-${d.id}`,
      icon: 'activity',
      title: `Día ${d.num} · ${d.date} — ${d.city}`,
      subtitle: d.am,
      badge: `D${d.num}`,
      keywords: `dia ${d.num} ${d.date} ${d.city} ${d.am} ${d.pm} ${d.notes}`,
      run: () => onSelectDay(d.id)
    }));

    const legs = trip.legs.map(l => {
      const from = store.getStopById(l.from);
      const to = store.getStopById(l.to);
      if (!from || !to) return null;
      return {
        group: legsLabel,
        id: `pal-leg-${l.id}`,
        icon: l.mode === 'flight' ? 'plane' : 'train',
        title: `Tramo ${l.index} · ${from.short} → ${to.short} (${l.date})`,
        subtitle: `${l.modeLabel} · ${l.transitTime} · ${store.formatMoneyRange(l.costMin, l.costMax)}`,
        badge: l.transitTime,
        keywords: `tramo ${l.index} ${from.name} ${to.name} ${from.short} ${to.short} ${l.modeLabel} ${l.date} ${l.notes}`,
        run: () => onSelectLeg(l.id)
      };
    }).filter(Boolean);

    const stops = trip.stops.map(s => ({
      group: stopsLabel,
      id: `pal-stop-${s.id}`,
      icon: 'compass',
      title: `${s.order}. ${s.name} (${s.country})`,
      subtitle: `${s.dates} · ${s.focus}`,
      badge: s.nights > 0 ? `${s.nights}n` : 'Escala',
      keywords: `${s.name} ${s.short} ${s.country} ${s.focus} ${s.coffee} ${s.fitness}`,
      run: () => onSelectStop(s.id)
    }));

    const pois = trip.pois.map(p => ({
      group: poisLabel,
      id: `pal-poi-${p.id}`,
      icon: 'search',
      title: p.name,
      subtitle: 'Acercar a nivel calle y edificios 3D',
      badge: 'POI',
      keywords: `poi lugar edificio calle ${p.name}`,
      run: () => onSelectPoi(p)
    }));

    return { items: [...actions, ...days, ...legs, ...stops, ...pois], daysLabel, legsLabel };
  }

  function renderResults(queryText) {
    const q = normalizeText(queryText.trim());
    const { items: all, daysLabel, legsLabel } = buildAllItems();

    let matches;
    if (!q) {
      matches = [
        ...all.filter(item => item.group === 'Acciones rápidas'),
        ...all.filter(item => item.group === daysLabel).slice(0, 4),
        ...all.filter(item => item.group === legsLabel).slice(0, 3)
      ];
    } else {
      const tokens = q.split(/\s+/).filter(Boolean);
      matches = all.filter(item => {
        const hay = normalizeText(`${item.title} ${item.subtitle} ${item.keywords}`);
        return tokens.every(tok => hay.includes(tok));
      }).slice(0, 24);
    }

    flatItems = matches;
    if (highlightedIndex >= flatItems.length) {
      highlightedIndex = 0;
    }

    resultsEl.textContent = '';

    if (flatItems.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'py-10 text-center text-xs text-[#6E6E73] dark:text-[#98989D]';
      empty.textContent = `Sin resultados para "${queryText.trim()}". Prueba "Roma", "Pompeya", "Día 12", "Vuelo" o "3D".`;
      resultsEl.appendChild(empty);
      return;
    }

    const grouped = new Map();
    flatItems.forEach((item, idx) => {
      if (!grouped.has(item.group)) grouped.set(item.group, []);
      grouped.get(item.group).push({ item, idx });
    });

    grouped.forEach((entries, groupName) => {
      const section = document.createElement('div');
      section.className = 'mb-2 last:mb-0';

      const header = document.createElement('div');
      header.className = 'px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#8E8E93]';
      header.textContent = groupName;
      section.appendChild(header);

      entries.forEach(({ item, idx }) => {
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'palette-row w-full text-left px-3 py-2 rounded-xl flex items-center justify-between gap-3 transition-colors';
        row.dataset.index = String(idx);
        row.setAttribute('data-highlighted', idx === highlightedIndex ? 'true' : 'false');

        const left = document.createElement('div');
        left.className = 'flex items-center gap-2.5 min-w-0';

        const iconBox = document.createElement('span');
        iconBox.className = 'w-7 h-7 rounded-xl glass-subtle flex items-center justify-center shrink-0 text-[#007AFF] dark:text-[#0A84FF]';
        iconBox.appendChild(createIconEl(item.icon, 'w-3.5 h-3.5'));

        const textWrap = document.createElement('div');
        textWrap.className = 'min-w-0';

        const titleEl = document.createElement('div');
        titleEl.className = 'text-xs font-semibold truncate text-[#1D1D1F] dark:text-white';
        titleEl.textContent = item.title;

        const subEl = document.createElement('div');
        subEl.className = 'text-[11px] truncate text-[#6E6E73] dark:text-[#98989D]';
        subEl.textContent = item.subtitle;

        textWrap.appendChild(titleEl);
        textWrap.appendChild(subEl);
        left.appendChild(iconBox);
        left.appendChild(textWrap);

        const badge = document.createElement('span');
        badge.className = 'shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold glass-subtle text-[#6E6E73] dark:text-[#D1D1D6] tabular-nums';
        badge.textContent = item.badge;

        row.appendChild(left);
        row.appendChild(badge);

        row.addEventListener('mouseenter', () => {
          highlightedIndex = idx;
          updateHighlight();
        });
        row.addEventListener('click', () => {
          executeIndex(idx);
        });

        section.appendChild(row);
      });

      resultsEl.appendChild(section);
    });
  }

  function updateHighlight() {
    resultsEl.querySelectorAll('.palette-row').forEach((row) => {
      const idx = Number(row.dataset.index);
      const active = idx === highlightedIndex;
      row.setAttribute('data-highlighted', active ? 'true' : 'false');
      if (active) {
        row.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function executeIndex(idx) {
    const chosen = flatItems[idx];
    if (!chosen) return;
    close();
    chosen.run();
  }

  function isOpen() {
    return !modal.classList.contains('hidden');
  }

  function open() {
    highlightedIndex = 0;
    input.value = '';
    modal.classList.remove('hidden');
    renderResults('');
    openModalA11y(modal, input);
  }

  function close() {
    modal.classList.add('hidden');
    closeModalA11y(modal);
  }

  function toggle() {
    if (isOpen()) close();
    else open();
  }

  input.addEventListener('input', () => {
    highlightedIndex = 0;
    renderResults(input.value);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (flatItems.length > 0) {
        highlightedIndex = (highlightedIndex + 1) % flatItems.length;
        updateHighlight();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (flatItems.length > 0) {
        highlightedIndex = (highlightedIndex - 1 + flatItems.length) % flatItems.length;
        updateHighlight();
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      executeIndex(highlightedIndex);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      close();
    }
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });

  return { open, close, toggle, isOpen };
}
