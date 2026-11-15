import { CarFront, LoaderCircle, WifiOff } from 'lucide-react';
import { DriverCard } from '@/components/drivers/driver-card';
import { Button } from '@/ui/button';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/ui/empty';
import { Skeleton } from '@/ui/skeleton';
import { useLoadMore } from '@/hooks/use-load-more';

const SKELETONS = [0, 1, 2, 3, 4, 5];

const LoadingList = () => (
    <ul className='flex flex-col gap-2'>
        {SKELETONS.map(item => (
            <li key={item}>
                <Skeleton className='h-28 rounded-2xl' />
            </li>
        ))}
    </ul>
);

const ErrorState = ({ error, onRetry }) => (
    <Empty>
        <EmptyHeader>
            <EmptyMedia variant='icon'>
                <WifiOff />
            </EmptyMedia>
            <EmptyTitle>No se pudo cargar la lista</EmptyTitle>
            <EmptyDescription>{error.message}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
            <Button className='h-11 px-4' onClick={onRetry}>
                Reintentar
            </Button>
        </EmptyContent>
    </Empty>
);

const EmptyState = () => (
    <Empty>
        <EmptyHeader>
            <EmptyMedia variant='icon'>
                <CarFront />
            </EmptyMedia>
            <EmptyTitle>Aún no hay conductores</EmptyTitle>
            <EmptyDescription>
                Sube la captura de tu viaje desde el atajo de Apple y aparecerá aquí.
            </EmptyDescription>
        </EmptyHeader>
    </Empty>
);

export const DriverList = ({ drivers, isPending, error, hasNextPage, isFetchingNextPage, onLoadMore, onRetry, onOpen, onRate }) => {
    const $sentinel = useLoadMore(onLoadMore, hasNextPage && !isFetchingNextPage);

    if (isPending && !drivers.length) return <LoadingList />;
    if (error && !drivers.length) return <ErrorState error={error} onRetry={onRetry} />;
    if (!drivers.length) return <EmptyState />;

    return (
        <>
            <ul className='flex flex-col gap-2'>
                {drivers.map(driver => (
                    <DriverCard key={driver.id} driver={driver} onOpen={onOpen} onRate={onRate} />
                ))}
            </ul>
            {hasNextPage && (
                <div ref={$sentinel} className='flex-center h-12 text-muted-foreground [&>svg]:size-5'>
                    <LoaderCircle className='animate-spin' />
                </div>
            )}
        </>
    );
};
