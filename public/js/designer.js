import { closeModalA11y, openModalA11y, showToast, updateSegmentedGroup } from './ui.js';
import { BTN_DANGER, makeInlineConfirmBtn, notifySyncToast } from './designer/controls.js';
import { renderStopsTab } from './designer/stopsView.js';
import { renderLegsTab } from './designer/legsView.js';
import { renderScheduleTab } from './designer/scheduleView.js';
import { renderBudgetBar, renderBudgetTab } from './designer/budgetView.js';

export function createDesignerController({ store, mapCtrl, onTripMutated, getActiveSelection }) {
  const modal = document.getElementById('trip-designer-modal');
  const budgetBarEl = document.getElementById('designer-budget-bar');
  const dirtyBarEl = document.getElementById('designer-dirty-bar');
  const dirtyStayBtn = document.getElementById('designer-dirty-stay');
  const dirtyDiscardBtn = document.getElementById('designer-dirty-discard');
  const bodyEl = document.getElementById('designer-body');
  const closeBtn = document.getElementById('designer-close');
  const footerCloseBtn = document.getElementById('designer-footer-close');
  const undoBtn = document.getElementById('designer-undo-btn');
  const exportBtn = document.getElementById('designer-export-btn');
  const importBtn = document.getElementById('designer-import-btn');
  const importInput = document.getElementById('designer-import-input');
  const printBtn = document.getElementById('designer-print-btn');
  const resetWrap = document.getElementById('designer-reset-wrap');
  const tabBtns = document.querySelectorAll('.designer-tab');

  const ui = {
    open: false,
    tab: 'stops', // 'stops' | 'legs' | 'schedule' | 'budget'
    stopMode: 'edit', // 'add' | 'edit'
    editingStopId: null,
    legMode: 'edit', // 'add' | 'edit'
    editingLegId: null,
    editingDayId: null,
    addingDay: false,
    dirty: false
  };

  let pendingDirtyAction = null;

  function setDirty(flag) {
    ui.dirty = Boolean(flag);
    if (!ui.dirty) {
      pendingDirtyAction = null;
      dirtyBarEl?.classList.add('hidden');
    }
  }

  function guardDirty(actionFn, onStay = null) {
    if (!ui.dirty) {
      actionFn();
      return;
    }
    pendingDirtyAction = { run: actionFn, onStay };
    dirtyBarEl?.classList.remove('hidden');
    requestAnimationFrame(() => dirtyStayBtn?.focus());
  }

  dirtyStayBtn?.addEventListener('click', () => {
    dirtyBarEl?.classList.add('hidden');
    const onStay = pendingDirtyAction?.onStay;
    pendingDirtyAction = null;
    if (onStay) onStay();
  });

  dirtyDiscardBtn?.addEventListener('click', () => {
    const run = pendingDirtyAction?.run;
    setDirty(false);
    if (run) run();
  });

  bodyEl?.addEventListener('input', (e) => {
    if (e.target?.dataset?.ignoreDirty === 'true') return;
    setDirty(true);
  });

  bodyEl?.addEventListener('change', (e) => {
    if (e.target?.dataset?.ignoreDirty === 'true') return;
    setDirty(true);
  });

  function syncFooterControls() {
    if (undoBtn) {
      undoBtn.disabled = !store.canUndo();
    }
  }

  function syncTabsUI() {
    tabBtns.forEach(btn => {
      const active = btn.dataset.designerTab === ui.tab;
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
      btn.className = `designer-tab apple-btn touch-target px-3 py-1 rounded-full text-caption whitespace-nowrap ${
        active ? 'font-semibold text-ink-primary' : 'font-medium text-ink-secondary'
      }`;
    });
    if (tabBtns[0]) updateSegmentedGroup(tabBtns[0].parentElement);
  }

  function renderBody() {
    if (!bodyEl) return;
    bodyEl.textContent = '';
    syncTabsUI();
    syncFooterControls();
    renderBudgetBar(budgetBarEl, store);

    const ctx = {
      store,
      mapCtrl,
      modal,
      closeBtn,
      ui,
      guardDirty,
      setDirty,
      onTripMutated,
      syncFooterControls,
      renderBody
    };

    if (ui.tab === 'stops') {
      bodyEl.appendChild(renderStopsTab(ctx));
    } else if (ui.tab === 'legs') {
      bodyEl.appendChild(renderLegsTab(ctx));
    } else if (ui.tab === 'budget') {
      bodyEl.appendChild(renderBudgetTab(ctx));
    } else {
      bodyEl.appendChild(renderScheduleTab(ctx));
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
    setDirty(false);
    modal.classList.remove('hidden');
    openModalA11y(modal, closeBtn);
    requestAnimationFrame(() => {
      renderBody();
    });
  }

  function forceClose() {
    if (!modal) return;
    ui.open = false;
    setDirty(false);
    if (mapCtrl?.cancelPickLocation) mapCtrl.cancelPickLocation();
    modal.classList.add('hidden');
    closeModalA11y(modal);
  }

  function close() {
    if (!modal || !ui.open) return;
    guardDirty(forceClose);
  }

  // Wire static modal controls
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const nextTab = btn.dataset.designerTab || 'stops';
      if (nextTab === ui.tab) return;
      guardDirty(() => {
        ui.tab = nextTab;
        renderBody();
      });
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
      setDirty(false);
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

  importBtn?.addEventListener('click', () => {
    if (importInput) importInput.click();
  });

  importInput?.addEventListener('change', async () => {
    const file = importInput.files && importInput.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await store.importTripJson(parsed);
      setDirty(false);
      ui.editingStopId = store.getTrip().stops[0]?.id || null;
      ui.editingLegId = store.getTrip().legs[0]?.id || null;
      ui.editingDayId = store.getTrip().days[0]?.id || null;
      onTripMutated({ resetSelection: true, rebuildMap: true });
      syncFooterControls();
      renderBody();
      notifySyncToast(res, 'Itinerario importado desde JSON');
    } catch (err) {
      showToast(err.message || 'No se pudo importar el archivo JSON', 'error');
    } finally {
      importInput.value = '';
    }
  });

  printBtn?.addEventListener('click', () => {
    guardDirty(() => {
      forceClose();
      requestAnimationFrame(() => window.print());
    });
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
        setDirty(false);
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
