import { ArrowDown, LoaderCircle } from 'lucide-react';
import { PULL_THRESHOLD } from '@/hooks/use-pull-to-refresh';
import { cn } from '@/helpers/utils';

const REFRESHING_HEIGHT = 48;

export const PullIndicator = ({ pull, isRefreshing }) => {
    const height = isRefreshing ? REFRESHING_HEIGHT : pull;
    const isReady = pull >= PULL_THRESHOLD;

    return (
        <div
            aria-hidden
            style={{ '--pull-height': `${height}px`, '--pull-rotate': isReady ? '180deg' : '0deg' }}
            className={cn('flex h-(--pull-height) shrink-0 items-center justify-center overflow-hidden text-muted-foreground [&>svg]:size-5', {
                'transition-[height] duration-200': pull === 0,
            })}
        >
            {isRefreshing ? (
                <LoaderCircle className='animate-spin' />
            ) : (
                <ArrowDown className='rotate-(--pull-rotate) transition-transform duration-150' />
            )}
        </div>
    );
};
