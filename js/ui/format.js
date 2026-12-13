/**
 * Formatting helpers and crisp inline SVG icons
 */

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatTime(seconds = 0) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem < 10 ? '0' : ''}${rem}`;
}

export function formatTotalDuration(totalSeconds = 0) {
  const mins = Math.floor(totalSeconds / 60);
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hrs > 0) return `${hrs} giờ ${remMins} phút`;
  return `${mins} phút`;
}

export function formatNumber(n = 0) {
  return new Intl.NumberFormat('vi-VN').format(n);
}

export function getGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return 'Chào buổi sáng';
  if (hr < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
}

export const ICONS = {
  play: (size = 18) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor"><path d="M7 4.8v14.4c0 .7.8 1.2 1.4.8l11.2-7.2c.6-.4.6-1.2 0-1.6L8.4 4c-.6-.4-1.4.1-1.4.8z"/></svg>`,
  pause: (size = 18) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor"><rect x="6" y="4.5" width="4.2" height="15" rx="1"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1"/></svg>`,
  heart: (size = 16, filled = false) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  dots: (size = 16) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>`,
  clock: (size = 15) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>`,
  verified: () =>
    `<svg viewBox="0 0 24 24" width="20" height="20" fill="#3d91f4"><path d="M12 2l2.4 2.1 3.2-.3.9 3.1 2.7 1.7-1.1 3 1.1 3-2.7 1.7-.9 3.1-3.2-.3L12 22l-2.4-2.1-3.2.3-.9-3.1-2.7-1.7 1.1-3-1.1-3 2.7-1.7.9-3.1 3.2.3L12 2z"/><path d="M9 12.2l2 2 4.3-4.5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  eqBars: (paused = false) =>
    `<span class="eq-bars ${paused ? 'paused' : ''}"><span></span><span></span><span></span></span>`,
  musicNote: (size = 24) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
  pin: () =>
    `<svg class="pin-icon" viewBox="0 0 16 16" width="12" height="12" fill="currentColor"><path d="M8.822.797a2.72 2.72 0 0 1 3.847 0l2.534 2.533a2.72 2.72 0 0 1 0 3.848l-3.678 3.678-1.337 4.988-4.486-4.486L1.28 15.78a.75.75 0 0 1-1.06-1.06l4.422-4.422L.156 5.812l4.987-1.337L8.822.797z"/></svg>`
};
