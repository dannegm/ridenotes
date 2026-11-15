import { useCallback, useRef } from 'react';

export const useLoadMore = (onLoadMore, enabled) => {
    const $observer = useRef(null);
    const $onLoadMore = useRef(onLoadMore);
    $onLoadMore.current = onLoadMore;

    return useCallback(
        node => {
            $observer.current?.disconnect();
            $observer.current = null;
            if (!node || !enabled) return;
            $observer.current = new IntersectionObserver(
                ([entry]) => entry.isIntersecting && $onLoadMore.current(),
                { rootMargin: '400px' },
            );
            $observer.current.observe(node);
        },
        [enabled],
    );
};
