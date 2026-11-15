import { useEffect, useRef, useState } from 'react';

export const PULL_THRESHOLD = 72;
const PULL_MAX = 120;
const PULL_RESISTANCE = 0.5;

export const usePullToRefresh = (onRefresh, enabled = true) => {
    const [pull, setPull] = useState(0);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const $start = useRef(null);
    const $pull = useRef(0);
    const $onRefresh = useRef(onRefresh);
    $onRefresh.current = onRefresh;

    useEffect(() => {
        if (!enabled || isRefreshing) return;

        const reset = () => {
            $start.current = null;
            $pull.current = 0;
            setPull(0);
        };

        const onTouchStart = event => {
            $start.current = window.scrollY <= 0 ? event.touches[0].clientY : null;
        };

        const onTouchMove = event => {
            if ($start.current === null) return;
            const distance = event.touches[0].clientY - $start.current;
            if (distance <= 0 || window.scrollY > 0) return reset();
            $pull.current = Math.min(PULL_MAX, distance * PULL_RESISTANCE);
            setPull($pull.current);
        };

        const onTouchEnd = async () => {
            const shouldRefresh = $pull.current >= PULL_THRESHOLD;
            reset();
            if (!shouldRefresh) return;
            setIsRefreshing(true);
            try {
                await $onRefresh.current();
            } finally {
                setIsRefreshing(false);
            }
        };

        window.addEventListener('touchstart', onTouchStart, { passive: true });
        window.addEventListener('touchmove', onTouchMove, { passive: true });
        window.addEventListener('touchend', onTouchEnd);
        window.addEventListener('touchcancel', reset);
        return () => {
            window.removeEventListener('touchstart', onTouchStart);
            window.removeEventListener('touchmove', onTouchMove);
            window.removeEventListener('touchend', onTouchEnd);
            window.removeEventListener('touchcancel', reset);
            reset();
        };
    }, [enabled, isRefreshing]);

    return { pull, isRefreshing };
};
