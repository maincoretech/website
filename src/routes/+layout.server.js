import { dev } from '$app/environment';

export const prerender = true;

export function load() {
  return { buildTime: dev ? new Date().toISOString() : __BUILD_TIME__ };
}
