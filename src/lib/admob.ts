import { Capacitor } from '@capacitor/core';
import {
  AdMob,
  AdmobConsentStatus,
  BannerAdPosition,
  BannerAdSize,
} from '@capacitor-community/admob';

const GOOGLE_TEST_BANNER_ID = 'ca-app-pub-3940256099942544/9214589741';

let bannerStarted = false;

export async function startAdMobBanner(): Promise<void> {
  if (!Capacitor.isNativePlatform() || bannerStarted) return;

  const testMode = import.meta.env.VITE_ADMOB_TEST_MODE !== 'false';
  const productionBannerId = import.meta.env.VITE_ADMOB_BANNER_ID;

  // Never request live ads unless a deliberate production build supplies the ID.
  const adId = testMode ? GOOGLE_TEST_BANNER_ID : productionBannerId;
  if (!adId) {
    console.warn('AdMob: production banner ID is not configured.');
    return;
  }

  try {
    let consent = await AdMob.requestConsentInfo();
    if (
      consent.isConsentFormAvailable &&
      consent.status === AdmobConsentStatus.REQUIRED
    ) {
      consent = await AdMob.showConsentForm();
    }

    if (!consent.canRequestAds) return;

    await AdMob.initialize();
    await AdMob.showBanner({
      adId,
      adSize: BannerAdSize.ADAPTIVE_BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 0,
      isTesting: testMode,
    });
    bannerStarted = true;
  } catch (error) {
    // Ad failures must never prevent the jobs app from opening.
    console.error('AdMob banner could not be started:', error);
  }
}
