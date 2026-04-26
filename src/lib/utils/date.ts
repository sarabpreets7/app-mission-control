export function formatRelativeTime(dateIso: string | null): string {
  if (!dateIso) {
    return 'Never';
  }

  const inputTime = new Date(dateIso).getTime();
  if (Number.isNaN(inputTime)) {
    return 'Unknown';
  }

  const now = Date.now();
  const deltaMs = Math.max(0, now - inputTime);
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (deltaMs < minute) {
    return 'Just now';
  }
  if (deltaMs < hour) {
    return `${Math.floor(deltaMs / minute)} minute(s) ago`;
  }
  if (deltaMs < day) {
    return `${Math.floor(deltaMs / hour)} hour(s) ago`;
  }

  return `${Math.floor(deltaMs / day)} day(s) ago`;
}

export function formatLaunchDate(dateIso: string): string {
  const date = new Date(dateIso);
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getDateLowerBound(preset: '30d' | '1y' | 'all'): Date | null {
  if (preset === 'all') {
    return null;
  }

  const now = new Date();
  const copy = new Date(now);

  if (preset === '30d') {
    copy.setDate(copy.getDate() - 30);
    return copy;
  }

  copy.setFullYear(copy.getFullYear() - 1);
  return copy;
}
