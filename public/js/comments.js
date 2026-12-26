import { AUTHOR_STORAGE_KEY } from './data.js';
import { showToast } from './ui.js';

export function getSelectionContext(state, store) {
  if (state.selectedDayId) {
    const day = store.getDayById(state.selectedDayId);
    if (day) {
      return {
        target_type: 'day',
        target_id: day.id,
        target_label: `Día ${day.num} · ${day.city}`
      };
    }
  }
  if (state.selectedLegId) {
    const leg = store.getLegById(state.selectedLegId);
    const from = leg ? store.getStopById(leg.from) : null;
    const to = leg ? store.getStopById(leg.to) : null;
    if (leg && from && to) {
      return {
        target_type: 'leg',
        target_id: leg.id,
        target_label: `Tramo ${leg.index} · ${from.short} → ${to.short}`
      };
    }
  }
  if (state.selectedStopId) {
    const stop = store.getStopById(state.selectedStopId);
    if (stop) {
      return {
        target_type: 'stop',
        target_id: stop.id,
        target_label: `Parada #${stop.order} · ${stop.name}`
      };
    }
  }
  return {
    target_type: 'general',
    target_id: null,
    target_label: 'Comentario General'
  };
}

export function getActiveFormContext(state, store) {
  if (state.commentForceGeneral) {
    return {
      target_type: 'general',
      target_id: null,
      target_label: 'Comentario General'
    };
  }
  return getSelectionContext(state, store);
}

function formatDateTime(isoString) {
  if (!isoString) return '';
  try {
    return new Intl.DateTimeFormat('es-MX', {
      dateStyle: 'medium',
      timeStyle: 'short'
    }).format(new Date(isoString));
  } catch {
    return String(isoString);
  }
}

export function createCommentsController({ state, store, onCountsChanged, onFocusTarget }) {
  const listEl = document.getElementById('comments-list');
  const emptyEl = document.getElementById('comments-empty');
  const authorInput = document.getElementById('comment-author');
  const bodyInput = document.getElementById('comment-body');
  const charCountEl = document.getElementById('comment-char-count');
  const submitBtn = document.getElementById('comment-submit-btn');

  let isLoadingComments = true;
  let loadError = false;
  let pendingDeleteId = null;

  const savedAuthor = localStorage.getItem(AUTHOR_STORAGE_KEY);
  if (savedAuthor && authorInput) {
    authorInput.value = savedAuthor;
  }
  if (authorInput) {
    authorInput.addEventListener('input', () => {
      localStorage.setItem(AUTHOR_STORAGE_KEY, authorInput.value.trim());
    });
  }
  if (bodyInput && charCountEl) {
    bodyInput.addEventListener('input', () => {
      charCountEl.textContent = `${bodyInput.value.length} / 2000`;
    });
  }

  function setDbStatus(available) {
    state.dbAvailable = available;
    const pill = document.getElementById('db-status-pill');
    const dot = document.getElementById('db-status-dot');
    if (pill) {
      pill.classList.toggle('hidden', available);
    }
    if (dot) {
      dot.className = `w-2 h-2 rounded-full shrink-0 transition-colors ${
        available ? 'bg-status-success' : 'bg-status-warning'
      }`;
    }
  }

  function updateCommentCounts() {
    const allCount = state.comments.length;
    const openCount = state.comments.filter(c => c.status === 'open').length;
    const resolvedCount = state.comments.filter(c => c.status === 'resolved').length;
    const sel = getSelectionContext(state, store);
    const currentCount = state.comments.filter(
      c => c.target_type === sel.target_type && c.target_id === sel.target_id
    ).length;

    const countAll = document.getElementById('count-all');
    const countOpen = document.getElementById('count-open');
    const countResolved = document.getElementById('count-resolved');
    const countCurrent = document.getElementById('count-current');
    const headerOpen = document.getElementById('header-open-count');

    if (countAll) countAll.textContent = String(allCount);
    if (countOpen) countOpen.textContent = String(openCount);
    if (countResolved) countResolved.textContent = String(resolvedCount);
    if (countCurrent) countCurrent.textContent = String(currentCount);
    if (headerOpen) headerOpen.textContent = String(openCount);
    const mobileOpen = document.getElementById('mobile-open-count');
    if (mobileOpen) {
      mobileOpen.textContent = String(openCount);
      mobileOpen.classList.toggle('hidden', openCount <= 0);
    }

    if (onCountsChanged) onCountsChanged();
  }

  function renderSkeletons() {
    if (!listEl) return;
    listEl.textContent = '';
    if (emptyEl) emptyEl.classList.add('hidden');

    for (let i = 0; i < 3; i++) {
      const card = document.createElement('div');
      card.className = 'glass-card p-3.5 space-y-2.5';

      const row = document.createElement('div');
      row.className = 'flex items-center gap-2';
      const b1 = document.createElement('div');
      b1.className = 'skeleton-shimmer h-3.5 w-20 rounded-full';
      const b2 = document.createElement('div');
      b2.className = 'skeleton-shimmer h-3.5 w-32 rounded-full';
      row.appendChild(b1);
      row.appendChild(b2);

      const line1 = document.createElement('div');
      line1.className = 'skeleton-shimmer h-3 w-full rounded-full';
      const line2 = document.createElement('div');
      line2.className = 'skeleton-shimmer h-3 w-4/5 rounded-full';

      card.appendChild(row);
      card.appendChild(line1);
      card.appendChild(line2);
      listEl.appendChild(card);
    }
  }

  function renderCommentsList() {
    if (!listEl) return;
    if (isLoadingComments) {
      renderSkeletons();
      return;
    }

    listEl.textContent = '';

    if (loadError && state.comments.length === 0) {
      if (emptyEl) emptyEl.classList.add('hidden');
      const errBox = document.createElement('div');
      errBox.className = 'glass-error-state p-6';
      const msg = document.createElement('p');
      msg.className = 'font-medium';
      msg.textContent = 'No se pudieron cargar los comentarios. Verifica la conexión con el servidor.';
      const retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'glass-button-danger touch-target rounded-full px-4 py-1.5 mt-1';
      retryBtn.textContent = 'Reintentar';
      retryBtn.addEventListener('click', () => loadComments());
      errBox.appendChild(msg);
      errBox.appendChild(retryBtn);
      listEl.appendChild(errBox);
      return;
    }

    const sel = getSelectionContext(state, store);
    const filtered = state.comments.filter(c => {
      if (state.commentFilter === 'open') return c.status === 'open';
      if (state.commentFilter === 'resolved') return c.status === 'resolved';
      if (state.commentFilter === 'current') {
        return c.target_type === sel.target_type && c.target_id === sel.target_id;
      }
      return true;
    });

    if (filtered.length === 0) {
      if (emptyEl) emptyEl.classList.remove('hidden');
      return;
    }
    if (emptyEl) emptyEl.classList.add('hidden');

    const fragment = document.createDocumentFragment();

    filtered.forEach(comment => {
      const isResolved = comment.status === 'resolved';
      const isOptimistic = String(comment.id).startsWith('temp-');

      const card = document.createElement('article');
      card.className = `glass-card p-3.5 transition animate-apple-in ${
        isResolved ? 'opacity-75' : ''
      } ${isOptimistic ? 'ring-1 ring-accent/30' : ''}`;

      const header = document.createElement('div');
      header.className = 'flex items-start justify-between gap-2 flex-wrap';

      const leftMeta = document.createElement('div');
      leftMeta.className = 'flex items-center gap-2 flex-wrap';

      const authorEl = document.createElement('span');
      authorEl.className = 'text-caption font-bold text-ink-primary';
      authorEl.textContent = comment.author_name;

      const contextPill = document.createElement('span');
      contextPill.className = 'glass-badge glass-badge-neutral';
      contextPill.textContent = comment.target_label || 'Comentario General';

      const statusPill = document.createElement('span');
      statusPill.className = isResolved
        ? 'glass-badge glass-badge-success font-bold'
        : 'glass-badge glass-badge-warning font-bold';
      statusPill.textContent = isResolved ? 'Resuelto' : 'Abierto';

      leftMeta.appendChild(authorEl);
      leftMeta.appendChild(contextPill);
      leftMeta.appendChild(statusPill);

      const dateEl = document.createElement('span');
      dateEl.className = 'text-micro text-ink-muted';
      dateEl.textContent = isOptimistic ? 'Guardando…' : formatDateTime(comment.created_at);

      header.appendChild(leftMeta);
      header.appendChild(dateEl);

      // Strictly textContent to prevent XSS
      const bodyEl = document.createElement('p');
      bodyEl.className = 'mt-2 text-caption text-ink-secondary whitespace-pre-wrap leading-relaxed';
      bodyEl.textContent = comment.body;

      const actions = document.createElement('div');
      actions.className = 'mt-3 pt-2 border-t border-black/5 dark:border-white/10 flex items-center justify-between gap-2 flex-wrap';

      const leftActions = document.createElement('div');
      leftActions.className = 'flex items-center gap-2';

      if (comment.target_type !== 'general' && comment.target_id) {
        const focusBtn = document.createElement('button');
        focusBtn.type = 'button';
        focusBtn.className = 'apple-btn touch-target text-micro font-semibold text-accent hover:underline';
        focusBtn.textContent = 'Enfocar en mapa';
        focusBtn.addEventListener('click', () => {
          onFocusTarget(comment.target_type, comment.target_id);
        });
        leftActions.appendChild(focusBtn);
      }

      const rightActions = document.createElement('div');
      rightActions.className = 'flex items-center gap-1.5';

      if (!isOptimistic) {
        const toggleStatusBtn = document.createElement('button');
        toggleStatusBtn.type = 'button';
        toggleStatusBtn.className = 'glass-button touch-target px-2.5 py-1 rounded-full text-micro';
        toggleStatusBtn.textContent = isResolved ? 'Reabrir' : 'Marcar resuelto';
        toggleStatusBtn.addEventListener('click', () => toggleCommentStatus(comment.id, isResolved ? 'open' : 'resolved'));
        rightActions.appendChild(toggleStatusBtn);

        if (pendingDeleteId === comment.id) {
          const askLabel = document.createElement('span');
          askLabel.className = 'text-micro font-semibold text-status-danger ml-1';
          askLabel.textContent = '¿Confirmar?';

          const yesBtn = document.createElement('button');
          yesBtn.type = 'button';
          yesBtn.className = 'glass-button-danger-solid touch-target px-2.5 py-1 rounded-full text-micro font-bold';
          yesBtn.textContent = 'Sí';
          yesBtn.addEventListener('click', () => {
            pendingDeleteId = null;
            deleteComment(comment.id);
          });

          const noBtn = document.createElement('button');
          noBtn.type = 'button';
          noBtn.className = 'glass-button touch-target px-2.5 py-1 rounded-full text-micro';
          noBtn.textContent = 'No';
          noBtn.addEventListener('click', () => {
            pendingDeleteId = null;
            renderCommentsList();
          });

          rightActions.appendChild(askLabel);
          rightActions.appendChild(yesBtn);
          rightActions.appendChild(noBtn);
        } else {
          const deleteBtn = document.createElement('button');
          deleteBtn.type = 'button';
          deleteBtn.className = 'glass-button-danger touch-target px-2.5 py-1 rounded-full text-micro';
          deleteBtn.textContent = 'Eliminar';
          deleteBtn.addEventListener('click', () => {
            pendingDeleteId = comment.id;
            renderCommentsList();
          });
          rightActions.appendChild(deleteBtn);
        }
      }

      actions.appendChild(leftActions);
      actions.appendChild(rightActions);

      card.appendChild(header);
      card.appendChild(bodyEl);
      card.appendChild(actions);

      fragment.appendChild(card);
    });

    listEl.appendChild(fragment);
  }

  function renderUpdatesUI() {
    const latestEl = document.getElementById('latest-update-text');
    const listElUpdates = document.getElementById('updates-list');
    if (!latestEl || !listElUpdates) return;

    listElUpdates.textContent = '';

    if (!state.dbAvailable) {
      latestEl.textContent = 'Modo lectura · mapa y cronograma activos';
      const li = document.createElement('li');
      li.className = 'text-micro text-ink-muted py-1';
      li.textContent = 'Base de datos no disponible: el historial se habilitará al conectar el servidor.';
      listElUpdates.appendChild(li);
      return;
    }

    if (state.updates.length === 0) {
      latestEl.textContent = 'Sin cambios registrados todavía.';
      const li = document.createElement('li');
      li.className = 'text-micro text-ink-muted py-1';
      li.textContent = 'Aún no hay actualizaciones publicadas para este itinerario.';
      listElUpdates.appendChild(li);
      return;
    }

    const latest = state.updates[0];
    latestEl.textContent = `${latest.summary} — ${latest.author_name} (${formatDateTime(latest.created_at)})`;

    const fragment = document.createDocumentFragment();
    state.updates.forEach(item => {
      const li = document.createElement('li');
      li.className = 'border-b border-black/5 dark:border-white/10 pb-1.5 last:border-b-0';

      const top = document.createElement('div');
      top.className = 'flex items-center justify-between gap-2 text-micro text-ink-muted';
      const author = document.createElement('strong');
      author.className = 'text-ink-primary';
      author.textContent = item.author_name;
      const date = document.createElement('span');
      date.textContent = formatDateTime(item.created_at);
      top.appendChild(author);
      top.appendChild(date);

      const summary = document.createElement('div');
      summary.className = 'text-ink-secondary mt-0.5';
      summary.textContent = item.summary;

      li.appendChild(top);
      li.appendChild(summary);
      fragment.appendChild(li);
    });
    listElUpdates.appendChild(fragment);
  }

  async function loadComments() {
    loadError = false;
    if (state.comments.length === 0) {
      isLoadingComments = true;
      renderCommentsList();
    }
    try {
      const res = await fetch('/api/comments');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      state.comments = Array.isArray(data.comments) ? data.comments : [];
      loadError = false;
      setDbStatus(true);
    } catch {
      loadError = true;
      setDbStatus(false);
    } finally {
      isLoadingComments = false;
      updateCommentCounts();
      renderCommentsList();
    }
  }

  async function loadUpdates() {
    try {
      const res = await fetch('/api/updates');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      state.updates = Array.isArray(data.updates) ? data.updates : [];
      setDbStatus(true);
      renderUpdatesUI();
    } catch {
      setDbStatus(false);
      renderUpdatesUI();
    }
  }

  async function toggleCommentStatus(id, nextStatus) {
    const idx = state.comments.findIndex(c => c.id === id);
    if (idx === -1) return;
    const prevStatus = state.comments[idx].status;

    // Optimistic update
    state.comments[idx] = { ...state.comments[idx], status: nextStatus };
    updateCommentCounts();
    renderCommentsList();

    try {
      const res = await fetch(`/api/comments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'No se pudo actualizar el estado');
      }
      const data = await res.json();
      if (data.comment) {
        const latestIdx = state.comments.findIndex(c => c.id === id);
        if (latestIdx !== -1) state.comments[latestIdx] = data.comment;
      }
      updateCommentCounts();
      renderCommentsList();
      showToast(nextStatus === 'resolved' ? 'Comentario resuelto' : 'Comentario reabierto', 'success');
    } catch (err) {
      // Rollback
      const rollbackIdx = state.comments.findIndex(c => c.id === id);
      if (rollbackIdx !== -1) state.comments[rollbackIdx] = { ...state.comments[rollbackIdx], status: prevStatus };
      updateCommentCounts();
      renderCommentsList();
      showToast(err.message, 'error');
    }
  }

  async function deleteComment(id) {
    const idx = state.comments.findIndex(c => c.id === id);
    if (idx === -1) return;
    const removed = state.comments[idx];

    // Optimistic removal
    state.comments.splice(idx, 1);
    updateCommentCounts();
    renderCommentsList();

    try {
      const res = await fetch(`/api/comments/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'No se pudo eliminar el comentario');
      }
      showToast('Comentario eliminado', 'success');
    } catch (err) {
      // Rollback
      state.comments.splice(Math.min(idx, state.comments.length), 0, removed);
      updateCommentCounts();
      renderCommentsList();
      showToast(err.message, 'error');
    }
  }

  function syncCommentContextUI() {
    const ctx = getActiveFormContext(state, store);
    const sel = getSelectionContext(state, store);
    const badge = document.getElementById('comment-context-badge');
    const toggleBtn = document.getElementById('toggle-general-context');
    const navCtx = document.getElementById('nav-active-context');

    if (badge) badge.textContent = ctx.target_label;
    if (toggleBtn) {
      toggleBtn.textContent = state.commentForceGeneral ? 'Usar selección del mapa' : 'Cambiar a General';
    }
    if (navCtx) navCtx.textContent = sel.target_label;

    updateCommentCounts();
    if (state.commentFilter === 'current') {
      renderCommentsList();
    }
  }

  const commentForm = document.getElementById('comment-form');
  if (commentForm) {
    commentForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const authorName = authorInput ? authorInput.value.trim() : '';
      const body = bodyInput ? bodyInput.value.trim() : '';
      if (!authorName || !body) {
        showToast('Escribe tu nombre y comentario', 'error');
        return;
      }

      localStorage.setItem(AUTHOR_STORAGE_KEY, authorName);
      const ctx = getActiveFormContext(state, store);
      const tempId = `temp-${Date.now()}`;
      const optimistic = {
        id: tempId,
        author_name: authorName,
        target_type: ctx.target_type,
        target_id: ctx.target_id,
        target_label: ctx.target_label,
        body,
        status: 'open',
        created_at: new Date().toISOString()
      };

      // Optimistic prepend
      state.comments.unshift(optimistic);
      if (bodyInput) bodyInput.value = '';
      if (charCountEl) charCountEl.textContent = '0 / 2000';
      if (submitBtn) submitBtn.disabled = true;
      updateCommentCounts();
      renderCommentsList();

      try {
        const res = await fetch('/api/comments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            author_name: authorName,
            target_type: ctx.target_type,
            target_id: ctx.target_id,
            target_label: ctx.target_label,
            body
          })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || 'Error al guardar el comentario.');
        }

        const idx = state.comments.findIndex(c => c.id === tempId);
        if (idx !== -1 && data.comment) {
          state.comments[idx] = data.comment;
        }
        setDbStatus(true);
        updateCommentCounts();
        renderCommentsList();
        showToast('Comentario publicado', 'success');
      } catch (err) {
        const idx = state.comments.findIndex(c => c.id === tempId);
        if (idx !== -1) state.comments.splice(idx, 1);
        if (bodyInput) bodyInput.value = body;
        if (charCountEl) charCountEl.textContent = `${body.length} / 2000`;
        updateCommentCounts();
        renderCommentsList();
        showToast(err.message, 'error');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  const updateForm = document.getElementById('update-form');
  if (updateForm) {
    updateForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const summaryInput = document.getElementById('update-summary');
      const summary = summaryInput ? summaryInput.value.trim() : '';
      const typedAuthor = authorInput ? authorInput.value.trim() : '';
      const authorName = typedAuthor || 'Viajero';
      if (!summary) return;
      if (!typedAuthor) {
        showToast('Publicando como "Viajero" (define tu nombre abajo para personalizar)', 'info');
      }

      try {
        const res = await fetch('/api/updates', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ author_name: authorName, summary })
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || 'No se pudo publicar la actualización');
        }
        if (summaryInput) summaryInput.value = '';
        await loadUpdates();
        showToast('Actualización publicada', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }

  return {
    loadComments,
    loadUpdates,
    renderCommentsList,
    syncCommentContextUI,
    getOpenCommentCount(targetType, targetId) {
      return state.comments.filter(
        c => c.status === 'open' && c.target_type === targetType && c.target_id === targetId
      ).length;
    }
  };
}
