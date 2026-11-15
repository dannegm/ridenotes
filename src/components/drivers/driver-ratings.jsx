import { Gauge } from 'lucide-react';
import { StarDisplay } from '@/ui/star-rating';
import { formatRating, hasEvaluations } from '@/helpers/drivers';

export const DriverRatings = ({ driver }) => {
    const platformRating = formatRating(driver.platform_rating);

    return (
        <div className='flex flex-wrap items-center gap-x-3 gap-y-1 text-xs'>
            {hasEvaluations(driver) ? (
                <span className='flex items-center gap-1.5 font-semibold'>
                    <StarDisplay value={driver.internal_rating} />
                    {formatRating(driver.internal_rating)}
                </span>
            ) : (
                <span className='text-muted-foreground'>Sin evaluar</span>
            )}
            {platformRating && (
                <span className='flex items-center gap-1 text-muted-foreground [&>svg]:size-3.5'>
                    <Gauge />
                    {platformRating} app
                </span>
            )}
        </div>
    );
};
