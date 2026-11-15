import { useEffect, useMemo } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { parseAsString, useQueryStates } from 'nuqs';
import { DriverDrawer } from '@/components/drivers/driver-drawer';
import { DriverList } from '@/components/drivers/driver-list';
import { RateDrawer } from '@/components/drivers/rate-drawer';
import { cacheDrivers, driversQuery } from '@/queries/drivers';

export const HomePage = () => {
    const [{ driver, rate }, setParams] = useQueryStates(
        { driver: parseAsString, rate: parseAsString },
        { history: 'push' },
    );
    const query = useInfiniteQuery(driversQuery());

    useEffect(() => {
        if (query.data) cacheDrivers(query.data);
    }, [query.data]);

    const drivers = useMemo(() => query.data?.pages.flatMap(page => page.drivers) ?? [], [query.data]);
    const findDriver = id => drivers.find(item => item.id === id);

    return (
        <div className='flex flex-1 flex-col px-4 pt-3 pb-[calc(2rem+env(safe-area-inset-bottom))]'>
            <DriverList
                drivers={drivers}
                isPending={query.isPending}
                error={query.error}
                hasNextPage={query.hasNextPage}
                isFetchingNextPage={query.isFetchingNextPage}
                onLoadMore={query.fetchNextPage}
                onRetry={query.refetch}
                onOpen={id => setParams({ driver: id })}
                onRate={id => setParams({ rate: id })}
            />
            <DriverDrawer
                driverId={driver}
                summary={findDriver(driver)}
                onClose={() => setParams({ driver: null })}
                onRate={id => setParams({ rate: id })}
            />
            <RateDrawer
                driverId={rate}
                summary={findDriver(rate)}
                onClose={() => setParams({ rate: null })}
            />
        </div>
    );
};
