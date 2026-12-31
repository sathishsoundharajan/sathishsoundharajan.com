export function normalizeSearchUrl(rawUrl: string): string {
  if (!rawUrl || rawUrl === '/') return '/';
  const stripped = rawUrl.replace(/\/index\.html$/, '').replace(/\/+$/, '');
  return stripped === '' ? '/' : stripped;
}

export interface LatestTokenTracker {
  next: () => number;
  isCurrent: (token: number) => boolean;
  invalidate: () => void;
}

export function createLatestToken(): LatestTokenTracker {
  let seq = 0;
  return {
    next() {
      seq += 1;
      return seq;
    },
    isCurrent(token: number) {
      return token === seq;
    },
    invalidate() {
      seq += 1;
    },
  };
}
