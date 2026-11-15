import { useEffect, useState } from 'react';
import { APP_UPDATE_CHECK_MS } from '@/constants/app-meta';
import { fetchRemoteVersion, hasNewVersion } from '@/helpers/app-version';
import { forceRefresh } from '@/helpers/pwa';

export const useAppUpdate = ({ intervalMs = APP_UPDATE_CHECK_MS, enabled = true } = {}) => {
    const [remote, setRemote] = useState(null);

    useEffect(() => {
        if (!enabled) return;

        let cancelled = false;

        const check = async () => {
            const next = await fetchRemoteVersion();
            if (!cancelled && next) setRemote(next);
        };

        const handleVisibility = () => {
            if (document.visibilityState === 'visible') check();
        };

        check();
        const interval = setInterval(check, intervalMs);
        document.addEventListener('visibilitychange', handleVisibility);

        return () => {
            cancelled = true;
            clearInterval(interval);
            document.removeEventListener('visibilitychange', handleVisibility);
        };
    }, [enabled, intervalMs]);

    return { updateAvailable: hasNewVersion(remote), remote, refresh: forceRefresh };
};
