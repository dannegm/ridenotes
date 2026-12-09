import { Repeat, Star } from 'lucide-react';
import { DriverAvatar } from '@/components/drivers/driver-avatar';
import { DriverRatings } from '@/components/drivers/driver-ratings';
import { PlatformBadge } from '@/components/drivers/platform-badge';
import { AlternatingLine } from '@/ui/alternating-line';
import { formatRelative, formatTimes, getCarLabel, hasComment, hasEvaluations } from '@/helpers/drivers';

const SeenLine = ({ driver }) => (
    <span className='flex items-center gap-1.5 text-xs text-muted-foreground [&>svg]:size-3.5'>
        <Repeat />
        {driver.sightings_count != null && (
            <>
                <span className='font-semibold text-foreground/80'>{formatTimes(driver.sightings_count)}</span>·
            </>
        )}
        {formatRelative(driver.last_seen_at)}
    </span>
);

const Comment = ({ text }) => (
    <span className='flex min-w-0 items-center text-xs text-muted-foreground italic'>
        <span className='shrink-0'>“</span>
        <span className='truncate'>{text}</span>
        <span className='shrink-0 pr-1'>”</span>
    </span>
);

export const DriverCard = ({ driver, onOpen, onRate }) => {
    const car = getCarLabel(driver);
    const lines = [
        <DriverRatings key='ratings' driver={driver} />,
        ...(hasComment(driver.last_evaluation) ? [<Comment key='comment' text={driver.last_evaluation} />] : []),
        <SeenLine key='seen' driver={driver} />,
    ];

    return (
        <li className='relative'>
            <button
                type='button'
                onClick={() => onOpen(driver.id)}
                className='flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-3 pr-16 text-left transition-colors active:bg-muted'
            >
                <DriverAvatar driver={driver} />
                <div className='flex min-w-0 flex-1 flex-col gap-1'>
                    <div className='flex items-center gap-2'>
                        <span className='truncate font-semibold'>{driver.name}</span>
                        <PlatformBadge platform={driver.last_platform} className='shrink-0' />
                    </div>
                    <span className='truncate text-xs text-muted-foreground'>
                        <span className='font-medium text-foreground/80'>{driver.plates}</span>
                        {car && ` · ${car}`}
                    </span>
                    <AlternatingLine items={lines} />
                </div>
            </button>
            <button
                type='button'
                aria-label={`Calificar a ${driver.name}`}
                onClick={() => onRate(driver.id)}
                className='flex-center absolute top-1/2 right-3 size-11 -translate-y-1/2 rounded-full bg-primary/10 text-primary transition-transform active:scale-90 [&>svg]:size-5'
            >
                <Star />
                {!hasEvaluations(driver) && (
                    <span className='absolute top-0.5 right-0.5 size-3 rounded-full bg-red-500 ring-2 ring-card' />
                )}
            </button>
        </li>
    );
};
