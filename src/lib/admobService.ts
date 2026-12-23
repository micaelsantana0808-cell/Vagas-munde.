import type {
  AdBannerPlacement,
  AdBannerPosition,
  AdMobActionResult,
  AdMobPluginBridge,
  AdMobRuntimeConfig,
} from '../types/admob';
import { getRuntimePlatform, isNativeAndroid, isNativePluginAvailable } from './platform';

/**
 * Official Google Mobile Ads SDK Android TEST IDs documented at:
 * https://developers.google.com/admob/android/test-ads
 *
 * These are NOT real revenue-generating ad IDs and NOT fictitious placeholders.
 * They are provided by Google exclusively for safe testing during development.
 */
export const GOOGLE_OFFICIAL_ANDROID_TEST_IDS = {
  appId: 'ca-app-pub-3940256099942544~3347511713',
  banner: 'ca-app-pub-3940256099942544/6300978111',
  adaptiveBanner: 'ca-app-pub-3940256099942544/9214589741',
  interstitial: 'ca-app-pub-3940256099942544/1033173712',
} as const;

let initialized = false;
let activeBannerPlacement: AdBannerPlacement | null = null;

/**
 * Determines whether AdMob must strictly run in test-only mode.
 * Always true during development (import.meta.env.DEV) or unless
 * VITE_ADMOB_TEST_MODE is explicitly set to "false".
 */
export function isAdMobTestMode(config?: Pick<AdMobRuntimeConfig, 'testMode'>): boolean {
  if (import.meta.env.DEV) return true;
  if (typeof config?.testMode === 'boolean') return config.testMode;
  return import.meta.env.VITE_ADMOB_TEST_MODE !== 'false';
}

function getAdMobPlugin(): AdMobPluginBridge | null {
  if (!isNativeAndroid()) return null;
  if (!isNativePluginAvailable('AdMob')) return null;
  return window.Capacitor?.Plugins?.AdMob ?? null;
}

function resolveBannerAdUnitId(
  config: AdMobRuntimeConfig,
  useTestMode: boolean,
  adaptive = true,
): string | null {
  if (useTestMode) {
    return adaptive
      ? GOOGLE_OFFICIAL_ANDROID_TEST_IDS.adaptiveBanner
      : GOOGLE_OFFICIAL_ANDROID_TEST_IDS.banner;
  }
  const prodId = (config.productionBannerId || '').trim();
  return prodId.length > 0 ? prodId : null;
}

function resolveInterstitialAdUnitId(
  config: AdMobRuntimeConfig,
  useTestMode: boolean,
): string | null {
  if (useTestMode) {
    return GOOGLE_OFFICIAL_ANDROID_TEST_IDS.interstitial;
  }
  const prodId = (config.productionInterstitialId || '').trim();
  return prodId.length > 0 ? prodId : null;
}

/**
 * Initializes the native Google Mobile Ads SDK on Android only.
 * On the web, this is a guaranteed safe no-op.
 */
export async function initializeAdMob(
  config: AdMobRuntimeConfig,
): Promise<AdMobActionResult> {
  const platform = getRuntimePlatform();
  const testMode = isAdMobTestMode(config);

  if (!isNativeAndroid()) {
    return { status: 'web-noop', platform, testMode };
  }

  const plugin = getAdMobPlugin();
  if (!plugin) {
    return {
      status: 'plugin-missing',
      platform,
      testMode,
      message: 'Plugin nativo @capacitor-community/admob ainda não está instalado no build Android.',
    };
  }

  if (!config.enabled && !testMode) {
    return { status: 'disabled', platform, testMode };
  }

  if (!testMode && !(config.productionAppId || '').trim()) {
    return {
      status: 'missing-id',
      platform,
      testMode,
      message: 'App ID real de produção não configurado na Central de Monetização.',
    };
  }

  try {
    if (!initialized) {
      await plugin.initialize({
        initializeForTesting: testMode,
        testingDevices: testMode ? config.testDeviceIds || [] : undefined,
      });
      initialized = true;
    }

    return { status: 'initialized', platform, testMode };
  } catch (err) {
    return {
      status: 'error',
      platform,
      testMode,
      message: err instanceof Error ? err.message : 'Falha ao inicializar Google AdMob.',
    };
  }
}

/**
 * Requests user privacy consent (UMP/LGPD) when supported by the native plugin.
 * No-op on web or when consent API is not available.
 */
export async function requestAdConsentIfRequired(
  testDeviceIds?: string[],
): Promise<boolean> {
  const plugin = getAdMobPlugin();
  if (!plugin?.requestConsentInfo) return true;

  try {
    const info = await plugin.requestConsentInfo({
      testDeviceIdentifiers: isAdMobTestMode() ? testDeviceIds : undefined,
    });
    if (info.isConsentFormAvailable && plugin.showConsentForm) {
      await plugin.showConsentForm();
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Shows an AdMob banner strictly on native Android.
 * Uses Google's official test banner ID whenever test mode is active.
 */
export async function showAdBanner(options: {
  placement: AdBannerPlacement;
  config: AdMobRuntimeConfig;
  position?: AdBannerPosition;
  margin?: number;
  adaptive?: boolean;
}): Promise<AdMobActionResult> {
  const platform = getRuntimePlatform();
  const testMode = isAdMobTestMode(options.config);

  if (!isNativeAndroid()) {
    return { status: 'web-noop', platform, testMode };
  }

  if (!options.config.enabled) {
    return { status: 'disabled', platform, testMode };
  }

  const plugin = getAdMobPlugin();
  if (!plugin) {
    return { status: 'plugin-missing', platform, testMode };
  }

  const adId = resolveBannerAdUnitId(options.config, testMode, options.adaptive ?? true);
  if (!adId) {
    return {
      status: 'missing-id',
      platform,
      testMode,
      message: 'Banner Ad Unit ID real não configurado na Central de Monetização.',
    };
  }

  try {
    if (!initialized) {
      const initResult = await initializeAdMob(options.config);
      if (initResult.status !== 'initialized') return initResult;
    }

    await plugin.showBanner({
      adId,
      adSize: options.adaptive === false ? 'BANNER' : 'ADAPTIVE_BANNER',
      position: options.position ?? 'BOTTOM_CENTER',
      margin: options.margin ?? 68, // Leaves space above the fixed bottom navigation bar.
      isTesting: testMode,
      npa: true,
    });

    activeBannerPlacement = options.placement;
    return { status: 'shown', platform, testMode };
  } catch (err) {
    return {
      status: 'error',
      platform,
      testMode,
      message: err instanceof Error ? err.message : 'Falha ao exibir banner AdMob.',
    };
  }
}

export async function hideAdBanner(): Promise<AdMobActionResult> {
  const platform = getRuntimePlatform();
  const testMode = isAdMobTestMode();
  const plugin = getAdMobPlugin();

  if (!isNativeAndroid()) return { status: 'web-noop', platform, testMode };
  if (!plugin) return { status: 'plugin-missing', platform, testMode };

  try {
    await plugin.hideBanner();
    return { status: 'hidden', platform, testMode };
  } catch (err) {
    return {
      status: 'error',
      platform,
      testMode,
      message: err instanceof Error ? err.message : 'Falha ao ocultar banner AdMob.',
    };
  }
}

export async function removeAdBanner(placement?: AdBannerPlacement): Promise<AdMobActionResult> {
  const platform = getRuntimePlatform();
  const testMode = isAdMobTestMode();
  const plugin = getAdMobPlugin();

  if (!isNativeAndroid()) return { status: 'web-noop', platform, testMode };
  if (!plugin) return { status: 'plugin-missing', platform, testMode };
  if (placement && activeBannerPlacement && activeBannerPlacement !== placement) {
    return { status: 'hidden', platform, testMode };
  }

  try {
    await plugin.removeBanner();
    activeBannerPlacement = null;
    return { status: 'removed', platform, testMode };
  } catch (err) {
    return {
      status: 'error',
      platform,
      testMode,
      message: err instanceof Error ? err.message : 'Falha ao remover banner AdMob.',
    };
  }
}

/**
 * Prepares an interstitial ad strictly on native Android.
 * Does nothing on the web or when no real ID is configured in production.
 */
export async function prepareInterstitialAd(
  config: AdMobRuntimeConfig,
): Promise<AdMobActionResult> {
  const platform = getRuntimePlatform();
  const testMode = isAdMobTestMode(config);

  if (!isNativeAndroid()) return { status: 'web-noop', platform, testMode };
  if (!config.enabled) return { status: 'disabled', platform, testMode };

  const plugin = getAdMobPlugin();
  if (!plugin?.prepareInterstitial) return { status: 'plugin-missing', platform, testMode };

  const adId = resolveInterstitialAdUnitId(config, testMode);
  if (!adId) {
    return {
      status: 'missing-id',
      platform,
      testMode,
      message: 'Interstitial Ad Unit ID real não configurado na Central de Monetização.',
    };
  }

  try {
    if (!initialized) {
      const initResult = await initializeAdMob(config);
      if (initResult.status !== 'initialized') return initResult;
    }

    await plugin.prepareInterstitial({
      adId,
      isTesting: testMode,
      npa: true,
    });
    return { status: 'prepared', platform, testMode };
  } catch (err) {
    return {
      status: 'error',
      platform,
      testMode,
      message: err instanceof Error ? err.message : 'Falha ao preparar anúncio intersticial.',
    };
  }
}

export async function showPreparedInterstitial(): Promise<AdMobActionResult> {
  const platform = getRuntimePlatform();
  const testMode = isAdMobTestMode();
  const plugin = getAdMobPlugin();

  if (!isNativeAndroid()) return { status: 'web-noop', platform, testMode };
  if (!plugin?.showInterstitial) return { status: 'plugin-missing', platform, testMode };

  try {
    await plugin.showInterstitial();
    return { status: 'shown', platform, testMode };
  } catch (err) {
    return {
      status: 'error',
      platform,
      testMode,
      message: err instanceof Error ? err.message : 'Falha ao exibir anúncio intersticial.',
    };
  }
}
