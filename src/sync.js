const DEFAULT_SYNC_INTERVAL_MS = 10 * 60 * 1000; // 10 minutes (Render free tier sleeps at 15 min)
const MIN_SYNC_INTERVAL_MS = 60 * 1000;
const REQUEST_TIMEOUT_MS = 10000;

let syncTimer = null;

function resolveSyncTargetUrl(port) {
  const rawBaseUrl = (process.env.KEEP_ALIVE_URL || process.env.RENDER_EXTERNAL_URL || '').trim();
  if (rawBaseUrl) {
    const normalized = rawBaseUrl.replace(/\/+$/, '');
    return normalized.endsWith('/api/sync') ? normalized : `${normalized}/api/sync`;
  }

  if (process.env.KEEP_ALIVE_ENABLED === 'true') {
    return `http://localhost:${port}/api/sync`;
  }

  return null;
}

function getSyncIntervalMs() {
  const parsed = Number(process.env.SYNC_INTERVAL_MS);
  if (!Number.isFinite(parsed) || parsed < MIN_SYNC_INTERVAL_MS) {
    return DEFAULT_SYNC_INTERVAL_MS;
  }
  return Math.floor(parsed);
}

/**
 * Sends a lightweight GET request to the sync endpoint to keep the Render service awake.
 */
async function sync(targetUrl) {
  try {
    const response = await fetch(targetUrl, {
      method: 'GET',
      headers: {
        'User-Agent': 'ViajeEuropa2027-KeepAlive/1.0'
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
    });

    if (!response.ok) {
      console.warn(`[SYNC] Ping respondió con estado ${response.status} en ${targetUrl}`);
      return false;
    }

    return true;
  } catch (err) {
    console.warn(`[SYNC] Error en ping keep-alive (${targetUrl}):`, err && err.message ? err.message : err);
    return false;
  }
}

/**
 * Starts the periodic keep-alive sync loop when a target URL is configured.
 */
function startKeepAliveSync(port) {
  stopKeepAliveSync();

  const targetUrl = resolveSyncTargetUrl(port);
  if (!targetUrl) {
    console.log('[SYNC] Keep-alive inactivo (sin RENDER_EXTERNAL_URL ni KEEP_ALIVE_URL).');
    return null;
  }

  const intervalMs = getSyncIntervalMs();
  syncTimer = setInterval(() => {
    sync(targetUrl);
  }, intervalMs);

  if (typeof syncTimer.unref === 'function') {
    syncTimer.unref();
  }

  console.log(`[SYNC] Keep-alive activo cada ${Math.round(intervalMs / 60000)} min -> ${targetUrl}`);
  return syncTimer;
}

function stopKeepAliveSync() {
  if (syncTimer) {
    clearInterval(syncTimer);
    syncTimer = null;
  }
}

module.exports = {
  sync,
  startKeepAliveSync,
  stopKeepAliveSync,
  resolveSyncTargetUrl,
  getSyncIntervalMs
};
