import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';

const MIN_INTERVAL = 2000;

export const useSilentRefresh = () => {
    const queryClient = useQueryClient();

    useEffect(() => {
        let last = 0;

        const refresh = () => {
            const now = Date.now();
            if (now - last < MIN_INTERVAL) return;
            last = now;
            queryClient.invalidateQueries({ queryKey: ['drivers'] });
        };

        const handleVisibility = () => {
            if (document.visibilityState === 'visible') refresh();
        };

        refresh();
        window.addEventListener('focus', refresh);
        document.addEventListener('visibilitychange', handleVisibility);
        return () => {
            window.removeEventListener('focus', refresh);
            document.removeEventListener('visibilitychange', handleVisibility);
        };
    }, [queryClient]);

    return () => queryClient.invalidateQueries({ queryKey: ['drivers'] });
};
