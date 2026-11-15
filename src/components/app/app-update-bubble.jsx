import { useEffect, useState } from 'react';
import { Info, LoaderCircle } from 'lucide-react';
import { useAppUpdate } from '@/hooks/use-app-update';
import { cn } from '@/helpers/utils';

const EXPAND_DELAY_MS = 600;
const EXPANDED_MS = 3000;

export const AppUpdateBubble = () => {
    const { updateAvailable, refresh } = useAppUpdate();
    const [expanded, setExpanded] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        if (!updateAvailable) return;

        const expand = setTimeout(() => setExpanded(true), EXPAND_DELAY_MS);
        const collapse = setTimeout(() => setExpanded(false), EXPAND_DELAY_MS + EXPANDED_MS);

        return () => {
            clearTimeout(expand);
            clearTimeout(collapse);
            setExpanded(false);
        };
    }, [updateAvailable]);

    if (!updateAvailable) return null;

    const handleClick = () => {
        setRefreshing(true);
        refresh();
    };

    return (
        <button
            type='button'
            disabled={refreshing}
            aria-label='Nueva actualización disponible, toca para actualizar'
            onClick={handleClick}
            className='animate-in fade-in-0 slide-in-from-left-full fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-[max(1rem,calc(50vw-15rem))] z-130 flex h-11 items-center overflow-hidden rounded-full bg-primary text-sm font-semibold text-primary-foreground shadow-lg shadow-black/30 duration-500'
        >
            <span className='flex-center size-11 shrink-0 [&>svg]:size-5'>
                {refreshing ? <LoaderCircle className='animate-spin' /> : <Info />}
            </span>
            <span
                className={cn(
                    'overflow-hidden whitespace-nowrap transition-[max-width,padding,opacity] duration-500 ease-in-out',
                    {
                        'max-w-48 pr-4 opacity-100': expanded || refreshing,
                        'max-w-0 pr-0 opacity-0': !expanded && !refreshing,
                    },
                )}
            >
                {refreshing ? 'Actualizando…' : 'Nueva actualización'}
            </span>
        </button>
    );
};
