export type RuntimePlatform = 'web' | 'android' | 'ios';

export type AdBannerPlacement = 'home_top' | 'home_feed' | 'job_detail' | 'categories';

export type AdBannerPosition = 'TOP_CENTER' | 'CENTER' | 'BOTTOM_CENTER';

export type AdMobActionStatus =
  | 'web-noop'
  | 'plugin-missing'
  | 'disabled'
  | 'missing-id'
  | 'initialized'
  | 'shown'
  | 'hidden'
  | 'removed'
  | 'prepared'
  | 'error';

export interface AdMobActionResult {
  status: AdMobActionStatus;
  platform: RuntimePlatform;
  testMode: boolean;
  message?: string;
}

export interface AdMobBannerOptions {
  adId: string;
  adSize?: 'BANNER' | 'LARGE_BANNER' | 'MEDIUM_RECTANGLE' | 'FULL_BANNER' | 'ADAPTIVE_BANNER';
  position?: AdBannerPosition;
  margin?: number;
  isTesting: boolean;
  npa?: boolean;
}

export interface AdMobPrepareInterstitialOptions {
  adId: string;
  isTesting: boolean;
  npa?: boolean;
}

export interface AdMobInitializeOptions {
  testingDevices?: string[];
  initializeForTesting?: boolean;
}

export interface AdMobConsentInfo {
  status: string;
  isConsentFormAvailable?: boolean;
}

/**
 * Subset of @capacitor-community/admob methods consumed safely at runtime.
 * Declared locally so the web build has zero native SDK dependency.
 */
export interface AdMobPluginBridge {
  initialize(options?: AdMobInitializeOptions): Promise<void>;
  requestConsentInfo?(options?: { debugGeography?: number; testDeviceIdentifiers?: string[] }): Promise<AdMobConsentInfo>;
  showConsentForm?(): Promise<AdMobConsentInfo>;
  showBanner(options: AdMobBannerOptions): Promise<void>;
  hideBanner(): Promise<void>;
  resumeBanner?(): Promise<void>;
  removeBanner(): Promise<void>;
  prepareInterstitial?(options: AdMobPrepareInterstitialOptions): Promise<void>;
  showInterstitial?(): Promise<void>;
}

export interface CapacitorRuntimeBridge {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
  isPluginAvailable?: (name: string) => boolean;
  Plugins?: {
    AdMob?: AdMobPluginBridge;
    [key: string]: unknown;
  };
}

export interface AdMobRuntimeConfig {
  /** Whether AdMob is enabled in owner settings (Firestore). */
  enabled: boolean;
  /** Real production App ID configured by the owner (never hardcoded). */
  productionAppId?: string;
  /** Real production Banner Ad Unit ID configured by the owner (never hardcoded). */
  productionBannerId?: string;
  /** Real production Interstitial Ad Unit ID configured by the owner (never hardcoded). */
  productionInterstitialId?: string;
  /**
   * Forces Google's official Android test ads.
   * Defaults to true during development or unless VITE_ADMOB_TEST_MODE="false".
   */
  testMode?: boolean;
  /** Optional hashed test device IDs printed in Android Studio Logcat. */
  testDeviceIds?: string[];
}

declare global {
  interface Window {
    Capacitor?: CapacitorRuntimeBridge;
  }
}
