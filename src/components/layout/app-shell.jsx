import { Link, Outlet } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Car, RefreshCw, Settings } from 'lucide-react';
import { AppUpdateBubble } from '@/components/app/app-update-bubble';
import { Button } from '@/ui/button';
import { useOnlineStatus } from '@/hooks/use-online-status';
import { cn } from '@/helpers/utils';

const Header = () => {
    const queryClient = useQueryClient();
    const [isFetching, setIsFetching] = useState(false);

    const handleRefresh = async () => {
        setIsFetching(true);
        try {
            await queryClient.invalidateQueries({ queryKey: ['drivers'] });
        } finally {
            setIsFetching(false);
        }
    };

    return (
        <header className='pt-safe sticky top-0 z-20 bg-background shadow-[0_1px_0_0_var(--border)]'>
            <div className='flex h-12 items-center justify-between pr-2'>
                <h1 className='h-full'>
                    <Link
                        to='/'
                        aria-label='RideNotes, ir al inicio'
                        className='flex h-full w-fit items-center gap-2.5 px-4 transition-opacity active:opacity-70'
                    >
                        <span className='flex-center size-8 -rotate-6 rounded-xl bg-linear-to-br from-indigo-400 to-indigo-600 text-white shadow-md shadow-indigo-500/40 [&>svg]:size-4.5'>
                            <Car />
                        </span>
                        <span className='flex items-baseline text-xl tracking-tight'>
                            <span className='font-bold text-primary'>Ride</span>
                            <span className='font-medium text-primary/50'>Notes</span>
                        </span>
                    </Link>
                </h1>
                <div className='flex items-center'>
                    <Button
                        variant='ghost'
                        size='icon'
                        aria-label='Actualizar lista'
                        disabled={isFetching}
                        className='size-11 rounded-full [&>svg]:size-5'
                        onClick={handleRefresh}
                    >
                        <RefreshCw className={cn({ 'animate-spin': isFetching })} />
                    </Button>
                    <Link
                        to='/settings'
                        aria-label='Ajustes'
                        className='flex-center size-11 rounded-full text-foreground/70 transition-colors active:bg-muted data-[status=active]:text-primary [&>svg]:size-5'
                    >
                        <Settings />
                    </Link>
                </div>
            </div>
        </header>
    );
};

const OfflinePill = () => (
    <div className='pointer-events-none fixed inset-x-0 bottom-[calc(1rem+var(--safe-bottom))] z-20 flex justify-center'>
        <span className='rounded-full bg-foreground px-3 py-1 text-xs font-medium text-background shadow-md shadow-black/20'>
            Sin conexión · mostrando datos guardados
        </span>
    </div>
);

export const AppShell = () => {
    const isOnline = useOnlineStatus();

    return (
        <div className='mx-auto flex min-h-dvh max-w-lg flex-col bg-background desktop:border-x desktop:border-border'>
            <Header />
            <main className='flex flex-1 flex-col'>
                <Outlet />
            </main>
            {!isOnline && <OfflinePill />}
            <AppUpdateBubble />
            <div className='pointer-events-none fixed bottom-2 left-1/2 z-200 hidden h-1.75 w-33.5 -translate-x-1/2 rounded-full bg-foreground opacity-50 iphone-pwa:block typing:hidden' />
        </div>
    );
};
