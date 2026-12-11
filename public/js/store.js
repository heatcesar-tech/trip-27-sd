import {
  AUTHOR_STORAGE_KEY,
  STAY_GROUPS,
  TRIP_STORAGE_KEY,
  createDefaultTripData
} from './data.js';

const STAY_PALETTE = [
  '#007AFF',
  '#5856D6',
  '#34C759',
  '#FF9500',
  '#00C7BE',
  '#AF52DE',
  '#FF2D55',
  '#32ADE6'
];

export function parseCostRange(leg) {
  if (typeof leg.costMin === 'number' && typeof leg.costMax === 'number') {
    return { min: Math.max(0, leg.costMin), max: Math.max(leg.costMin, leg.costMax) };
  }
  const nums = String(leg.cost || '').match(/\d+(?:[.,]\d+)?/g);
  if (!nums || nums.length === 0) return { min: 0, max: 0 };
  const parsed = nums.map(n => Number(n.replace(',', '.'))).filter(Number.isFinite);
  if (parsed.length === 0) return { min: 0, max: 0 };
  if (parsed.length === 1) return { min: parsed[0], max: parsed[0] };
  return { min: Math.min(...parsed), max: Math.max(...parsed) };
}

export function formatCostRange(minVal, maxVal) {
  const min = Number(minVal) || 0;
  const max = Math.max(min, Number(maxVal) || 0);
  const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.00$/, ''));
  if (min === max) return `€${fmt(min)}`;
  return `€${fmt(min)} – €${fmt(max)}`;
}

export function formatCurrency(eurAmount, meta = {}) {
  const currency = meta?.currency === 'MXN' ? 'MXN' : 'EUR';
  const rate = Number(meta?.exchangeRate) > 0 ? Number(meta.exchangeRate) : 21.5;
  const num = Math.max(0, Number(eurAmount) || 0);
  if (currency === 'MXN') {
    const mxn = Math.round(num * rate);
    return `$${mxn.toLocaleString('es-MX')} MXN`;
  }
  if (Number.isInteger(num) || num >= 100) {
    return `€${Math.round(num).toLocaleString('es-MX')}`;
  }
  return `€${num.toFixed(2).replace(/\.00$/, '')}`;
}

export function formatCurrencyRange(eurMin, eurMax, meta = {}) {
  const currency = meta?.currency === 'MXN' ? 'MXN' : 'EUR';
  const rate = Number(meta?.exchangeRate) > 0 ? Number(meta.exchangeRate) : 21.5;
  const min = Math.max(0, Number(eurMin) || 0);
  const max = Math.max(min, Number(eurMax) || 0);
  if (currency === 'MXN') {
    const mMin = Math.round(min * rate);
    const mMax = Math.round(max * rate);
    if (mMin === mMax) return `$${mMin.toLocaleString('es-MX')} MXN`;
    return `$${mMin.toLocaleString('es-MX')} – $${mMax.toLocaleString('es-MX')} MXN`;
  }
  const a = formatCurrency(min, meta);
  const b = formatCurrency(max, meta);
  return a === b ? a : `${a} – ${b}`;
}

export function formatMinutesLabel(totalMins) {
  const mins = Math.max(0, Math.round(Number(totalMins) || 0));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} h`;
  return `${h} h ${String(m).padStart(2, '0')} min`;
}

function haversineKm(c1, c2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(c2[1] - c1[1]);
  const dLon = toRad(c2[0] - c1[0]);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(c1[1])) * Math.cos(toRad(c2[1])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

const DEFAULT_HOTEL_BY_STOP = {
  'madrid-start': 135,
  milan: 145,
  roma: 150,
  napoles: 110,
  pompeya: 0,
  sorrento: 165,
  oporto: 120,
  vigo: 0,
  'madrid-end': 135
};

export function estimateLegStats(fromCoords, toCoords, mode) {
  const km = haversineKm(fromCoords, toCoords);
  if (mode === 'flight') {
    const mins = Math.max(55, Math.round((km / 740) * 60 + 35));
    const costMin = Math.max(25, Math.round(22 + km * 0.032));
    const costMax = Math.max(costMin + 15, Math.round(costMin * 1.75 + 18));
    return {
      transitMinutes: mins,
      transitTime: formatMinutesLabel(mins),
      doorToDoor: formatMinutesLabel(mins + 165),
      costMin,
      costMax
    };
  }
  if (mode === 'regional') {
    const mins = Math.max(20, Math.round((km / 75) * 60 + 10));
    const costMin = Math.max(3, Math.round((2 + km * 0.065) * 10) / 10);
    const costMax = Math.max(costMin + 3, Math.round((costMin * 1.6 + 3) * 10) / 10);
    return {
      transitMinutes: mins,
      transitTime: formatMinutesLabel(mins),
      doorToDoor: formatMinutesLabel(mins + 25),
      costMin,
      costMax
    };
  }
  const mins = Math.max(30, Math.round((km / 205) * 60 + 15));
  const costMin = Math.max(12, Math.round(10 + km * 0.055));
  const costMax = Math.max(costMin + 10, Math.round(costMin * 1.7 + 12));
  return {
    transitMinutes: mins,
    transitTime: formatMinutesLabel(mins),
    doorToDoor: formatMinutesLabel(mins + 45),
    costMin,
    costMax
  };
}

function slugifyId(prefix, name, existingIds) {
  const base = String(name || 'item')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24) || 'custom';
  let candidate = prefix ? `${prefix}-${base}` : base;
  let n = 2;
  while (existingIds.has(candidate)) {
    candidate = `${prefix ? `${prefix}-` : ''}${base}-${n++}`;
  }
  return candidate;
}

function makeDefaultTimeline(cityLabel, hasTransit = false) {
  return [
    { start: '00:00', end: '07:30', category: 'sleep', title: `Sueño nocturno en ${cityLabel}`, detail: 'Descanso nocturno completo.' },
    { start: '07:30', end: '08:30', category: 'meal', title: `Desayuno en ${cityLabel}`, detail: 'Café y desayuno tranquilo.' },
    hasTransit
      ? { start: '08:30', end: '12:30', category: 'transit', title: `Traslado hacia ${cityLabel}`, detail: 'Desplazamiento y check-in / consigna.' }
      : { start: '08:30', end: '13:00', category: 'activity', title: `Recorrido principal en ${cityLabel}`, detail: 'Arquitectura, historia y caminata urbana.' },
    { start: '13:00', end: '14:30', category: 'meal', title: `Comida local en ${cityLabel}`, detail: 'Almuerzo pausado.' },
    { start: '14:30', end: '16:30', category: 'rest', title: 'Descanso / recuperación', detail: 'Pausa de hidratación o siesta.' },
    { start: '16:30', end: '19:30', category: 'activity', title: `Paseo vespertino por ${cityLabel}`, detail: 'Miradores, café de especialidad o gimnasio.' },
    { start: '19:30', end: '21:30', category: 'meal', title: `Cena en ${cityLabel}`, detail: 'Cena tranquila.' },
    { start: '21:30', end: '23:00', category: 'rest', title: 'Cierre y descanso', detail: 'Preparación del día siguiente.' },
    { start: '23:00', end: '24:00', category: 'sleep', title: `Sueño nocturno en ${cityLabel}`, detail: 'Descanso reparador.' }
  ];
}

function validateAndNormalizeTrip(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (!Array.isArray(raw.stops) || !Array.isArray(raw.legs) || !Array.isArray(raw.days)) return null;
  if (raw.stops.length === 0) return null;

  const stops = raw.stops
    .filter(s => s && typeof s.id === 'string' && Array.isArray(s.coords) && s.coords.length === 2)
    .map((s, idx) => {
      const nights = Math.max(0, Number(s.nights) || 0);
      const hotelPerNight =
        typeof s.hotelPerNight === 'number' && Number.isFinite(s.hotelPerNight)
          ? Math.max(0, s.hotelPerNight)
          : (nights > 0 ? (DEFAULT_HOTEL_BY_STOP[s.id] ?? 120) : 0);
      return {
        ...s,
        order: idx + 1,
        coords: [Number(s.coords[0]), Number(s.coords[1])],
        nights,
        hotelPerNight
      };
    })
    .filter(s => Number.isFinite(s.coords[0]) && Number.isFinite(s.coords[1]));

  if (stops.length === 0) return null;
  const stopIds = new Set(stops.map(s => s.id));

  const legs = raw.legs
    .filter(l => l && typeof l.id === 'string' && stopIds.has(l.from) && stopIds.has(l.to))
    .map((l, idx) => {
      const range = parseCostRange(l);
      const mins = Math.max(1, Number(l.transitMinutes) || 60);
      return {
        ...l,
        index: idx + 1,
        transitMinutes: mins,
        transitTime: l.transitTime || formatMinutesLabel(mins),
        costMin: range.min,
        costMax: range.max,
        cost: formatCostRange(range.min, range.max)
      };
    });

  const days = raw.days
    .filter(d => d && typeof d.id === 'string')
    .map((d, idx) => ({
      ...d,
      num: idx + 1,
      timeline: Array.isArray(d.timeline)
        ? d.timeline
            .filter(b => b && b.start && b.end && b.category && b.title)
            .map(b => ({
              ...b,
              cost: Math.max(0, Number(b.cost) || 0)
            }))
            .sort((a, b) => a.start.localeCompare(b.start))
        : []
    }));

  const pois = Array.isArray(raw.pois)
    ? raw.pois.filter(p => p && Array.isArray(p.coords) && p.coords.length === 2)
    : [];

  const defaultMeta = createDefaultTripData().meta;
  const rawMeta = raw.meta && typeof raw.meta === 'object' ? raw.meta : {};
  const meta = {
    title: String(rawMeta.title || defaultMeta.title).trim() || defaultMeta.title,
    datesLabel: String(rawMeta.datesLabel || defaultMeta.datesLabel).trim() || defaultMeta.datesLabel,
    flightsLabel: String(rawMeta.flightsLabel || defaultMeta.flightsLabel).trim() || defaultMeta.flightsLabel,
    currency: rawMeta.currency === 'MXN' ? 'MXN' : 'EUR',
    exchangeRate:
      Number(rawMeta.exchangeRate) > 0 && Number.isFinite(Number(rawMeta.exchangeRate))
        ? Math.round(Number(rawMeta.exchangeRate) * 100) / 100
        : 21.5,
    travelers: Math.max(1, Math.min(20, Math.round(Number(rawMeta.travelers) || 2)))
  };

  return {
    meta,
    stops,
    legs,
    days,
    pois
  };
}

export function createTripStore({ onChange }) {
  let trip = validateAndNormalizeTrip(createDefaultTripData());
  try {
    const rawDraft = localStorage.getItem(TRIP_STORAGE_KEY);
    if (rawDraft) {
      const parsed = validateAndNormalizeTrip(JSON.parse(rawDraft));
      if (parsed) trip = parsed;
    }
  } catch {
    // Ignore invalid local draft
  }
  const undoStack = [];
  const MAX_UNDO = 20;

  function notify(changeMeta = {}) {
    if (onChange) onChange(trip, changeMeta);
  }

  function pushUndo() {
    undoStack.push(structuredClone(trip));
    if (undoStack.length > MAX_UNDO) undoStack.shift();
  }

  function renumber() {
    trip.stops.forEach((s, i) => {
      s.order = i + 1;
    });
    trip.legs.forEach((l, i) => {
      l.index = i + 1;
    });
    trip.days.forEach((d, i) => {
      d.num = i + 1;
    });
  }

  function saveToLocalStorage() {
    try {
      localStorage.setItem(TRIP_STORAGE_KEY, JSON.stringify(trip));
    } catch {
      // Ignore storage quota errors
    }
  }

  async function persist(changeSummary = '') {
    saveToLocalStorage();
    const authorName = (localStorage.getItem(AUTHOR_STORAGE_KEY) || '').trim() || 'Viajero';
    try {
      const res = await fetch('/api/trip', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trip,
          updated_by: authorName,
          change_summary: changeSummary
        })
      });
      if (!res.ok) return { syncedToDb: false };
      return { syncedToDb: true };
    } catch {
      return { syncedToDb: false };
    }
  }

  async function loadTrip() {
    let loadedFrom = 'default';
    try {
      const res = await fetch('/api/trip');
      if (res.ok) {
        const data = await res.json();
        if (data && data.exists && data.trip) {
          const valid = validateAndNormalizeTrip(data.trip);
          if (valid) {
            trip = valid;
            saveToLocalStorage();
            loadedFrom = 'db';
          }
        }
      }
    } catch {
      // Fallback below
    }

    if (loadedFrom === 'default') {
      try {
        const rawDraft = localStorage.getItem(TRIP_STORAGE_KEY);
        if (rawDraft) {
          const parsed = validateAndNormalizeTrip(JSON.parse(rawDraft));
          if (parsed) {
            trip = parsed;
            loadedFrom = 'local';
          }
        }
      } catch {
        // Use default
      }
    }

    notify({ source: loadedFrom });
    return loadedFrom;
  }

  function getTrip() {
    return trip;
  }

  function getStopById(id) {
    return trip.stops.find(s => s.id === id) || null;
  }

  function getLegById(id) {
    return trip.legs.find(l => l.id === id) || null;
  }

  function getDayById(id) {
    return trip.days.find(d => d.id === id) || null;
  }

  function computeMetrics() {
    const meta = trip.meta || createDefaultTripData().meta;
    const travelers = Math.max(1, Math.min(20, Math.round(Number(meta.travelers) || 2)));
    const totalNights = trip.stops.reduce((sum, s) => sum + Math.max(0, Number(s.nights) || 0), 0);
    let trainLegs = 0;
    let flightLegs = 0;
    let totalTransitMinutes = 0;
    let transportCostMin = 0;
    let transportCostMax = 0;

    trip.legs.forEach(leg => {
      if (leg.mode === 'flight') flightLegs += 1;
      else trainLegs += 1;
      totalTransitMinutes += Math.max(0, Number(leg.transitMinutes) || 0);
      const range = parseCostRange(leg);
      transportCostMin += range.min;
      transportCostMax += range.max;
    });

    const actByStop = new Map();
    let activitiesCost = 0;
    trip.days.forEach(d => {
      if (!Array.isArray(d.timeline)) return;
      const dayAct = d.timeline.reduce((s2, b) => s2 + Math.max(0, Number(b.cost) || 0), 0);
      activitiesCost += dayAct;
      if (d.stopId) {
        actByStop.set(d.stopId, (actByStop.get(d.stopId) || 0) + dayAct);
      }
    });

    const cityBreakdown = trip.stops.map(s => {
      const n = Math.max(0, Number(s.nights) || 0);
      const hpn = Math.max(0, Number(s.hotelPerNight) || 0);
      const lCost = Math.round(n * hpn);
      const aCost = Math.round(actByStop.get(s.id) || 0);
      return {
        stopId: s.id,
        order: s.order,
        name: s.name,
        short: s.short,
        country: s.country,
        nights: n,
        hotelPerNight: hpn,
        lodgingCost: lCost,
        activitiesCost: aCost,
        totalCost: lCost + aCost
      };
    });

    const lodgingCost = cityBreakdown.reduce((sum, c) => sum + c.lodgingCost, 0);

    const roundTMin = Math.round(transportCostMin);
    const roundTMax = Math.round(transportCostMax);
    const roundLodging = Math.round(lodgingCost);
    const roundAct = Math.round(activitiesCost);
    const costMin = roundTMin + roundLodging + roundAct;
    const costMax = roundTMax + roundLodging + roundAct;
    const perPersonMin = Math.round(costMin / travelers);
    const perPersonMax = Math.round(costMax / travelers);

    const transportCostLabel = formatCurrencyRange(roundTMin, roundTMax, meta);
    const lodgingCostLabel = formatCurrency(roundLodging, meta);
    const activitiesCostLabel = formatCurrency(roundAct, meta);
    const costLabel = formatCurrencyRange(costMin, costMax, meta);
    const perPersonLabel = formatCurrencyRange(perPersonMin, perPersonMax, meta);

    let costBreakdownLabel = `Transp. ${transportCostLabel} · Hotel ${lodgingCostLabel}`;
    if (roundAct > 0) costBreakdownLabel += ` · Act. ${activitiesCostLabel}`;

    return {
      currency: meta.currency || 'EUR',
      exchangeRate: Number(meta.exchangeRate) || 21.5,
      travelers,
      totalNights,
      trainLegs,
      flightLegs,
      totalLegs: trip.legs.length,
      totalDays: trip.days.length,
      totalTransitMinutes,
      transitLabel: formatMinutesLabel(totalTransitMinutes),
      transportCostMin: roundTMin,
      transportCostMax: roundTMax,
      transportCostLabel,
      lodgingCost: roundLodging,
      lodgingCostLabel,
      activitiesCost: roundAct,
      activitiesCostLabel,
      costMin,
      costMax,
      costLabel,
      perPersonMin,
      perPersonMax,
      perPersonLabel,
      costBreakdownLabel,
      cityBreakdown
    };
  }

  function estimateLeg(fromId, toId, mode = 'highspeed') {
    const fromStop = getStopById(fromId);
    const toStop = getStopById(toId);
    if (!fromStop || !toStop) return null;
    return estimateLegStats(fromStop.coords, toStop.coords, mode);
  }

  function computeStayGroups() {
    const defaultIds = new Set(STAY_GROUPS.flatMap(g => g.dayIds));
    const currentDayIds = new Set(trip.days.map(d => d.id));
    const isExactDefault =
      trip.days.length === 16 &&
      [...defaultIds].every(id => currentDayIds.has(id));

    if (isExactDefault) {
      return STAY_GROUPS;
    }

    const groups = [];
    const colorByStop = new Map();
    let colorIdx = 0;

    trip.days.forEach(day => {
      const stop = getStopById(day.stopId);
      const isFlightDay =
        day.city.toLowerCase().includes('vuelo nocturno') ||
        day.city.toLowerCase().includes('salida');
      const groupStopId = stop ? stop.id : (day.stopId || 'custom');
      const key = isFlightDay ? `fly-${day.id}` : `stay-${groupStopId}`;
      const last = groups[groups.length - 1];

      if (last && last.key === key && !isFlightDay) {
        last.dayIds.push(day.id);
        last.nights = stop && stop.nights > 0 ? stop.nights : last.dayIds.length;
        const short = stop ? stop.short : 'VIA';
        last.label = `${short} · ${last.nights}n`;
      } else {
        if (!colorByStop.has(groupStopId)) {
          colorByStop.set(groupStopId, STAY_PALETTE[colorIdx % STAY_PALETTE.length]);
          colorIdx += 1;
        }
        const color = isFlightDay ? '#8E8E93' : colorByStop.get(groupStopId);
        const nights = isFlightDay ? 0 : (stop && stop.nights > 0 ? stop.nights : 1);
        const short = stop ? stop.short : 'VIA';
        groups.push({
          key,
          label: isFlightDay ? (day.num === 1 ? 'Vuelo' : 'Regreso') : `${short} · ${nights}n`,
          nights,
          stopId: groupStopId,
          color,
          dayIds: [day.id]
        });
      }
    });

    return groups;
  }

  function computeRouteStrip() {
    return trip.stops.map((stop, idx) => {
      const nextStop = trip.stops[idx + 1];
      let arrow = '';
      if (nextStop) {
        const leg = trip.legs.find(l => l.from === stop.id && l.to === nextStop.id);
        arrow = leg && leg.mode === 'flight' ? 'plane' : 'arrow';
      }
      return {
        id: stop.id,
        label: stop.nights > 0 ? `${stop.short} (${stop.nights}n)` : stop.short,
        arrow
      };
    });
  }

  // ---------------- CRUD Mutators ----------------
  async function addDestination({
    name,
    short,
    country,
    coords,
    nights = 2,
    hotelPerNight = null,
    dates = 'Por definir',
    insertAfterStopId = null,
    focus = 'Exploración histórica, arquitectura y gastronomía local.',
    coffee = 'Cafeterías de especialidad locales',
    fitness = 'Gimnasio con pase diario o caminata urbana',
    luggage = 'Check-in 15:00 / Check-out 11:00.',
    createDays = true,
    transportMode = 'highspeed',
    legCostMin = null,
    legCostMax = null,
    legMinutes = null
  }) {
    const cleanCoords = [Number(coords[0]), Number(coords[1])];
    if (!Number.isFinite(cleanCoords[0]) || !Number.isFinite(cleanCoords[1])) {
      throw new Error('Coordenadas inválidas.');
    }

    pushUndo();

    const stopIds = new Set(trip.stops.map(s => s.id));
    const newStopId = slugifyId('', name, stopIds);
    const cleanShort = (short || name.slice(0, 3)).toUpperCase().slice(0, 4);
    const cleanNights = Math.max(0, Math.min(20, Math.round(Number(nights) || 0)));
    const cleanHotel =
      hotelPerNight !== null && hotelPerNight !== '' && Number.isFinite(Number(hotelPerNight))
        ? Math.max(0, Number(hotelPerNight))
        : (cleanNights > 0 ? 120 : 0);

    const newStop = {
      id: newStopId,
      order: trip.stops.length + 1,
      name: name.trim(),
      short: cleanShort,
      country: (country || 'Europa').trim(),
      coords: cleanCoords,
      dates: (dates || 'Por definir').trim(),
      nights: cleanNights,
      hotelPerNight: cleanHotel,
      focus: focus.trim(),
      coffee: coffee.trim(),
      fitness: fitness.trim(),
      luggage: luggage.trim()
    };

    let insertIdx = trip.stops.length;
    if (insertAfterStopId) {
      const foundIdx = trip.stops.findIndex(s => s.id === insertAfterStopId);
      if (foundIdx !== -1) insertIdx = foundIdx + 1;
    }

    const prevStop = insertIdx > 0 ? trip.stops[insertIdx - 1] : null;
    const nextStop = insertIdx < trip.stops.length ? trip.stops[insertIdx] : null;

    trip.stops.splice(insertIdx, 0, newStop);

    const legIds = new Set(trip.legs.map(l => l.id));
    let createdLegId = null;

    // If inserting between two stops that were connected by a leg, split that leg
    if (prevStop && nextStop) {
      const existingBetweenIdx = trip.legs.findIndex(l => l.from === prevStop.id && l.to === nextStop.id);
      const stats1 = estimateLegStats(prevStop.coords, newStop.coords, transportMode);
      const mins1 = legMinutes ? Math.max(10, Number(legMinutes)) : stats1.transitMinutes;
      const cMin1 = legCostMin !== null && legCostMin !== '' ? Math.max(0, Number(legCostMin)) : stats1.costMin;
      const cMax1 = legCostMax !== null && legCostMax !== '' ? Math.max(cMin1, Number(legCostMax)) : stats1.costMax;

      const leg1Id = slugifyId('leg', `${prevStop.short}-${newStop.short}`, legIds);
      legIds.add(leg1Id);
      createdLegId = leg1Id;

      const leg1 = {
        id: leg1Id,
        index: 1,
        from: prevStop.id,
        to: newStop.id,
        date: newStop.dates,
        mode: transportMode,
        modeLabel: transportMode === 'flight'
          ? `Vuelo directo (${prevStop.short} → ${newStop.short})`
          : (transportMode === 'regional' ? `Tren Regional (${prevStop.short} → ${newStop.short})` : `Tren Alta Velocidad (${prevStop.short} → ${newStop.short})`),
        transitTime: formatMinutesLabel(mins1),
        doorToDoor: stats1.doorToDoor,
        costMin: cMin1,
        costMax: cMax1,
        cost: formatCostRange(cMin1, cMax1),
        transitMinutes: mins1,
        notes: `Tramo agregado hacia ${newStop.name}.`
      };

      const stats2 = estimateLegStats(newStop.coords, nextStop.coords, transportMode);
      const leg2Id = slugifyId('leg', `${newStop.short}-${nextStop.short}`, legIds);
      legIds.add(leg2Id);

      const leg2 = {
        id: leg2Id,
        index: 2,
        from: newStop.id,
        to: nextStop.id,
        date: nextStop.dates,
        mode: transportMode,
        modeLabel: transportMode === 'flight'
          ? `Vuelo directo (${newStop.short} → ${nextStop.short})`
          : (transportMode === 'regional' ? `Tren Regional (${newStop.short} → ${nextStop.short})` : `Tren Alta Velocidad (${newStop.short} → ${nextStop.short})`),
        transitTime: stats2.transitTime,
        doorToDoor: stats2.doorToDoor,
        costMin: stats2.costMin,
        costMax: stats2.costMax,
        cost: formatCostRange(stats2.costMin, stats2.costMax),
        transitMinutes: stats2.transitMinutes,
        notes: `Conexión desde ${newStop.name} hacia ${nextStop.name}.`
      };

      if (existingBetweenIdx !== -1) {
        trip.legs.splice(existingBetweenIdx, 1, leg1, leg2);
      } else {
        trip.legs.push(leg1, leg2);
      }
    } else if (prevStop) {
      const stats = estimateLegStats(prevStop.coords, newStop.coords, transportMode);
      const mins = legMinutes ? Math.max(10, Number(legMinutes)) : stats.transitMinutes;
      const cMin = legCostMin !== null && legCostMin !== '' ? Math.max(0, Number(legCostMin)) : stats.costMin;
      const cMax = legCostMax !== null && legCostMax !== '' ? Math.max(cMin, Number(legCostMax)) : stats.costMax;
      const legId = slugifyId('leg', `${prevStop.short}-${newStop.short}`, legIds);
      createdLegId = legId;

      trip.legs.push({
        id: legId,
        index: trip.legs.length + 1,
        from: prevStop.id,
        to: newStop.id,
        date: newStop.dates,
        mode: transportMode,
        modeLabel: transportMode === 'flight'
          ? `Vuelo directo (${prevStop.short} → ${newStop.short})`
          : (transportMode === 'regional' ? `Tren Regional (${prevStop.short} → ${newStop.short})` : `Tren Alta Velocidad (${prevStop.short} → ${newStop.short})`),
        transitTime: formatMinutesLabel(mins),
        doorToDoor: stats.doorToDoor,
        costMin: cMin,
        costMax: cMax,
        cost: formatCostRange(cMin, cMax),
        transitMinutes: mins,
        notes: `Tramo agregado hacia ${newStop.name}.`
      });
    }

    if (createDays) {
      const dayIds = new Set(trip.days.map(d => d.id));
      const count = Math.max(1, cleanNights || 1);
      for (let i = 0; i < count; i++) {
        const dayId = slugifyId('d', `${newStop.short}-${i + 1}`, dayIds);
        dayIds.add(dayId);
        const isFirst = i === 0;
        trip.days.push({
          id: dayId,
          num: trip.days.length + 1,
          date: newStop.dates,
          city: isFirst && prevStop ? `${prevStop.name.split(' ')[0]} → ${newStop.name}` : newStop.name,
          stopId: newStop.id,
          legId: isFirst ? createdLegId : null,
          am: isFirst ? `Llegada a ${newStop.name}, check-in/consigna y primer recorrido.` : newStop.focus,
          pm: `Café (${newStop.coffee}), actividad física y cena en ${newStop.name}.`,
          transit: isFirst && createdLegId ? `Llegada a ${newStop.name}.` : 'Movilidad urbana a pie o transporte local.',
          notes: newStop.luggage,
          timeline: makeDefaultTimeline(newStop.name, isFirst)
        });
      }
    }

    renumber();
    notify({ action: 'addDestination', stopId: newStop.id });
    const syncRes = await persist(`Destino agregado: ${newStop.name} (${newStop.nights}n)`);
    return { stop: newStop, legId: createdLegId, ...syncRes };
  }

  async function updateDestination(stopId, patch) {
    const stop = getStopById(stopId);
    if (!stop) return null;
    pushUndo();

    if (patch.name !== undefined) stop.name = String(patch.name).trim() || stop.name;
    if (patch.short !== undefined) stop.short = String(patch.short).trim().toUpperCase().slice(0, 4) || stop.short;
    if (patch.country !== undefined) stop.country = String(patch.country).trim() || stop.country;
    if (patch.dates !== undefined) stop.dates = String(patch.dates).trim();
    if (patch.nights !== undefined) stop.nights = Math.max(0, Math.min(30, Number(patch.nights) || 0));
    if (patch.hotelPerNight !== undefined && Number.isFinite(Number(patch.hotelPerNight))) {
      stop.hotelPerNight = Math.max(0, Number(patch.hotelPerNight));
    }
    if (patch.focus !== undefined) stop.focus = String(patch.focus).trim();
    if (patch.coffee !== undefined) stop.coffee = String(patch.coffee).trim();
    if (patch.fitness !== undefined) stop.fitness = String(patch.fitness).trim();
    if (patch.luggage !== undefined) stop.luggage = String(patch.luggage).trim();
    if (Array.isArray(patch.coords) && patch.coords.length === 2) {
      const lng = Number(patch.coords[0]);
      const lat = Number(patch.coords[1]);
      if (Number.isFinite(lng) && Number.isFinite(lat)) stop.coords = [lng, lat];
    }

    renumber();
    notify({ action: 'updateDestination', stopId });
    const syncRes = await persist(`Destino actualizado: ${stop.name}`);
    return { stop, ...syncRes };
  }

  async function moveDestination(stopId, delta) {
    const idx = trip.stops.findIndex(s => s.id === stopId);
    if (idx === -1) return null;
    const targetIdx = idx + delta;
    if (targetIdx < 0 || targetIdx >= trip.stops.length) return null;

    pushUndo();
    const [moved] = trip.stops.splice(idx, 1);
    trip.stops.splice(targetIdx, 0, moved);
    renumber();
    notify({ action: 'moveDestination', stopId });
    const syncRes = await persist(`Orden de destinos actualizado (${moved.name})`);
    return { stop: moved, ...syncRes };
  }

  async function deleteDestination(stopId) {
    if (trip.stops.length <= 1) {
      throw new Error('El viaje debe conservar al menos un destino.');
    }
    const idx = trip.stops.findIndex(s => s.id === stopId);
    if (idx === -1) return null;

    pushUndo();
    const removed = trip.stops[idx];
    const prevStop = idx > 0 ? trip.stops[idx - 1] : null;
    const nextStop = idx < trip.stops.length - 1 ? trip.stops[idx + 1] : null;

    trip.stops.splice(idx, 1);

    // Reconnect adjacent stops if an intermediate stop was removed
    const incoming = trip.legs.find(l => l.to === stopId);
    const outgoing = trip.legs.find(l => l.from === stopId);
    trip.legs = trip.legs.filter(l => l.from !== stopId && l.to !== stopId);

    if (prevStop && nextStop && incoming && outgoing) {
      const alreadyConnected = trip.legs.some(l => l.from === prevStop.id && l.to === nextStop.id);
      if (!alreadyConnected) {
        const mode = incoming.mode === 'flight' || outgoing.mode === 'flight' ? 'flight' : 'highspeed';
        const stats = estimateLegStats(prevStop.coords, nextStop.coords, mode);
        const legIds = new Set(trip.legs.map(l => l.id));
        const newLegId = slugifyId('leg', `${prevStop.short}-${nextStop.short}`, legIds);
        trip.legs.push({
          id: newLegId,
          index: trip.legs.length + 1,
          from: prevStop.id,
          to: nextStop.id,
          date: nextStop.dates,
          mode,
          modeLabel: mode === 'flight'
            ? `Vuelo directo (${prevStop.short} → ${nextStop.short})`
            : `Tren AV (${prevStop.short} → ${nextStop.short})`,
          transitTime: stats.transitTime,
          doorToDoor: stats.doorToDoor,
          costMin: stats.costMin,
          costMax: stats.costMax,
          cost: formatCostRange(stats.costMin, stats.costMax),
          transitMinutes: stats.transitMinutes,
          notes: `Enlace directo tras eliminar ${removed.name}.`
        });
      }
    }

    // Reassign days referencing removed stop
    const fallbackStopId = (prevStop || nextStop || trip.stops[0]).id;
    trip.days = trip.days.filter(d => d.stopId !== stopId);
    trip.days.forEach(d => {
      if (d.legId && !trip.legs.some(l => l.id === d.legId)) d.legId = null;
      if (!trip.stops.some(s => s.id === d.stopId)) d.stopId = fallbackStopId;
    });

    renumber();
    notify({ action: 'deleteDestination', stopId });
    const syncRes = await persist(`Destino eliminado: ${removed.name}`);
    return { removed, ...syncRes };
  }

  async function addLeg({
    from,
    to,
    date,
    mode = 'highspeed',
    modeLabel,
    transitMinutes = 120,
    doorToDoor,
    costMin = 25,
    costMax = 55,
    notes = ''
  }) {
    if (!getStopById(from) || !getStopById(to)) {
      throw new Error('Selecciona origen y destino válidos.');
    }
    pushUndo();
    const legIds = new Set(trip.legs.map(l => l.id));
    const fromStop = getStopById(from);
    const toStop = getStopById(to);
    const id = slugifyId('leg', `${fromStop.short}-${toStop.short}`, legIds);
    const mins = Math.max(10, Math.round(Number(transitMinutes) || 60));
    const cMin = Math.max(0, Number(costMin) || 0);
    const cMax = Math.max(cMin, Number(costMax) || cMin);

    const newLeg = {
      id,
      index: trip.legs.length + 1,
      from,
      to,
      date: (date || toStop.dates).trim(),
      mode,
      modeLabel: (modeLabel || (mode === 'flight' ? 'Vuelo directo' : (mode === 'regional' ? 'Tren Regional' : 'Tren Alta Velocidad'))).trim(),
      transitTime: formatMinutesLabel(mins),
      doorToDoor: (doorToDoor || formatMinutesLabel(mins + 45)).trim(),
      costMin: cMin,
      costMax: cMax,
      cost: formatCostRange(cMin, cMax),
      transitMinutes: mins,
      notes: (notes || '').trim()
    };

    trip.legs.push(newLeg);
    renumber();
    notify({ action: 'addLeg', legId: id });
    const syncRes = await persist(`Nuevo tramo: ${fromStop.short} → ${toStop.short} (${newLeg.cost})`);
    return { leg: newLeg, ...syncRes };
  }

  async function updateLeg(legId, patch) {
    const leg = getLegById(legId);
    if (!leg) return null;
    pushUndo();

    if (patch.from && getStopById(patch.from)) leg.from = patch.from;
    if (patch.to && getStopById(patch.to)) leg.to = patch.to;
    if (patch.date !== undefined) leg.date = String(patch.date).trim();
    if (patch.mode !== undefined) leg.mode = patch.mode;
    if (patch.modeLabel !== undefined) leg.modeLabel = String(patch.modeLabel).trim() || leg.modeLabel;
    if (patch.doorToDoor !== undefined) leg.doorToDoor = String(patch.doorToDoor).trim();
    if (patch.notes !== undefined) leg.notes = String(patch.notes).trim();

    if (patch.transitMinutes !== undefined) {
      const mins = Math.max(5, Math.round(Number(patch.transitMinutes) || 0));
      leg.transitMinutes = mins;
      leg.transitTime = formatMinutesLabel(mins);
    }

    if (patch.costMin !== undefined || patch.costMax !== undefined) {
      const curRange = parseCostRange(leg);
      const rawMin = patch.costMin !== undefined ? Number(patch.costMin) : curRange.min;
      const cMin = Number.isFinite(rawMin) ? Math.max(0, rawMin) : curRange.min;
      const rawMax = patch.costMax !== undefined ? Number(patch.costMax) : curRange.max;
      const cMax = Number.isFinite(rawMax) ? Math.max(cMin, rawMax) : cMin;
      leg.costMin = cMin;
      leg.costMax = cMax;
      leg.cost = formatCostRange(cMin, cMax);
    } else {
      const curRange = parseCostRange(leg);
      leg.costMin = curRange.min;
      leg.costMax = curRange.max;
      leg.cost = formatCostRange(curRange.min, curRange.max);
    }

    renumber();
    notify({ action: 'updateLeg', legId });
    const fromShort = getStopById(leg.from)?.short || '';
    const toShort = getStopById(leg.to)?.short || '';
    const syncRes = await persist(`Tramo actualizado (${fromShort} → ${toShort}: ${leg.cost}, ${leg.transitTime})`);
    return { leg, ...syncRes };
  }

  async function deleteLeg(legId) {
    const idx = trip.legs.findIndex(l => l.id === legId);
    if (idx === -1) return null;
    pushUndo();
    const removed = trip.legs[idx];
    trip.legs.splice(idx, 1);
    trip.days.forEach(d => {
      if (d.legId === legId) d.legId = null;
    });
    renumber();
    notify({ action: 'deleteLeg', legId });
    const syncRes = await persist(`Tramo eliminado (${removed.modeLabel})`);
    return { removed, ...syncRes };
  }

  async function addDay({ stopId, date, city, am, pm, transit, notes }) {
    const stop = getStopById(stopId) || trip.stops[0];
    pushUndo();
    const dayIds = new Set(trip.days.map(d => d.id));
    const id = slugifyId('d', `${trip.days.length + 1}`, dayIds);
    const cityLabel = (city || stop.name).trim();
    const newDay = {
      id,
      num: trip.days.length + 1,
      date: (date || 'Nuevo día').trim(),
      city: cityLabel,
      stopId: stop.id,
      legId: null,
      am: (am || stop.focus).trim(),
      pm: (pm || `Café (${stop.coffee}) y descanso.`).trim(),
      transit: (transit || 'Movilidad urbana local.').trim(),
      notes: (notes || stop.luggage).trim(),
      timeline: makeDefaultTimeline(cityLabel, false)
    };
    trip.days.push(newDay);
    renumber();
    notify({ action: 'addDay', dayId: id });
    const syncRes = await persist(`Día agregado: Día ${newDay.num} (${newDay.city})`);
    return { day: newDay, ...syncRes };
  }

  async function updateDay(dayId, patch) {
    const day = getDayById(dayId);
    if (!day) return null;
    pushUndo();

    if (patch.date !== undefined) day.date = String(patch.date).trim();
    if (patch.city !== undefined) day.city = String(patch.city).trim();
    if (patch.stopId && getStopById(patch.stopId)) day.stopId = patch.stopId;
    if (patch.legId !== undefined) day.legId = patch.legId || null;
    if (patch.am !== undefined) day.am = String(patch.am).trim();
    if (patch.pm !== undefined) day.pm = String(patch.pm).trim();
    if (patch.transit !== undefined) day.transit = String(patch.transit).trim();
    if (patch.notes !== undefined) day.notes = String(patch.notes).trim();

    notify({ action: 'updateDay', dayId });
    const syncRes = await persist(`Día ${day.num} (${day.city}) actualizado`);
    return { day, ...syncRes };
  }

  async function deleteDay(dayId) {
    if (trip.days.length <= 1) {
      throw new Error('El itinerario debe tener al menos un día.');
    }
    const idx = trip.days.findIndex(d => d.id === dayId);
    if (idx === -1) return null;
    pushUndo();
    const removed = trip.days[idx];
    trip.days.splice(idx, 1);
    renumber();
    notify({ action: 'deleteDay', dayId });
    const syncRes = await persist(`Día eliminado (${removed.date} · ${removed.city})`);
    return { removed, ...syncRes };
  }

  async function addTimelineBlock(dayId, block) {
    const day = getDayById(dayId);
    if (!day) return null;
    if (!block.start || !block.end || block.end <= block.start) {
      throw new Error('La hora de fin debe ser mayor a la hora de inicio.');
    }
    pushUndo();
    day.timeline.push({
      start: block.start,
      end: block.end,
      category: block.category || 'activity',
      title: String(block.title || 'Bloque').trim(),
      detail: String(block.detail || '').trim(),
      cost: Math.max(0, Number(block.cost) || 0)
    });
    day.timeline.sort((a, b) => a.start.localeCompare(b.start));
    notify({ action: 'updateTimeline', dayId });
    const syncRes = await persist(`Horario actualizado en Día ${day.num}: ${block.start}–${block.end}`);
    return { day, ...syncRes };
  }

  async function updateTimelineBlock(dayId, blockIdx, patch) {
    const day = getDayById(dayId);
    if (!day || !day.timeline[blockIdx]) return null;
    const nextStart = patch.start !== undefined ? patch.start : day.timeline[blockIdx].start;
    const nextEnd = patch.end !== undefined ? patch.end : day.timeline[blockIdx].end;
    if (nextEnd <= nextStart) {
      throw new Error('La hora de fin debe ser mayor a la de inicio.');
    }
    pushUndo();
    day.timeline[blockIdx] = {
      ...day.timeline[blockIdx],
      ...patch,
      start: nextStart,
      end: nextEnd,
      title: String(patch.title !== undefined ? patch.title : day.timeline[blockIdx].title).trim(),
      detail: String(patch.detail !== undefined ? patch.detail : day.timeline[blockIdx].detail).trim(),
      cost: patch.cost !== undefined ? Math.max(0, Number(patch.cost) || 0) : Math.max(0, Number(day.timeline[blockIdx].cost) || 0)
    };
    day.timeline.sort((a, b) => a.start.localeCompare(b.start));
    notify({ action: 'updateTimeline', dayId });
    const syncRes = await persist(`Bloque horario ajustado en Día ${day.num}`);
    return { day, ...syncRes };
  }

  async function deleteTimelineBlock(dayId, blockIdx) {
    const day = getDayById(dayId);
    if (!day || !day.timeline[blockIdx]) return null;
    pushUndo();
    day.timeline.splice(blockIdx, 1);
    notify({ action: 'updateTimeline', dayId });
    const syncRes = await persist(`Bloque horario eliminado en Día ${day.num}`);
    return { day, ...syncRes };
  }

  async function undo() {
    if (undoStack.length === 0) return { undone: false };
    trip = undoStack.pop();
    renumber();
    notify({ action: 'undo' });
    const syncRes = await persist('Cambio revertido (Deshacer)');
    return { undone: true, ...syncRes };
  }

  async function resetToDefault() {
    pushUndo();
    trip = validateAndNormalizeTrip(createDefaultTripData());
    try {
      localStorage.removeItem(TRIP_STORAGE_KEY);
    } catch {}
    let syncedToDb = false;
    try {
      const res = await fetch('/api/trip', { method: 'DELETE' });
      syncedToDb = res.ok;
    } catch {}
    notify({ action: 'reset' });
    return { reset: true, syncedToDb };
  }

  async function updateMeta(patch = {}) {
    pushUndo();
    const cur = trip.meta || createDefaultTripData().meta;
    const nextMeta = { ...cur };
    if (patch.title !== undefined && String(patch.title).trim()) {
      nextMeta.title = String(patch.title).trim().slice(0, 140);
    }
    if (patch.datesLabel !== undefined && String(patch.datesLabel).trim()) {
      nextMeta.datesLabel = String(patch.datesLabel).trim().slice(0, 60);
    }
    if (patch.flightsLabel !== undefined) {
      nextMeta.flightsLabel = String(patch.flightsLabel).trim().slice(0, 80);
    }
    if (patch.currency === 'EUR' || patch.currency === 'MXN') {
      nextMeta.currency = patch.currency;
    }
    if (patch.exchangeRate !== undefined && Number(patch.exchangeRate) > 0 && Number.isFinite(Number(patch.exchangeRate))) {
      nextMeta.exchangeRate = Math.round(Number(patch.exchangeRate) * 100) / 100;
    }
    if (patch.travelers !== undefined && Number.isFinite(Number(patch.travelers))) {
      nextMeta.travelers = Math.max(1, Math.min(20, Math.round(Number(patch.travelers))));
    }
    trip.meta = nextMeta;
    notify({ action: 'updateMeta' });
    const syncRes = await persist(`Ajustes del viaje actualizados (${nextMeta.currency} · ${nextMeta.travelers} viaj.)`);
    return { meta: nextMeta, ...syncRes };
  }

  async function toggleCurrency() {
    const nextCurrency = trip.meta?.currency === 'MXN' ? 'EUR' : 'MXN';
    return updateMeta({ currency: nextCurrency });
  }

  async function importTripJson(rawObj) {
    const normalized = validateAndNormalizeTrip(rawObj);
    if (!normalized) {
      throw new Error('El archivo JSON no tiene una estructura válida (stops, legs, days).');
    }
    if (normalized.stops.length > 40 || normalized.legs.length > 60 || normalized.days.length > 60) {
      throw new Error('El itinerario excede el límite permitido (máx. 40 destinos, 60 tramos/días).');
    }
    pushUndo();
    trip = normalized;
    renumber();
    notify({ action: 'import' });
    const syncRes = await persist(`Itinerario importado (${trip.stops.length} destinos, ${trip.days.length} días)`);
    return { trip, ...syncRes };
  }

  function exportTripJson() {
    const blob = new Blob([JSON.stringify(trip, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'circuito-europa-2027.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return {
    loadTrip,
    getTrip,
    getStopById,
    getLegById,
    getDayById,
    computeMetrics,
    formatMoney: (val) => formatCurrency(val, trip.meta),
    formatMoneyRange: (min, max) => formatCurrencyRange(min, max, trip.meta),
    estimateLeg,
    computeStayGroups,
    computeRouteStrip,
    canUndo: () => undoStack.length > 0,
    updateMeta,
    toggleCurrency,
    importTripJson,
    addDestination,
    updateDestination,
    moveDestination,
    deleteDestination,
    addLeg,
    updateLeg,
    deleteLeg,
    addDay,
    updateDay,
    deleteDay,
    addTimelineBlock,
    updateTimelineBlock,
    deleteTimelineBlock,
    undo,
    resetToDefault,
    exportTripJson
  };
}
