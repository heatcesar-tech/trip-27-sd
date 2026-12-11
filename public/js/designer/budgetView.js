import { createIconEl } from '../ui.js';
import {
  BTN_PRIMARY,
  makeField,
  makeInput,
  makeSelect,
  notifySyncToast
} from './controls.js';

export function renderBudgetBar(budgetBarEl, store) {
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
  left.appendChild(pill(`Hospedaje (${m.totalNights}n)`, m.lodgingCostLabel, 'text-[#5856D6] dark:text-[#A5A4F3]'));
  left.appendChild(pill('Actividades', m.activitiesCostLabel, 'text-[#AF52DE] dark:text-[#BF5AF2]'));
  left.appendChild(pill(`÷ ${m.travelers}`, m.perPersonLabel, 'text-[#007AFF] dark:text-[#0A84FF]'));

  const right = document.createElement('div');
  right.className = 'inline-flex items-center gap-1.5 font-semibold tabular-nums text-[#1D1D1F] dark:text-white';
  const totLbl = document.createElement('span');
  totLbl.className = 'text-[#6E6E73] dark:text-[#98989D] font-medium';
  totLbl.textContent = `Total (${m.currency}):`;
  const totVal = document.createElement('span');
  totVal.className = 'px-2.5 py-0.5 rounded-full bg-[#34C759]/15 text-[#1E7E34] dark:text-[#30D158] font-bold';
  totVal.textContent = m.costLabel;
  right.appendChild(totLbl);
  right.appendChild(totVal);

  budgetBarEl.appendChild(left);
  budgetBarEl.appendChild(right);
}

export function renderBudgetTab(ctx) {
  const { store, setDirty, onTripMutated, syncFooterControls, renderBody } = ctx;
  const trip = store.getTrip();
  const meta = trip.meta || {};
  const m = store.computeMetrics();

  const layout = document.createElement('div');
  layout.className = 'grid grid-cols-1 lg:grid-cols-12 gap-4';

  // Left column: Trip metadata & currency/travelers settings
  const leftCol = document.createElement('div');
  leftCol.className = 'lg:col-span-5 glass-subtle rounded-2xl p-4 space-y-3 self-start';

  const leftTitle = document.createElement('div');
  leftTitle.className = 'text-sm font-semibold text-[#1D1D1F] dark:text-white';
  leftTitle.textContent = 'Ajustes del viaje y moneda';
  leftCol.appendChild(leftTitle);

  const form = document.createElement('form');
  form.className = 'space-y-2.5';

  const titleIn = makeInput({ value: meta.title || '', placeholder: 'Nombre del circuito' });
  const datesIn = makeInput({ value: meta.datesLabel || '', placeholder: 'Ej. 30 abr – 15 may 2027' });
  const flightsIn = makeInput({ value: meta.flightsLabel || '', placeholder: 'Ej. Ida 23:00 · Reg. 13:00' });

  const gridRow = document.createElement('div');
  gridRow.className = 'grid grid-cols-1 sm:grid-cols-2 gap-2.5';
  const currSel = makeSelect([
    { value: 'EUR', label: 'Euros (€ EUR)' },
    { value: 'MXN', label: 'Pesos ($ MXN)' }
  ], meta.currency || 'EUR');
  const rateIn = makeInput({
    type: 'number',
    min: 1,
    max: 200,
    step: '0.1',
    value: meta.exchangeRate ?? 21.5
  });
  gridRow.appendChild(makeField('Moneda visible', currSel));
  gridRow.appendChild(makeField('Tipo cambio (1 € → MXN)', rateIn));

  const travelersIn = makeInput({
    type: 'number',
    min: 1,
    max: 20,
    step: 1,
    value: meta.travelers ?? 2
  });

  form.appendChild(makeField('Título del viaje', titleIn));
  form.appendChild(makeField('Fechas principales', datesIn));
  form.appendChild(makeField('Vuelos / referencia rápida', flightsIn));
  form.appendChild(gridRow);
  form.appendChild(makeField('Número de viajeros (para cálculo por persona)', travelersIn));

  const saveBtn = document.createElement('button');
  saveBtn.type = 'submit';
  saveBtn.className = `${BTN_PRIMARY} w-full`;
  saveBtn.appendChild(createIconEl('check', 'w-3.5 h-3.5'));
  const saveTxt = document.createElement('span');
  saveTxt.textContent = 'Guardar ajustes del viaje';
  saveBtn.appendChild(saveTxt);
  form.appendChild(saveBtn);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    saveBtn.disabled = true;
    try {
      const res = await store.updateMeta({
        title: titleIn.value,
        datesLabel: datesIn.value,
        flightsLabel: flightsIn.value,
        currency: currSel.value,
        exchangeRate: Number(rateIn.value) || 21.5,
        travelers: Number(travelersIn.value) || 2
      });
      setDirty(false);
      onTripMutated({});
      syncFooterControls();
      renderBody();
      notifySyncToast(res, 'Ajustes y moneda guardados');
    } finally {
      saveBtn.disabled = false;
    }
  });

  leftCol.appendChild(form);

  // Right column: Visual budget breakdown & per-city table
  const rightCol = document.createElement('div');
  rightCol.className = 'lg:col-span-7 glass-subtle rounded-2xl p-4 space-y-3';

  const rHdr = document.createElement('div');
  rHdr.className = 'flex flex-wrap items-center justify-between gap-2';
  const rTitle = document.createElement('div');
  rTitle.className = 'text-sm font-semibold text-[#1D1D1F] dark:text-white';
  rTitle.textContent = `Resumen de presupuesto (${m.currency})`;
  const rSub = document.createElement('span');
  rSub.className = 'text-[11px] font-semibold text-[#6E6E73] dark:text-[#98989D] tabular-nums';
  rSub.textContent = m.currency === 'MXN' ? `TC: 1 € = $${m.exchangeRate} MXN` : `${m.travelers} viajeros`;
  rHdr.appendChild(rTitle);
  rHdr.appendChild(rSub);
  rightCol.appendChild(rHdr);

  const kpiGrid = document.createElement('div');
  kpiGrid.className = 'grid grid-cols-1 sm:grid-cols-2 gap-2.5';
  const makeSummaryCard = (lbl, val, accentCls, subText = '') => {
    const card = document.createElement('div');
    card.className = 'p-3 rounded-xl bg-white/55 dark:bg-white/5 border border-black/5 dark:border-white/10';
    const l = document.createElement('div');
    l.className = 'text-[10px] font-semibold uppercase tracking-wider text-[#6E6E73] dark:text-[#98989D]';
    l.textContent = lbl;
    const v = document.createElement('div');
    v.className = `text-base font-bold tabular-nums mt-0.5 ${accentCls}`;
    v.textContent = val;
    card.appendChild(l);
    card.appendChild(v);
    if (subText) {
      const s = document.createElement('div');
      s.className = 'text-[10.5px] text-[#6E6E73] dark:text-[#98989D] mt-0.5 tabular-nums';
      s.textContent = subText;
      card.appendChild(s);
    }
    return card;
  };

  kpiGrid.appendChild(makeSummaryCard('Total viaje', m.costLabel, 'text-[#1E7E34] dark:text-[#30D158]', m.costBreakdownLabel));
  kpiGrid.appendChild(makeSummaryCard(`Por persona (÷ ${m.travelers})`, m.perPersonLabel, 'text-[#007AFF] dark:text-[#0A84FF]', `${m.totalNights} noches · ${m.totalLegs} tramos`));
  rightCol.appendChild(kpiGrid);

  // Proportional category bar
  const midTotal = Math.max(1, Math.round((m.costMin + m.costMax) / 2));
  const avgTransp = Math.round((m.transportCostMin + m.transportCostMax) / 2);
  const pTransp = Math.round((avgTransp / midTotal) * 100);
  const pLodging = Math.round((m.lodgingCost / midTotal) * 100);
  const pAct = Math.max(0, 100 - pTransp - pLodging);

  const catBarWrap = document.createElement('div');
  catBarWrap.className = 'space-y-1.5';
  const catBar = document.createElement('div');
  catBar.className = 'w-full h-2.5 rounded-full overflow-hidden flex bg-black/5 dark:bg-white/10';
  [
    ['bg-[#007AFF]', pTransp, `Transporte ${pTransp}%`],
    ['bg-[#5856D6]', pLodging, `Hospedaje ${pLodging}%`],
    ['bg-[#AF52DE]', pAct, `Actividades ${pAct}%`]
  ].forEach(([cls, pct, tip]) => {
    if (pct <= 0) return;
    const seg = document.createElement('div');
    seg.className = `${cls} h-full border-r border-white/30 dark:border-black/40 last:border-r-0`;
    seg.style.width = `${pct}%`;
    seg.title = tip;
    catBar.appendChild(seg);
  });
  const catLegend = document.createElement('div');
  catLegend.className = 'flex flex-wrap gap-2 text-[11px] tabular-nums text-[#3A3A3C] dark:text-[#D1D1D6]';
  [
    [`Transporte (${pTransp}%)`, m.transportCostLabel, 'bg-[#007AFF]'],
    [`Hospedaje (${pLodging}%)`, m.lodgingCostLabel, 'bg-[#5856D6]'],
    [`Actividades (${pAct}%)`, m.activitiesCostLabel, 'bg-[#AF52DE]']
  ].forEach(([lbl, val, dotCls]) => {
    const item = document.createElement('span');
    item.className = 'inline-flex items-center gap-1';
    const dot = document.createElement('span');
    dot.className = `w-2 h-2 rounded-full ${dotCls}`;
    const txt = document.createElement('span');
    txt.textContent = `${lbl}: ${val}`;
    item.appendChild(dot);
    item.appendChild(txt);
    catLegend.appendChild(item);
  });
  catBarWrap.appendChild(catBar);
  catBarWrap.appendChild(catLegend);
  rightCol.appendChild(catBarWrap);

  // City breakdown list
  const cityHdr = document.createElement('div');
  cityHdr.className = 'text-[10.5px] font-semibold uppercase tracking-wider text-[#6E6E73] dark:text-[#98989D] pt-1';
  cityHdr.textContent = 'Desglose por ciudad (Hospedaje + Extras)';
  rightCol.appendChild(cityHdr);

  const cityList = document.createElement('div');
  cityList.className = 'space-y-1.5 max-h-[32vh] overflow-y-auto custom-scroll pr-1';
  m.cityBreakdown.forEach(c => {
    const row = document.createElement('div');
    row.className = 'px-3 py-2 rounded-xl bg-white/55 dark:bg-white/5 border border-black/5 dark:border-white/10 flex items-center justify-between gap-2 text-xs';
    const l = document.createElement('div');
    l.className = 'min-w-0';
    const name = document.createElement('div');
    name.className = 'font-semibold text-[#1D1D1F] dark:text-white truncate';
    name.textContent = `#${c.order} ${c.name}`;
    const det = document.createElement('div');
    det.className = 'text-[10.5px] text-[#6E6E73] dark:text-[#98989D] tabular-nums';
    det.textContent = c.nights > 0
      ? `${c.nights}n × ${store.formatMoney(c.hotelPerNight)}${c.activitiesCost > 0 ? ` + Act. ${store.formatMoney(c.activitiesCost)}` : ''}`
      : (c.activitiesCost > 0 ? `Escala · Act. ${store.formatMoney(c.activitiesCost)}` : 'Escala / sin pernocta');
    l.appendChild(name);
    l.appendChild(det);

    const rVal = document.createElement('div');
    rVal.className = 'font-bold tabular-nums text-[#1D1D1F] dark:text-white shrink-0';
    rVal.textContent = store.formatMoney(c.totalCost);

    row.appendChild(l);
    row.appendChild(rVal);
    cityList.appendChild(row);
  });
  rightCol.appendChild(cityList);

  layout.appendChild(leftCol);
  layout.appendChild(rightCol);
  return layout;
}
