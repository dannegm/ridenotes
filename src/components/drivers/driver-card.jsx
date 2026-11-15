import { Repeat, Star } from 'lucide-react';
import { DriverAvatar } from '@/components/drivers/driver-avatar';
import { DriverRatings } from '@/components/drivers/driver-ratings';
import { PlatformBadge } from '@/components/drivers/platform-badge';
import { formatRelative, formatTimes, getCarLabel, hasComment } from '@/helpers/drivers';

export const DriverCard = ({ driver, onOpen, onRate }) => {
    const car = getCarLabel(driver);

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
                    <DriverRatings driver={driver} />
                    {hasComment(driver.last_evaluation) && (
                        <span className='line-clamp-1 text-xs text-muted-foreground italic'>
                            “{driver.last_evaluation}”
                        </span>
                    )}
                    <span className='flex items-center gap-1 text-[0.7rem] text-muted-foreground/80 [&>svg]:size-3'>
                        <Repeat />
                        {driver.sightings_count != null && (
                            <>
                                <span className='font-semibold text-foreground/70'>
                                    {formatTimes(driver.sightings_count)}
                                </span>
                                ·
                            </>
                        )}
                        {formatRelative(driver.last_seen_at)}
                    </span>
                </div>
            </button>
            <button
                type='button'
                aria-label={`Calificar a ${driver.name}`}
                onClick={() => onRate(driver.id)}
                className='flex-center absolute top-1/2 right-3 size-11 -translate-y-1/2 rounded-full bg-primary/10 text-primary transition-transform active:scale-90 [&>svg]:size-5'
            >
                <Star />
            </button>
        </li>
    );
};
