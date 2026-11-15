import { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CarFront, Gauge, ImageOff, Repeat, Star, Trash2 } from 'lucide-react';
import { DeleteDrawer } from '@/components/drivers/delete-drawer';
import { DriverAvatar } from '@/components/drivers/driver-avatar';
import { PlatformBadge } from '@/components/drivers/platform-badge';
import { Button } from '@/ui/button';
import { Collapse } from '@/ui/collapse';
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from '@/ui/drawer';
import { Skeleton } from '@/ui/skeleton';
import { StarDisplay } from '@/ui/star-rating';
import { driverQuery } from '@/queries/drivers';
import { formatDate, formatRating, formatTimes, getCarLabel, hasEvaluations } from '@/helpers/drivers';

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

const Evaluations = ({ evaluations, onDelete }) => (
    <Section title={`Mis evaluaciones (${evaluations.length})`}>
        {evaluations.length ? (
            <ul className='flex flex-col gap-2'>
                {evaluations.map(evaluation => (
                    <li key={evaluation.id} className='flex flex-col gap-1 rounded-xl border border-border p-3'>
                        <div className='flex items-center justify-between'>
                            <StarDisplay value={evaluation.stars} />
                            <div className='flex items-center gap-1'>
                                <span className='text-xs text-muted-foreground'>{formatDate(evaluation.created_at)}</span>
                                <button
                                    type='button'
                                    aria-label='Eliminar evaluación'
                                    onClick={() => onDelete({ kind: 'evaluation', id: evaluation.id })}
                                    className='flex-center -my-2 -mr-2 size-10 rounded-full text-muted-foreground transition-colors active:bg-destructive/10 active:text-destructive [&>svg]:size-4'
                                >
                                    <Trash2 />
                                </button>
                            </div>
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

const Sightings = ({ sightings, onDelete }) => (
    <Section title={`Avistamientos (${sightings.length})`}>
        <ul className='flex flex-col gap-2'>
            {sightings.map(sighting => (
                <li key={sighting.id} className='flex items-center gap-2 rounded-xl border border-border p-3'>
                    <PlatformBadge platform={sighting.platform} />
                    <span className='text-sm font-medium'>
                        {sighting.rating == null ? 'Sin calificación' : `${formatRating(sighting.rating)} en la app`}
                    </span>
                    <span className='ml-auto text-xs text-muted-foreground'>{formatDate(sighting.created_at)}</span>
                    <button
                        type='button'
                        aria-label='Eliminar avistamiento'
                        onClick={() => onDelete({ kind: 'sighting', id: sighting.id })}
                        className='flex-center -my-2 -mr-2 size-10 shrink-0 rounded-full text-muted-foreground transition-colors active:bg-destructive/10 active:text-destructive [&>svg]:size-4'
                    >
                        <Trash2 />
                    </button>
                </li>
            ))}
        </ul>
    </Section>
);

const DetailLoading = () => <Skeleton className='h-12 rounded-xl' />;

const DetailError = ({ error }) => (
    <p className='rounded-xl bg-destructive/10 p-3 text-sm text-destructive'>{error.message}</p>
);

const ManageRow = ({ icon, onClick, children }) => (
    <button
        type='button'
        onClick={onClick}
        className='flex h-12 w-full items-center gap-3 px-3 text-left text-sm font-medium text-destructive transition-colors active:bg-destructive/10 [&>svg]:size-4.5'
    >
        {icon}
        {children}
    </button>
);

const Manage = ({ driver, onDelete }) => (
    <Section title='Administrar'>
        <div className='divide-y divide-border overflow-hidden rounded-xl border border-border'>
            {driver.avatar_url && (
                <ManageRow icon={<ImageOff />} onClick={() => onDelete({ kind: 'avatar' })}>
                    Quitar avatar
                </ManageRow>
            )}
            <ManageRow icon={<Trash2 />} onClick={() => onDelete({ kind: 'driver' })}>
                Eliminar conductor
            </ManageRow>
        </div>
    </Section>
);

const DriverDetail = ({ profile, onDelete }) => (
    <div className='flex flex-col gap-5'>
        <Evaluations evaluations={profile.evaluations} onDelete={onDelete} />
        {profile.sightings.length > 0 && <Sightings sightings={profile.sightings} onDelete={onDelete} />}
        <Manage driver={profile.driver} onDelete={onDelete} />
    </div>
);

export const DriverDrawer = ({ driverId, summary, onClose, onRate }) => {
    const $lastId = useRef(driverId);
    if (driverId) $lastId.current = driverId;
    const id = driverId ?? $lastId.current;

    const [deleteTarget, setDeleteTarget] = useState(null);

    const { data, error, isPending } = useQuery(driverQuery(id, { enabled: !!id }));
    const driver = data?.driver ?? summary;
    const car = driver && getCarLabel(driver);

    return (
        <>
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
                            <Stat icon={<Star />} label='Score'>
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
                    {error ? (
                        <DetailError error={error} />
                    ) : (
                        <div>
                            <Collapse open={isPending}>
                                <DetailLoading />
                            </Collapse>
                            <Collapse open={!isPending}>{data && <DriverDetail profile={data} onDelete={setDeleteTarget} />}</Collapse>
                        </div>
                    )}
                </div>
                <DrawerFooter>
                    <Button className='h-12 gap-2 text-base [&_svg]:size-5' onClick={() => onRate(id)}>
                        <Star />
                        Calificar
                    </Button>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
        <DeleteDrawer
            target={deleteTarget}
            driver={data?.driver}
            onClose={() => setDeleteTarget(null)}
            onDriverDeleted={onClose}
        />
        </>
    );
};
