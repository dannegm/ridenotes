import { useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CarFront, Gauge, Repeat, Star } from 'lucide-react';
import { DriverAvatar } from '@/components/drivers/driver-avatar';
import { PlatformBadge } from '@/components/drivers/platform-badge';
import { Button } from '@/ui/button';
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from '@/ui/drawer';
import { Skeleton } from '@/ui/skeleton';
import { StarDisplay } from '@/ui/star-rating';
import { driverQuery } from '@/queries/drivers';
import { formatDate, formatRating, formatTimes, getCarLabel, hasEvaluations } from '@/helpers/drivers';
import { match } from '@/helpers/utils';

const Stat = ({ icon, label, children }) => (
    <div className='flex flex-col gap-1 rounded-xl bg-muted/60 p-3'>
        <span className='flex items-center gap-1 text-[0.7rem] text-muted-foreground [&>svg]:size-3'>
            {icon}
            {label}
        </span>
        <span className='text-sm font-semibold'>{children}</span>
    </div>
);

const Section = ({ title, children }) => (
    <section className='flex flex-col gap-2'>
        <h3 className='text-xs font-semibold tracking-wide text-muted-foreground uppercase'>{title}</h3>
        {children}
    </section>
);

const Evaluations = ({ evaluations }) => (
    <Section title={`Mis evaluaciones (${evaluations.length})`}>
        {evaluations.length ? (
            <ul className='flex flex-col gap-2'>
                {evaluations.map(evaluation => (
                    <li key={evaluation.id} className='flex flex-col gap-1 rounded-xl border border-border p-3'>
                        <div className='flex items-center justify-between'>
                            <StarDisplay value={evaluation.stars} />
                            <span className='text-xs text-muted-foreground'>{formatDate(evaluation.created_at)}</span>
                        </div>
                        {evaluation.comment && <p className='text-sm'>{evaluation.comment}</p>}
                    </li>
                ))}
            </ul>
        ) : (
            <p className='text-sm text-muted-foreground'>Todavía no lo calificas.</p>
        )}
    </Section>
);

const Sightings = ({ sightings }) => (
    <Section title={`Avistamientos (${sightings.length})`}>
        <ul className='flex flex-col gap-2'>
            {sightings.map(sighting => (
                <li key={sighting.id} className='flex items-center gap-2 rounded-xl border border-border p-3'>
                    <PlatformBadge platform={sighting.platform} />
                    <span className='text-sm font-medium'>
                        {sighting.rating == null ? 'Sin calificación' : `${formatRating(sighting.rating)} en la app`}
                    </span>
                    <span className='ml-auto text-xs text-muted-foreground'>{formatDate(sighting.created_at)}</span>
                </li>
            ))}
        </ul>
    </Section>
);

const DetailLoading = () => (
    <div className='flex flex-col gap-3'>
        <Skeleton className='h-16 rounded-xl' />
        <Skeleton className='h-24 rounded-xl' />
        <Skeleton className='h-24 rounded-xl' />
    </div>
);

const DetailError = ({ error }) => (
    <p className='rounded-xl bg-destructive/10 p-3 text-sm text-destructive'>{error.message}</p>
);

const DriverDetail = ({ profile }) => (
    <div className='flex flex-col gap-5'>
        <Evaluations evaluations={profile.evaluations} />
        {profile.sightings.length > 0 && <Sightings sightings={profile.sightings} />}
    </div>
);

export const DriverDrawer = ({ driverId, summary, onClose, onRate }) => {
    const $lastId = useRef(driverId);
    if (driverId) $lastId.current = driverId;
    const id = driverId ?? $lastId.current;

    const { data, error, isPending } = useQuery(driverQuery(id, { enabled: !!id }));
    const driver = data?.driver ?? summary;
    const car = driver && getCarLabel(driver);

    return (
        <Drawer open={!!driverId} onOpenChange={open => !open && onClose()}>
            <DrawerContent initialFocus={false}>
                {driver && (
                    <DrawerHeader className='flex-row items-center gap-3 pt-0'>
                        <DriverAvatar driver={driver} className='size-16 text-lg' />
                        <div className='flex min-w-0 flex-col gap-1'>
                            <DrawerTitle className='flex items-center gap-2 text-lg'>
                                <span className='truncate'>{driver.name}</span>
                                <PlatformBadge platform={driver.last_platform} className='shrink-0' />
                            </DrawerTitle>
                            <DrawerDescription className='flex items-center gap-1 truncate [&>svg]:size-3.5 [&>svg]:shrink-0'>
                                <CarFront />
                                <span className='font-medium text-foreground/80'>{driver.plates}</span>
                                {car && <span className='truncate'>· {car}</span>}
                            </DrawerDescription>
                        </div>
                    </DrawerHeader>
                )}
                <div className='flex min-h-0 flex-col gap-5 overflow-y-auto px-4 pb-2'>
                    {driver && (
                        <div className='grid grid-cols-3 gap-2'>
                            <Stat icon={<Star />} label='Mi calificación'>
                                {hasEvaluations(driver) ? formatRating(driver.internal_rating) : '—'}
                            </Stat>
                            <Stat icon={<Gauge />} label='En la app'>
                                {formatRating(driver.platform_rating) ?? '—'}
                            </Stat>
                            <Stat icon={<Repeat />} label='Veces'>
                                {driver.sightings_count == null ? '—' : formatTimes(driver.sightings_count)}
                            </Stat>
                        </div>
                    )}
                    {match({ isPending, error })
                        .when(({ error }) => !!error, () => <DetailError error={error} />)
                        .when(({ isPending }) => isPending, () => <DetailLoading />)
                        .otherwise(() => <DriverDetail profile={data} />)
                        .run()}
                </div>
                <DrawerFooter>
                    <Button className='h-12 gap-2 text-base [&_svg]:size-5' onClick={() => onRate(id)}>
                        <Star />
                        Calificar
                    </Button>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
};
