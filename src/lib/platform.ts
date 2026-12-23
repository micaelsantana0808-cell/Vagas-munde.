import type { RuntimePlatform } from '../types/admob';

/**
 * Detects the runtime platform safely without requiring @capacitor/core on the web.
 */
export function getRuntimePlatform(): RuntimePlatform {
  if (typeof window === 'undefined') return 'web';

  const cap = window.Capacitor;
  if (!cap || typeof cap.isNativePlatform !== 'function' || !cap.isNativePlatform()) {
    return 'web';
  }

  const raw = typeof cap.getPlatform === 'function' ? cap.getPlatform() : 'web';
  if (raw === 'android') return 'android';
  if (raw === 'ios') return 'ios';
  return 'web';
}

export function isNativePlatform(): boolean {
  return getRuntimePlatform() !== 'web';
}

export function isNativeAndroid(): boolean {
  return getRuntimePlatform() === 'android';
}

export function isNativePluginAvailable(pluginName: string): boolean {
  if (typeof window === 'undefined') return false;
  const cap = window.Capacitor;
  if (!cap || !isNativePlatform()) return false;

  if (typeof cap.isPluginAvailable === 'function') {
    return cap.isPluginAvailable(pluginName);
  }
  return Boolean(cap.Plugins && cap.Plugins[pluginName]);
}

/**
 * Resolves backend API URLs safely across Web and Android APK builds.
 * - On Web: returns the relative path unchanged (e.g. "/api/admin/verify").
 * - On Native Android: prepends VITE_API_BASE_URL when configured.
 */
export function resolveApiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  if (!isNativePlatform()) {
    return normalizedPath;
  }

  const baseUrl = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
  if (!baseUrl) {
    return normalizedPath;
  }
  return `${baseUrl}${normalizedPath}`;
}
