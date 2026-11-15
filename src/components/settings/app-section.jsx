import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Badge } from '@/ui/badge';
import { Button } from '@/ui/button';
import { APP_BUILT_AT, APP_COMMIT, APP_VERSION } from '@/constants/app-meta';
import { useAppUpdate } from '@/hooks/use-app-update';
import { formatDate } from '@/helpers/drivers';
import { cn } from '@/helpers/utils';

const Row = ({ label, children }) => (
    <div className='flex items-center justify-between gap-3 px-4 py-3 text-sm'>
        <dt className='text-muted-foreground'>{label}</dt>
        <dd className='font-medium'>{children}</dd>
    </div>
);

export const AppSection = () => {
    const { updateAvailable, remote, refresh } = useAppUpdate();
    const [refreshing, setRefreshing] = useState(false);

    const handleRefresh = async () => {
        setRefreshing(true);
        await refresh();
    };

    return (
        <section className='flex flex-col gap-3'>
            <h2 className='text-base font-semibold'>Aplicación</h2>
            <dl className='divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card'>
                <Row label='Versión'>v{APP_VERSION}</Row>
                <Row label='Compilación'>{APP_COMMIT === 'unknown' ? '—' : APP_COMMIT.slice(0, 7)}</Row>
                <Row label='Fecha'>{formatDate(APP_BUILT_AT)}</Row>
                <Row label='Estado'>
                    <Badge variant={updateAvailable ? 'default' : 'secondary'}>
                        {updateAvailable ? `Disponible${remote?.version ? ` v${remote.version}` : ''}` : 'Al día'}
                    </Badge>
                </Row>
            </dl>
            <p className='text-sm text-muted-foreground'>
                Si algo se ve mal o no carga bien, recarga la app y borra su caché. No borra tus datos.
            </p>
            <Button
                type='button'
                variant={updateAvailable ? 'default' : 'outline'}
                className='h-11 rounded-xl [&>svg]:size-4'
                disabled={refreshing}
                onClick={handleRefresh}
            >
                <RefreshCw className={cn({ 'animate-spin': refreshing })} />
                {updateAvailable ? 'Actualizar ahora' : 'Forzar actualización'}
            </Button>
        </section>
    );
};
