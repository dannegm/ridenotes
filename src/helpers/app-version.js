import { APP_COMMIT, VERSION_URL } from '@/constants/app-meta';

export const fetchRemoteVersion = async ({ signal } = {}) => {
    try {
        const response = await fetch(`${VERSION_URL}?t=${Date.now()}`, {
            cache: 'no-store',
            signal,
        });
        if (!response.ok) return null;
        const data = await response.json();
        return typeof data?.commit === 'string' ? data : null;
    } catch {
        return null;
    }
};

export const hasNewVersion = (remote, localCommit = APP_COMMIT) =>
    Boolean(remote?.commit) &&
    remote.commit !== 'unknown' &&
    localCommit !== 'unknown' &&
    remote.commit !== localCommit;
