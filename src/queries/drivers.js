import { cache } from '@/helpers/cache';
import { request } from '@/helpers/api';
import { PAGE_SIZE } from '@/constants/drivers';

const DRIVERS_CACHE_KEY = 'drivers';

export const driversQuery = (opts = {}) => ({
    queryKey: ['drivers'],
    queryFn: ({ pageParam }) => request(`/drivers?page=${pageParam}&limit=${PAGE_SIZE}`),
    initialPageParam: 1,
    getNextPageParam: lastPage =>
        lastPage.page * lastPage.limit < lastPage.total ? lastPage.page + 1 : undefined,
    initialData: () => cache.get(DRIVERS_CACHE_KEY) ?? undefined,
    initialDataUpdatedAt: 0,
    ...opts,
});

export const cacheDrivers = data => cache.set(DRIVERS_CACHE_KEY, data);

export const statsQuery = (opts = {}) => ({
    queryKey: ['drivers', 'stats'],
    queryFn: () => request('/stats'),
    ...opts,
});

export const driverQuery = (id, opts = {}) => ({
    queryKey: ['drivers', id],
    queryFn: () => request(`/drivers/${id}`),
    ...opts,
});

export const evaluateMutation = (opts = {}) => ({
    mutationFn: ({ id, stars, comment }) =>
        request(`/drivers/${id}/evaluations`, { method: 'POST', body: { stars, comment } }),
    ...opts,
});

export const deleteMutation = (opts = {}) => ({
    mutationFn: path => request(path, { method: 'DELETE' }),
    ...opts,
});
