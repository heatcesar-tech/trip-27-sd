import { createIconEl, prefersReducedMotion } from './ui.js';

const STYLE_LIGHT = 'https://tiles.openfreemap.org/styles/liberty';
const STYLE_DARK = 'https://tiles.openfreemap.org/styles/dark';

function modeMatchesFilter(mode, filter) {
  if (filter === 'all') return true;
  if (filter === 'flight') return mode === 'flight';
  return mode === 'highspeed' || mode === 'regional';
}

function createRouteCoords(fromCoords, toCoords, steps = 48, bend = 0) {
  const [x1, y1] = fromCoords;
  const [x2, y2] = toCoords;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = -dy / dist;
  const ny = dx / dist;

  const coords = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const offset = bend !== 0 ? Math.sin(Math.PI * t) * dist * bend : 0;
    coords.push([x1 + dx * t + nx * offset, y1 + dy * t + ny * offset]);
  }
  return coords;
}

function interpolateLinePoint(coords, progress) {
  const clamped = Math.max(0, Math.min(1, progress));
  const maxIdx = coords.length - 1;
  const exact = clamped * maxIdx;
  const idx = Math.min(maxIdx - 1, Math.floor(exact));
  const frac = exact - idx;
  const a = coords[idx];
  const b = coords[idx + 1];
  const lon = a[0] + (b[0] - a[0]) * frac;
  const lat = a[1] + (b[1] - a[1]) * frac;
  const rad = Math.atan2(b[0] - a[0], b[1] - a[1]);
  const bearing = (rad * 180) / Math.PI;
  return { coord: [lon, lat], bearing, partialCoords: coords.slice(0, idx + 1).concat([[lon, lat]]) };
}

export function createMapController({ getState, store, onSelectLeg, onSelectStop, onPlaybackChange }) {
  const container = document.getElementById('route-map');
  const statusEl = document.getElementById('map-status');
  const statusSpinner = document.getElementById('map-status-spinner');
  const statusText = document.getElementById('map-status-text');
  const retryBtn = document.getElementById('map-retry-btn');
  const tooltipEl = document.getElementById('map-tooltip');

  if (retryBtn && !retryBtn.dataset.bound) {
    retryBtn.dataset.bound = 'true';
    retryBtn.addEventListener('click', () => {
      window.location.reload();
    });
  }

  function showMapStatusError(message) {
    if (!statusEl) return;
    statusEl.style.display = '';
    if (statusSpinner) statusSpinner.classList.add('hidden');
    if (statusText) statusText.textContent = message;
    else statusEl.textContent = message;
    if (retryBtn) retryBtn.classList.remove('hidden');
  }

  function hideMapStatus() {
    if (statusEl) statusEl.style.display = 'none';
  }

  if (!container || typeof window.maplibregl === 'undefined') {
    showMapStatusError('No se pudo inicializar MapLibre GL. Verifica tu conexión.');
    return {
      setTheme() {},
      updateRouteState() {},
      rebuildRoute() {},
      toggle3D() { return false; },
      resetNorth() {},
      zoomIn() {},
      zoomOut() {},
      fitAllStops() {},
      focusLeg() {},
      focusStop() {},
      focusCoords() {},
      focusPreset() {},
      togglePlayback() {},
      stopPlayback() {},
      startPickLocation() {},
      cancelPickLocation() {}
    };
  }

  let is3D = false;
  let currentStyleDark = getState().darkMode;
  let playbackActive = false;
  let playbackRaf = null;
  let playbackLegIdx = 0;
  let playbackLegStart = 0;
  let legCoordsById = {};
  let pickCallback = null;

  function computeLegCoords(leg) {
    const fromStop = store.getStopById(leg.from);
    const toStop = store.getStopById(leg.to);
    if (!fromStop || !toStop) return null;
    if (leg.mode === 'flight') {
      return createRouteCoords(fromStop.coords, toStop.coords, 56, 0.14);
    }
    if (leg.id === 'leg-6') {
      return createRouteCoords(fromStop.coords, toStop.coords, 40, -0.16);
    }
    return createRouteCoords(fromStop.coords, toStop.coords, 40, 0);
  }

  function refreshLegCoordsMap() {
    const trip = store.getTrip();
    const next = {};
    trip.legs.forEach(leg => {
      const coords = computeLegCoords(leg);
      if (coords) next[leg.id] = coords;
    });
    legCoordsById = next;
  }

  refreshLegCoordsMap();

  const map = new window.maplibregl.Map({
    container,
    style: currentStyleDark ? STYLE_DARK : STYLE_LIGHT,
    center: [3.5, 42.2],
    zoom: 4.3,
    pitch: 0,
    bearing: 0,
    maxPitch: 65,
    attributionControl: true
  });

  const stopMarkers = new Map();
  const pillMarkers = new Map();
  let playbackMarker = null;
  let playbackIconWrapper = null;

  function buildGeoJsonLegs(state) {
    const trip = store.getTrip();
    return {
      type: 'FeatureCollection',
      features: trip.legs
        .filter(leg => Array.isArray(legCoordsById[leg.id]))
        .map(leg => {
          const fromStop = store.getStopById(leg.from);
          const toStop = store.getStopById(leg.to);
          return {
            type: 'Feature',
            properties: {
              id: leg.id,
              mode: leg.mode,
              active: state.selectedLegId === leg.id,
              dimmed: !modeMatchesFilter(leg.mode, state.filter),
              modeLabel: leg.modeLabel,
              transitTime: leg.transitTime,
              cost: leg.cost,
              title: `${fromStop ? fromStop.name : leg.from} → ${toStop ? toStop.name : leg.to}`
            },
            geometry: {
              type: 'LineString',
              coordinates: legCoordsById[leg.id]
            }
          };
        })
    };
  }

  function buildGeoJsonPois() {
    const trip = store.getTrip();
    return {
      type: 'FeatureCollection',
      features: trip.pois.map(poi => ({
        type: 'Feature',
        properties: { id: poi.id, name: poi.name },
        geometry: { type: 'Point', coordinates: poi.coords }
      }))
    };
  }

  function ensure3DBuildings(dark) {
    try {
      if (!map.getLayer('building-3d') && map.getSource('openmaptiles')) {
        map.addLayer({
          id: 'building-3d',
          type: 'fill-extrusion',
          source: 'openmaptiles',
          'source-layer': 'building',
          minzoom: 13.5,
          paint: {
            'fill-extrusion-color': dark ? '#242938' : '#D9DEE7',
            'fill-extrusion-opacity': 0.84,
            'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 12],
            'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0]
          }
        });
      }
      if (map.getLayer('building-3d')) {
        map.setLayoutProperty('building-3d', 'visibility', is3D ? 'visible' : 'none');
      }
    } catch {
      // Ignore if vector source does not expose building layer
    }
  }

  function addOrUpdateRouteLayers() {
    const state = getState();
    const legsData = buildGeoJsonLegs(state);
    const poisData = buildGeoJsonPois();

    if (map.getSource('legs')) {
      map.getSource('legs').setData(legsData);
    } else {
      map.addSource('legs', { type: 'geojson', data: legsData });
    }

    if (!map.getSource('legs-progress')) {
      map.addSource('legs-progress', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] }
      });
    }

    if (map.getSource('pois')) {
      map.getSource('pois').setData(poisData);
    } else {
      map.addSource('pois', { type: 'geojson', data: poisData });
    }

    if (!map.getLayer('legs-active-glow')) {
      map.addLayer({
        id: 'legs-active-glow',
        type: 'line',
        source: 'legs',
        filter: ['==', ['get', 'active'], true],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#007AFF',
          'line-width': 10,
          'line-opacity': 0.25
        }
      });
    }

    if (!map.getLayer('legs-train')) {
      map.addLayer({
        id: 'legs-train',
        type: 'line',
        source: 'legs',
        filter: ['!=', ['get', 'mode'], 'flight'],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': [
            'match',
            ['get', 'mode'],
            'highspeed', '#007AFF',
            '#34C759'
          ],
          'line-width': ['case', ['==', ['get', 'active'], true], 4.2, 2.6],
          'line-opacity': ['case', ['==', ['get', 'dimmed'], true], 0.16, 0.92]
        }
      });
    }

    if (!map.getLayer('legs-flight')) {
      map.addLayer({
        id: 'legs-flight',
        type: 'line',
        source: 'legs',
        filter: ['==', ['get', 'mode'], 'flight'],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#FF9500',
          'line-dasharray': [3, 2.5],
          'line-width': ['case', ['==', ['get', 'active'], true], 4, 2.5],
          'line-opacity': ['case', ['==', ['get', 'dimmed'], true], 0.18, 0.9]
        }
      });
    }

    if (!map.getLayer('legs-progress-line')) {
      map.addLayer({
        id: 'legs-progress-line',
        type: 'line',
        source: 'legs-progress',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': ['coalesce', ['get', 'color'], '#0A84FF'],
          'line-width': 4.8,
          'line-opacity': 0.96
        }
      });
    }

    if (!map.getLayer('pois-dots')) {
      map.addLayer({
        id: 'pois-dots',
        type: 'circle',
        source: 'pois',
        minzoom: 11.2,
        paint: {
          'circle-radius': 4.5,
          'circle-color': '#AF52DE',
          'circle-stroke-color': state.darkMode ? '#090D16' : '#FFFFFF',
          'circle-stroke-width': 1.5
        }
      });
    }

    if (!map.getLayer('pois-labels')) {
      map.addLayer({
        id: 'pois-labels',
        type: 'symbol',
        source: 'pois',
        minzoom: 11.2,
        layout: {
          'text-field': ['get', 'name'],
          'text-size': 11,
          'text-offset': [0.85, 0],
          'text-anchor': 'left',
          'text-optional': true
        },
        paint: {
          'text-color': state.darkMode ? '#F5F5F7' : '#1D1D1F',
          'text-halo-color': state.darkMode ? '#090D16' : '#FFFFFF',
          'text-halo-width': 1.6
        }
      });
    }
  }

  function showTooltipAt(point, titleText, subText) {
    if (!tooltipEl || !container) return;
    tooltipEl.textContent = '';
    const strong = document.createElement('div');
    strong.className = 'font-semibold';
    strong.textContent = titleText;
    const sub = document.createElement('div');
    sub.className = 'text-[11px] opacity-85 mt-0.5';
    sub.textContent = subText;
    tooltipEl.appendChild(strong);
    tooltipEl.appendChild(sub);

    tooltipEl.classList.remove('hidden');
    const rect = container.getBoundingClientRect();
    const maxTipW = Math.min(280, Math.max(160, rect.width - 16));
    const x = Math.max(8, Math.min(rect.width - maxTipW - 8, point.x + 12));
    const y = Math.max(8, Math.min(rect.height - 64, point.y - 14));
    tooltipEl.style.left = `${x}px`;
    tooltipEl.style.top = `${y}px`;
  }

  function hideTooltip() {
    if (tooltipEl) tooltipEl.classList.add('hidden');
  }

  function clearAllMarkers() {
    stopMarkers.forEach(({ marker }) => marker.remove());
    stopMarkers.clear();
    pillMarkers.forEach(({ marker }) => marker.remove());
    pillMarkers.clear();
  }

  function createMarkers() {
    clearAllMarkers();
    const trip = store.getTrip();

    // Deduplicate identical coordinates (e.g., Madrid start & end share coords)
    const coordSeen = new Map();
    const uniqueNodes = [];
    trip.stops.forEach(s => {
      const key = `${s.coords[0].toFixed(3)},${s.coords[1].toFixed(3)}`;
      if (!coordSeen.has(key)) {
        coordSeen.set(key, s);
        uniqueNodes.push(s);
      }
    });

    uniqueNodes.forEach(stop => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'map-stop-marker touch-target';
      el.setAttribute('aria-label', `${stop.order}. ${stop.name}`);

      const dot = document.createElement('span');
      dot.className = 'stop-dot w-3.5 h-3.5 rounded-full border-2 shadow-sm transition-colors';

      const lbl = document.createElement('span');
      lbl.className = 'stop-lbl px-2 py-0.5 rounded-full text-micro font-semibold shadow-sm backdrop-blur-md border transition-colors whitespace-nowrap';
      lbl.textContent = stop.id === 'madrid-start'
        ? '1. Madrid (MAD)'
        : `${stop.order}. ${stop.name.replace(' (Tránsito)', '').replace(' (Transbordo)', '')}`;

      el.appendChild(dot);
      el.appendChild(lbl);

      el.addEventListener('click', (e) => {
        if (pickCallback) return;
        e.stopPropagation();
        onSelectStop(stop.id);
      });
      el.addEventListener('mousemove', () => {
        if (pickCallback) return;
        const markerPos = map.project(stop.coords);
        showTooltipAt(
          markerPos,
          `${stop.order}. ${stop.name}`,
          `${stop.dates}${stop.nights > 0 ? ` (${stop.nights}n)` : ''}`
        );
      });
      el.addEventListener('mouseleave', hideTooltip);

      const marker = new window.maplibregl.Marker({ element: el, anchor: 'left', offset: [-7, 0] })
        .setLngLat(stop.coords)
        .addTo(map);

      stopMarkers.set(stop.id, { marker, el, dot, lbl, stop });
    });

    trip.legs.forEach(leg => {
      const coords = legCoordsById[leg.id];
      if (!coords || coords.length === 0) return;
      const mid = coords[Math.floor(coords.length / 2)];
      const el = document.createElement('div');
      el.className = 'map-time-pill inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-micro font-semibold shadow-sm backdrop-blur-md border whitespace-nowrap tabular-nums';

      const iconEl = createIconEl(leg.mode === 'flight' ? 'plane' : 'train', 'w-2.5 h-2.5 shrink-0');
      const txtEl = document.createElement('span');
      txtEl.textContent = leg.transitTime;

      el.appendChild(iconEl);
      el.appendChild(txtEl);

      const marker = new window.maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat(mid)
        .addTo(map);

      pillMarkers.set(leg.id, { marker, el, leg });
    });

    if (!playbackMarker) {
      const playEl = document.createElement('div');
      playEl.className = 'hidden pointer-events-none w-7 h-7 rounded-full bg-accent-solid text-white shadow-glass-float ring-2 ring-white flex items-center justify-center';
      playbackIconWrapper = playEl;
      const initialCoords = trip.stops[0] ? trip.stops[0].coords : [3.5, 42.2];
      playbackMarker = new window.maplibregl.Marker({ element: playEl, anchor: 'center' })
        .setLngLat(initialCoords)
        .addTo(map);
    }
  }

  function refreshMarkers() {
    const state = getState();
    const z = map.getZoom();
    const dark = state.darkMode;

    stopMarkers.forEach(({ el, dot, lbl, stop }) => {
      const selected = state.selectedStopId === stop.id;
      const isTransitOnly = stop.nights === 0;

      dot.style.backgroundColor = selected
        ? (dark ? '#0A66C2' : '#0062CC')
        : (isTransitOnly ? (dark ? '#1F7A3D' : '#1A7F37') : (dark ? '#F5F5F7' : '#1D1D1F'));
      dot.style.borderColor = dark ? '#090D16' : '#FFFFFF';

      lbl.style.backgroundColor = selected
        ? (dark ? '#0A66C2' : '#0062CC')
        : (dark ? 'rgba(24, 24, 27, 0.86)' : 'rgba(255, 255, 255, 0.90)');
      lbl.style.color = selected ? '#FFFFFF' : (dark ? '#F5F5F7' : '#1D1D1F');
      lbl.style.borderColor = selected
        ? (dark ? '#0A66C2' : '#0062CC')
        : (dark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.08)');

      const hideMinor = (stop.id === 'pompeya' || stop.id === 'sorrento' || stop.id === 'vigo') && z < 6.4 && !selected;
      lbl.style.opacity = hideMinor ? '0' : '1';
      el.style.zIndex = selected ? '4' : '2';
    });

    pillMarkers.forEach(({ el, leg }) => {
      const visible = modeMatchesFilter(leg.mode, state.filter);
      const selected = state.selectedLegId === leg.id;

      let zoomVisible = true;
      if (!selected) {
        if (leg.id === 'leg-4' || leg.id === 'leg-5') zoomVisible = z >= 9.0;
        else if (leg.id === 'leg-3' || leg.id === 'leg-6') zoomVisible = z >= 6.8;
      }

      el.style.opacity = visible && zoomVisible ? '1' : '0';
      el.style.backgroundColor = selected
        ? (dark ? '#0A66C2' : '#0062CC')
        : (dark ? 'rgba(24, 24, 27, 0.88)' : 'rgba(255, 255, 255, 0.92)');
      el.style.color = selected ? '#FFFFFF' : (dark ? '#F5F5F7' : '#1D1D1F');
      el.style.borderColor = selected
        ? (dark ? '#5CACFF' : '#0062CC')
        : (dark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.08)');
    });
  }

  let interactionsBound = false;
  function bindInteractions() {
    if (interactionsBound) return;
    interactionsBound = true;

    map.on('click', (e) => {
      if (pickCallback) {
        const cb = pickCallback;
        cancelPickLocation();
        cb({ lng: Number(e.lngLat.lng.toFixed(4)), lat: Number(e.lngLat.lat.toFixed(4)) });
      }
    });

    ['legs-train', 'legs-flight'].forEach(layerId => {
      map.on('click', layerId, (e) => {
        if (pickCallback) return;
        if (!e.features || !e.features.length) return;
        const legId = e.features[0].properties.id;
        if (legId) onSelectLeg(legId);
      });

      map.on('mousemove', layerId, (e) => {
        if (pickCallback) return;
        map.getCanvas().style.cursor = 'pointer';
        if (!e.features || !e.features.length) return;
        const p = e.features[0].properties;
        showTooltipAt(e.point, p.title, `${p.modeLabel} · ${p.transitTime} (${p.cost})`);
      });

      map.on('mouseleave', layerId, () => {
        if (pickCallback) return;
        map.getCanvas().style.cursor = '';
        hideTooltip();
      });
    });

    map.on('zoom', refreshMarkers);
  }

  map.on('style.load', () => {
    hideMapStatus();
    refreshLegCoordsMap();
    ensure3DBuildings(currentStyleDark);
    addOrUpdateRouteLayers();
    createMarkers();
    bindInteractions();
    refreshMarkers();
  });

  map.on('load', () => {
    hideMapStatus();
    fitAllStops(false);
  });

  map.on('error', () => {
    if (statusEl && statusEl.style.display !== 'none') {
      showMapStatusError('No se pudo cargar el mapa vectorial. Verifica tu conexión.');
    }
  });

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      map.resize();
    });
    ro.observe(container);
  }

  function rebuildRoute() {
    refreshLegCoordsMap();
    if (map.isStyleLoaded()) {
      addOrUpdateRouteLayers();
      createMarkers();
      refreshMarkers();
    }
  }

  function startPickLocation(onPicked) {
    pickCallback = onPicked;
    map.getCanvas().style.cursor = 'crosshair';
    document.getElementById('map-pick-banner')?.classList.remove('hidden');
  }

  function cancelPickLocation() {
    pickCallback = null;
    map.getCanvas().style.cursor = '';
    document.getElementById('map-pick-banner')?.classList.add('hidden');
  }

  function fitAllStops(animate = true) {
    const trip = store.getTrip();
    if (trip.stops.length === 0) return;
    const bounds = new window.maplibregl.LngLatBounds();
    trip.stops.forEach(s => bounds.extend(s.coords));
    map.fitBounds(bounds, {
      padding: 64,
      maxZoom: 7,
      pitch: is3D ? 45 : 0,
      bearing: 0,
      duration: animate && !prefersReducedMotion() ? 950 : 0
    });
  }

  function focusLeg(legId) {
    const coords = legCoordsById[legId];
    if (!coords) return;
    const bounds = new window.maplibregl.LngLatBounds();
    coords.forEach(c => bounds.extend(c));
    map.fitBounds(bounds, {
      padding: 76,
      maxZoom: 11.8,
      pitch: is3D ? 48 : 0,
      duration: prefersReducedMotion() ? 0 : 950
    });
  }

  function focusStop(stopId) {
    const stop = store.getStopById(stopId);
    if (!stop) return;
    map.flyTo({
      center: stop.coords,
      zoom: stop.nights === 0 ? 12.6 : 11.8,
      pitch: is3D ? 50 : 0,
      bearing: is3D ? -15 : 0,
      speed: 1.15,
      curve: 1.45,
      duration: prefersReducedMotion() ? 0 : 1050
    });
  }

  function focusCoords(coords, zoomLevel = 15.2) {
    if (!Array.isArray(coords) || coords.length < 2) return;
    map.flyTo({
      center: coords,
      zoom: zoomLevel,
      pitch: is3D ? 52 : 0,
      bearing: is3D ? -18 : 0,
      speed: 1.2,
      curve: 1.45,
      duration: prefersReducedMotion() ? 0 : 1050
    });
  }

  function focusPreset(preset) {
    if (!preset || preset === 'full') {
      fitAllStops(true);
      return;
    }
    const trip = store.getTrip();
    const bounds = new window.maplibregl.LngLatBounds();
    const pick = (ids) => ids.forEach(id => {
      const s = store.getStopById(id);
      if (s) bounds.extend(s.coords);
    });

    if (preset === 'campania') {
      pick(['napoles', 'pompeya', 'sorrento']);
    } else if (preset === 'italy') {
      pick(['milan', 'roma', 'sorrento']);
    } else if (preset === 'iberia') {
      pick(['oporto', 'vigo', 'madrid-start']);
    } else if (preset.startsWith('country:')) {
      const targetCountry = preset.slice('country:'.length).trim().toLowerCase();
      trip.stops.forEach(s => {
        if ((s.country || '').trim().toLowerCase() === targetCountry) {
          bounds.extend(s.coords);
        }
      });
    }

    if (bounds.isEmpty()) {
      fitAllStops(true);
      return;
    }

    const ne = bounds.getNorthEast();
    const sw = bounds.getSouthWest();
    if (Math.abs(ne.lng - sw.lng) < 0.05 && Math.abs(ne.lat - sw.lat) < 0.05) {
      map.flyTo({
        center: [ne.lng, ne.lat],
        zoom: 11.4,
        pitch: is3D ? 48 : 0,
        duration: prefersReducedMotion() ? 0 : 900
      });
      return;
    }

    map.fitBounds(bounds, {
      padding: 72,
      maxZoom: 11.5,
      pitch: is3D ? 45 : 0,
      duration: prefersReducedMotion() ? 0 : 900
    });
  }

  function stopPlayback() {
    if (playbackRaf) {
      cancelAnimationFrame(playbackRaf);
      playbackRaf = null;
    }
    playbackActive = false;
    if (playbackIconWrapper) playbackIconWrapper.classList.add('hidden');
    if (map.getSource('legs-progress')) {
      map.getSource('legs-progress').setData({ type: 'FeatureCollection', features: [] });
    }
    if (onPlaybackChange) onPlaybackChange(false);
  }

  function runPlaybackStep(timestamp) {
    if (!playbackActive) return;

    const trip = store.getTrip();
    const visibleLegs = trip.legs.filter(l => modeMatchesFilter(l.mode, getState().filter) && legCoordsById[l.id]);
    if (visibleLegs.length === 0) {
      stopPlayback();
      return;
    }

    const leg = visibleLegs[playbackLegIdx % visibleLegs.length];
    if (!playbackLegStart) {
      playbackLegStart = timestamp;
      onSelectLeg(leg.id, { fromPlayback: true });
      if (playbackIconWrapper) {
        playbackIconWrapper.textContent = '';
        playbackIconWrapper.style.backgroundColor = leg.mode === 'flight' ? '#FF9500' : '#007AFF';
        playbackIconWrapper.appendChild(createIconEl(leg.mode === 'flight' ? 'plane' : 'train', 'w-3.5 h-3.5'));
        playbackIconWrapper.classList.remove('hidden');
      }
    }

    const durationMs = prefersReducedMotion() ? 900 : 2800;
    const elapsed = timestamp - playbackLegStart;
    const t = Math.min(1, elapsed / durationMs);
    const { coord, bearing, partialCoords } = interpolateLinePoint(legCoordsById[leg.id], t);

    if (playbackMarker) {
      playbackMarker.setLngLat(coord);
      if (playbackIconWrapper && leg.mode === 'flight') {
        playbackIconWrapper.style.transform = `rotate(${Math.round(bearing - 45)}deg)`;
      } else if (playbackIconWrapper) {
        playbackIconWrapper.style.transform = 'rotate(0deg)';
      }
    }

    if (map.getSource('legs-progress')) {
      map.getSource('legs-progress').setData({
        type: 'FeatureCollection',
        features: [{
          type: 'Feature',
          properties: { color: leg.mode === 'flight' ? '#FF9500' : '#0A84FF' },
          geometry: { type: 'LineString', coordinates: partialCoords }
        }]
      });
    }

    if (t >= 1) {
      playbackLegIdx = (playbackLegIdx + 1) % visibleLegs.length;
      playbackLegStart = 0;
    }

    playbackRaf = requestAnimationFrame(runPlaybackStep);
  }

  function togglePlayback() {
    if (playbackActive) {
      stopPlayback();
      return;
    }
    const trip = store.getTrip();
    const visibleLegs = trip.legs.filter(l => modeMatchesFilter(l.mode, getState().filter) && legCoordsById[l.id]);
    if (visibleLegs.length === 0) return;

    const currentIdx = visibleLegs.findIndex(l => l.id === getState().selectedLegId);
    playbackLegIdx = currentIdx >= 0 ? currentIdx : 0;
    playbackLegStart = 0;
    playbackActive = true;
    if (onPlaybackChange) onPlaybackChange(true);
    playbackRaf = requestAnimationFrame(runPlaybackStep);
  }

  return {
    setTheme(dark) {
      if (currentStyleDark === dark) return;
      currentStyleDark = dark;
      map.setStyle(dark ? STYLE_DARK : STYLE_LIGHT);
    },
    updateRouteState() {
      if (map.getSource('legs')) {
        map.getSource('legs').setData(buildGeoJsonLegs(getState()));
      }
      refreshMarkers();
    },
    rebuildRoute,
    toggle3D() {
      is3D = !is3D;
      ensure3DBuildings(currentStyleDark);
      map.easeTo({
        pitch: is3D ? 50 : 0,
        bearing: is3D ? -15 : 0,
        duration: prefersReducedMotion() ? 0 : 650
      });
      return is3D;
    },
    resetNorth() {
      map.easeTo({
        bearing: 0,
        pitch: is3D ? 45 : 0,
        duration: prefersReducedMotion() ? 0 : 500
      });
    },
    zoomIn() {
      map.zoomIn({ duration: prefersReducedMotion() ? 0 : 300 });
    },
    zoomOut() {
      map.zoomOut({ duration: prefersReducedMotion() ? 0 : 300 });
    },
    fitAllStops,
    focusLeg,
    focusStop,
    focusCoords,
    focusPreset,
    togglePlayback,
    stopPlayback,
    startPickLocation,
    cancelPickLocation
  };
}
