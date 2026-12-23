import React, { useEffect } from 'react';
import { removeAdBanner, showAdBanner } from '../lib/admobService';
import { isNativeAndroid } from '../lib/platform';
import type {
  AdBannerPlacement,
  AdBannerPosition,
  AdMobRuntimeConfig,
} from '../types/admob';

interface AdBannerSlotProps {
  placement: AdBannerPlacement;
  config: AdMobRuntimeConfig;
  position?: AdBannerPosition;
  margin?: number;
  adaptive?: boolean;
}

/**
 * Safe Web/Native AdMob banner anchor.
 * - On Web: renders nothing (null) and executes zero ad code.
 * - On Native Android (Capacitor + @capacitor-community/admob): displays a test banner
 *   in development or a configured production banner when explicitly enabled.
 */
export const AdBannerSlot: React.FC<AdBannerSlotProps> = ({
  placement,
  config,
  position = 'BOTTOM_CENTER',
  margin = 68,
  adaptive = true,
}) => {
  useEffect(() => {
    if (!isNativeAndroid() || !config.enabled) {
      return;
    }

    let cancelled = false;

    void showAdBanner({
      placement,
      config,
      position,
      margin,
      adaptive,
    }).catch(() => {
      if (!cancelled) {
        // Silent failure: ad loading must never break navigation or job flows.
      }
    });

    return () => {
      cancelled = true;
      void removeAdBanner(placement);
    };
  }, [
    placement,
    config.enabled,
    config.productionAppId,
    config.productionBannerId,
    config.testMode,
    position,
    margin,
    adaptive,
  ]);

  return null;
};
