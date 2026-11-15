import { getInitials } from '@/helpers/drivers';
import { cn } from '@/helpers/utils';

export const DriverAvatar = ({ driver, className }) => (
    <div
        className={cn(
            'flex-center size-14 shrink-0 overflow-hidden rounded-full bg-accent text-base font-semibold text-accent-foreground',
            className,
        )}
    >
        {driver.avatar_url ? (
            <img src={driver.avatar_url} alt='' loading='lazy' className='size-full object-cover' />
        ) : (
            getInitials(driver.name)
        )}
    </div>
);
