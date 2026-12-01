export const ANALYTICS_KEY = 'homecare-analytics-consent';
export const PREFERENCE_AGE_MS = 180 * 24 * 60 * 60 * 1000;

export function readAnalyticsPreference(raw, now = Date.now()) {
  try {
    const value = JSON.parse(raw);
    if (value?.version !== 1 || !['allow', 'deny'].includes(value.choice)
      || !Number.isFinite(value.updatedAt) || value.updatedAt > now
      || now - value.updatedAt >= PREFERENCE_AGE_MS) return null;
    return value;
  } catch { return null; }
}

export function analyticsPreference(choice, now = Date.now()) {
  if (!['allow', 'deny'].includes(choice)) throw new Error('Invalid analytics preference');
  return { version: 1, choice, updatedAt: now };
}

export function measurementUrl(raw) {
  try { const url = new URL(raw); return /^https?:$/.test(url.protocol) ? url.origin + url.pathname : ''; }
  catch { return ''; }
}
